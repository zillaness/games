# v1.27.2 checks: the ball on screen and the ruled spot agree. spot.js follows the ball's own pixels, so this does not trust the game's numbers.
import os,sys
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__));N=int(sys.argv[1]) if len(sys.argv)>1 else 45
CASES=[('runs','run',{}),('dives','dive',{}),('dives up field and in','dive',{'ang':.8}),('dives up field and out','dive',{'ang':-.8}),('slides','slide',{}),('goal line slides','slide',{'los':90}),('catches','catch',{}),('goal line runs','run',{'los':96}),('goal line dives','dive',{'los':90}),('sneaks','run',{'play':'QB Sneak','tg':1,'los':50})]
def one(c):
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
        g.evaluate("()=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');kick0(3,1,()=>{});A.recv('1');}");g.add_script_tag(path=HERE+'/spot.js')
        r=g.evaluate("([n,m,o])=>spotRun(n,m,o)",[N*(3 if c[1] in('dive','slide') else 1),c[1],c[2]]);b.close();return c,r,E
bad=0;seen=0
def ok(n,v,x=''):
    global bad
    print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
with ThreadPoolExecutor(4) as ex: R_=list(ex.map(one,CASES))
for c,r,E in R_:
    d=[x for x in r if x['t']!='td' and x['rest'] is not None and (c[1] not in('dive','slide') or x['dv'])];seen+=len(d)
    off=max([abs(x['rest']-x['x']) for x in d] or [0]);wrong=[x for x in d if x['far']>x['ltg']+.25 and x['x']<x['ltg']-.05];short=[x for x in r if x['t']=='td' and x['rest'] is not None and x['rest']<99.9]
    ok(c[0]+': the ball comes to rest on the spot',len(d)>4 and off<.2,(len(d),round(off,2)));ok(c[0]+': never seen over the line and ruled short, and a touchdown is over the goal line',not wrong and not short,[(x['t'],round(x['x'],2),round(x['far'],2),x['ltg']) for x in wrong[:3]]);ok(c[0]+': no errors',not E,E[:2])
print('plays checked',seen);print('RESULT','PASS' if not bad else 'FAIL')
