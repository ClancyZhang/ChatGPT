// Synthetic Horizons responses. Never contact JPL from CI.
const {execFileSync}=require('node:child_process');
execFileSync('python3',['-B','-c',String.raw`
import update_feed as u
u.check_version('API VERSION: 1.2\r\n',True)
u.check_version('{"signature":{"version":"1.5"}}',False)
for payload,plain in [('API VERSION: 1.20',True),('',True),('{}',False),('{"signature":{"version":"2"}}',False)]:
    try:
        u.check_version(payload,plain)
    except ValueError:
        continue
    raise AssertionError('unverified API version')
code='C/2026 X2'
parent='  90004999    2026   C/2026 X2   C/2026 X2   Liao-Gao\n'
fragment='  90005000    2026   C/2026 X2-B   C/2026 X2-B   Liao-Gao\n'
body='Target body name: Liao-Gao (C/2026 X2)\nCenter body name: Earth (399)\n Date__(UT)__HR:MN\n$$SOE\nrow\n$$EOE'
def simulate(rows, result=body):
    calls=[]
    def load(url,q):
        calls.append(q['COMMAND'])
        if len(calls)==1:
            return 'Matching small-bodies:\n'+rows
        assert calls==['query',"'90004999;'"]
        return result
    return u.horizons(load,{'COMMAND':'query'},code)
assert simulate(fragment+parent)==['row']
for rows,response in [(fragment,body),(parent+parent,body),(parent,body.replace('X2)','X2-B)')),
                      (parent,body.replace('$$EOE','')),(parent,'no data')]:
    try:
        simulate(rows,response)
    except ValueError:
        continue
    raise AssertionError('accepted ambiguous, wrong or incomplete ephemeris')
`],{cwd:__dirname,stdio:'inherit'});
console.log('Passed exact comet designation, fragment rejection and incomplete Horizons checks.');
