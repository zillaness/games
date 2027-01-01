# file: harness/click_give.py | author: Sam Cao | How often a hurried click on the back gets him the ball, and what went wrong otherwise. usage: python3 harness/click_give.py [html]
from playwright.sync_api import sync_playwright
import os,re,sys
H=os.path.dirname(os.path.abspath(__file__));SET=re.search(r'SET="""(.*?)"""',open(H+'/realism.py').read(),re.S).group(1);f=sys.argv[1] if len(sys.argv)>1 else '/tmp/superb_owl_test.html'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1600,'height':900});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto('file://'+f);g.evaluate("window.requestAnimationFrame=()=>0;0");g.evaluate(open(H+'/human.js').read());g.evaluate(SET);g.evaluate("window.drawMatch=()=>{};drawMatch=()=>{};hud=()=>{};keysUI=()=>{};0");g.evaluate(open(H+'/click_give.js').read())
    bad=0
    for n,fn in (('pass plays',"p=>!p.run&&!p.rpo&&!p.hail&&p.pa!==2"),('options',"p=>p.rpo"),('runs',"p=>p.run&&hands(p)")):
        for how,o in (('careful',"off:.6,mv:3,press:[60,130]"),('hurried',"off:2,mv:14,press:[60,260]"),('long press',"off:1.5,mv:10,press:[260,600]")):
            r=g.evaluate("()=>clickGive(%d,{f:%s,at:[.03,2.4],%s})"%(400,fn,o));print(f'{n}, {how}:');[print('   ',k.ljust(10),{w:(c if w=="n" else str(round(100*c/v["n"],1))+'%') for w,c in sorted(v.items(),key=lambda z:-z[1])}) for k,v in r.items()]
            s=r['all'].get('got it',0)/r['all']['n'];bad+=s<.92
            if s<.92:print('FAIL he should nearly always get it')
    print('errors',E[:3]);print('RESULT','PASS' if not bad and not E else 'FAIL')
