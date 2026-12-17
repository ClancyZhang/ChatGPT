"""Refresh published snapshots manually. No user locations, one request at a time."""
import datetime as dt
import json
import math
import urllib.parse
import urllib.request
from pathlib import Path

def download(url, query):
    with urllib.request.urlopen(url+'?'+urllib.parse.urlencode(query), timeout=50) as response:
        return response.read().decode()

def snapshot(day, load=download):
    names=['Bok (C/2026 A2)','Sun-Gao (C/2026 W1)','Liao-Gao (C/2026 X2)','Rankin (C/2025 V2)']
    result=dict(epoch=str(day), source='NASA/JPL Horizons and CAD', comets=[], cad=[])
    for name in names:
        code=name.split('(')[1][:-1]
        config=dict(format='text',COMMAND="'DES="+code+";'",CENTER="'500@399'",MAKE_EPHEM="'YES'",
                    EPHEM_TYPE="'OBSERVER'",START_TIME="'"+str(day)+"'",STOP_TIME="'"+str(day+dt.timedelta(days=200))+"'",
                    STEP_SIZE="'1 d'",QUANTITIES="'1,9,20,23'",ANG_FORMAT="'DEG'",CSV_FORMAT="'YES'")
        text=load('https://ssd.jpl.nasa.gov/api/horizons.api',config)
        rows=[]
        for line in text.split('$$SOE')[1].split('$$EOE')[0].strip().splitlines():
            r=line.split(',')
            values=[round(float(r[i]),5) for i in (3,4,5,7,9)]
            if not all(map(math.isfinite,values)):
                raise ValueError(code)
            rows.append(values)
        if len(rows)!=201:
            raise ValueError(code)
        result['comets'].append(dict(name=name,start=(day-dt.date(1970,1,1)).days*86400000,data=rows))
    cad=json.loads(load('https://ssd-api.jpl.nasa.gov/cad.api',{'date-min':str(day),
        'date-max':str(day+dt.timedelta(days=133)),'dist-max':'0.02','sort':'date'}))
    for row in cad.get('data',[]):
        r=dict(zip(cad['fields'],row))
        result['cad'].append([r['des'],r['cd'],round(float(r['dist'])*149597870.7),round(float(r['v_rel']),2),r['t_sigma_f']])
    return result

def publish(data):
    path=Path(__file__).with_name('sky-feed.json')
    temp=path.with_suffix('.tmp')
    temp.write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf8')
    temp.replace(path)

if __name__=='__main__':
    publish(snapshot(dt.datetime.now(dt.timezone.utc).date()))
