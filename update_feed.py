"""Refresh published snapshots manually. No user locations, one request at a time."""
import datetime as dt
import json
import math
import re
import urllib.parse
import urllib.request
from pathlib import Path

def download(url, query):
    request=urllib.request.Request(url+'?'+urllib.parse.urlencode(query),
        headers={'User-Agent':'StarAtlas/2.3 (+https://github.com/ClancyZhang/ChatGPT/issues)'})
    with urllib.request.urlopen(request, timeout=50) as response:
        text=response.read().decode()
    check_version(text, query.get('format')=='text')
    return text

def check_version(text, horizons_text):
    if horizons_text:
        if not re.search(r'^API VERSION:[ \t]*1\.2[ \t]*\r?$',text,re.M):
            raise ValueError('Review Horizons API version before refreshing')
    elif json.loads(text).get('signature',{}).get('version')!='1.5':
        raise ValueError('Review CAD API version before refreshing')

def horizons(load, config, code):
    url='https://ssd.jpl.nasa.gov/api/horizons.api'
    text=load(url,config)
    if '$$SOE' not in text and 'Matching small-bodies:' in text:
        # A fragment (e.g. X2-B) may also match a search for its parent X2.
        designation=re.escape(code)
        records=re.findall(r'^[ \t]*(\d+)[ \t]+\d{4}[ \t]+'+designation+
                           r'[ \t]+'+designation+r'(?=[ \t]|$)',text,re.M)
        if len(records)!=1:
            raise ValueError(f'{code}: no unique exact Horizons designation')
        text=load(url,dict(config,COMMAND="'"+records[0]+";'"))
    header,marker,tail=text.partition('$$SOE')
    body,end,_=tail.partition('$$EOE')
    if (not marker or not end or not re.search(r'^Target body name:.*\('+re.escape(code)+r'\)',header,re.M)
            or 'Center body name: Earth (399)' not in header or 'Date__(UT)' not in header):
        raise ValueError(f'{code}: unexpected target, center, time scale or missing ephemeris')
    return body.strip().splitlines()

def snapshot(day, load=download):
    names=['Bok (C/2026 A2)','Sun-Gao (C/2026 W1)','Liao-Gao (C/2026 X2)','Rankin (C/2025 V2)']
    result=dict(epoch=str(day), source='NASA/JPL Horizons and CAD', comets=[], cad=[])
    for name in names:
        code=name.split('(')[1][:-1]
        config=dict(format='text',COMMAND="'DES="+code+";'",CENTER="'500@399'",MAKE_EPHEM="'YES'",
                    EPHEM_TYPE="'OBSERVER'",START_TIME="'"+str(day)+"'",STOP_TIME="'"+str(day+dt.timedelta(days=200))+"'",
                    STEP_SIZE="'1 d'",QUANTITIES="'1,9,20,23'",ANG_FORMAT="'DEG'",CSV_FORMAT="'YES'")
        rows=[]
        for line in horizons(load,config,code):
            r=line.split(',')
            date=day+dt.timedelta(days=len(rows))
            month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()[date.month-1]
            if r[0].strip()!=f'{date.year}-{month}-{date.day:02d} 00:00':
                raise ValueError(f'{code}: unexpected sample date at {date}')
            values=[round(float(r[i]),5) for i in (3,4,5,7,9)]
            if not all(map(math.isfinite,values)):
                raise ValueError(code)
            rows.append(values)
        if len(rows)!=201:
            raise ValueError(code)
        result['comets'].append(dict(name=name,start=(day-dt.date(1970,1,1)).days*86400000,data=rows))
    cad=json.loads(load('https://ssd-api.jpl.nasa.gov/cad.api',{'date-min':str(day),
        'date-max':str(day+dt.timedelta(days=133)),'dist-max':'0.02','sort':'date'}))
    if int(cad['count'])!=len(cad.get('data',[])):
        raise ValueError('Incomplete CAD response')
    for row in cad.get('data',[]):
        r=dict(zip(cad['fields'],row))
        result['cad'].append([r['des'],r['cd'],round(float(r['dist'])*149597870.7),round(float(r['v_rel']),2),r['t_sigma_f']])
    return result

def publish(data):
    path=Path(__file__).with_name('sky-feed.json')
    ephem=path.parent/'vendor'/'ephemeris.js'
    old=json.loads(ephem.read_text(encoding='utf8').split('const cometSamples=')[1].strip().removesuffix(';'))
    day=dt.date.fromisoformat(data['epoch'])
    offset=(day-dt.date(2026,11,1)).days
    # Keep past chart dates available without ever joining across a gap.
    if day<dt.date.fromisoformat(json.loads(path.read_text())['epoch']):
        raise ValueError('Refusing to downgrade the published snapshot')
    for base,new in zip(old,data['comets'],strict=True):
        if base['name']!=new['name'] or not 0<=offset<=len(base['data']):
            raise ValueError('Unexpected target or gap in daily ephemeris')
        base['data'][offset:]=new['data']
    def encode(value):
        return json.dumps(value,separators=(',',':'),allow_nan=False).replace('<',r'\u003c')
    meta=encode(dict(epoch=data['epoch'],cad=data['cad']))
    samples=encode(old).replace('],[','],\n[')
    script=(f'// NASA/JPL Horizons · geocentric daily UTC samples, Nov 1 2026 – {day+dt.timedelta(days=200)}.\n'
            '// ICRF RA/Dec (deg), predicted T-mag, range (au), solar elongation (deg). JPL CAD times are TDB.\n'
            f'const bundledSky={meta};\nconst cometSamples={samples};\n')
    for dest,content in [(ephem,script),(path,encode(data)+'\n')]:
        temp=dest.with_suffix('.tmp')
        temp.write_text(content,encoding='utf8')
        temp.replace(dest)

if __name__=='__main__':
    publish(snapshot(dt.datetime.now(dt.timezone.utc).date()))
