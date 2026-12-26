# Memory after many plays with the page allowed to breathe, as on a real phone.
import os
from playwright.sync_api import sync_playwright
LIB=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read()
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390});g=c.new_page();g.goto('file:///tmp/superb_owl_test.html');g.evaluate(LIB);cd=c.new_cdp_session(g)
    g.evaluate("()=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0});newLeague(12,'dynasty');kick0(3,1,()=>{});A.recv('1');UI.after=null}");m=[]
    for k in range(6):
        g.evaluate("()=>{const S=newS();for(let i=0;i<25;i++){hideCtl();unmodal();M.phase='call';M.pos=i%2;M.los=30;firstTen();M.clk=100;M.pat=0;M.ban=null;UI.after=null;UI.wait=0;route();lineUp(cpuOff(),cpuDef());UI.auto=0;if(!L)continue;snap();M.phase='live';humanPlay(.5,S,{});L=null;UI.after=null;}}");g.wait_for_timeout(200);cd.send('HeapProfiler.collectGarbage');x=cd.send('Runtime.getHeapUsage')['usedSize']/1e6;d=cd.send('Memory.getDOMCounters')['nodes'];m.append((round(x,2),d))
    print(m,'ok' if m[-1][0]<m[1][0]*1.3+1 and m[-1][1]<m[1][1]*1.5+200 else 'FAIL')
