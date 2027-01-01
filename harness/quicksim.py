# Simulated games end on the result and Continue without scrolling, and a tap on a setting leaves the list where it was (Sam).
import sys
from playwright.sync_api import sync_playwright
P=sys.argv[1] if len(sys.argv)>1 else 'file:///tmp/superb_owl_test.html'
bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',n,'' if v else x)
# tap the lowest setting in view that is not chosen yet; returns scroll before and after
TAP="""sel=>{const b=document.querySelector(sel);b.scrollTop=b.scrollHeight;const r=b.getBoundingClientRect(),y=b.scrollTop;const l=[...b.querySelectorAll('[data-a=opt]:not(.gold)')].filter(x=>!/^(kp|db|call|vib|snd):/.test(x.dataset.v)&&x.getBoundingClientRect().top>r.top&&x.getBoundingClientRect().bottom<r.bottom);const t=l[l.length-1];t.click();const n=document.querySelector(sel);return[y,n.scrollTop,t.dataset.v]}"""
SEEN="""()=>{const b=document.querySelector('#box'),c=b.querySelector('[data-a=close],[data-a=after]').getBoundingClientRect(),r=b.getBoundingClientRect();return{fits:b.scrollTop===0&&c.top>=r.top&&c.bottom<=Math.min(r.bottom,innerHeight),open:b.querySelectorAll('details[open]').length,sum:[...b.querySelectorAll('summary')].map(x=>x.textContent),vis:b.innerText}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,w,h,touch in [('phone',844,390,True),('small phone',667,375,True),('PC',1280,720,False)]:
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        g.goto(P); g.wait_for_timeout(300)
        held=lambda r:r[0]>40 and abs(r[1]-r[0])<3
        for m in ['quick','dynasty','run']:
            g.evaluate("m=>{title();A.mode(m)}",m); r=g.evaluate(TAP,'#box'); ok(f'{name}: {m} setup stays put',held(r),r)
        g.evaluate("()=>{unmodal();A.mode('quick')}"); ok(f'{name}: a sheet opened again starts at the top',g.evaluate("$('box').scrollTop")==0)
        g.evaluate("()=>{unmodal();newLeague(12,'dynasty');G.opt.snd=0;SET={};gm('opt')}"); r=g.evaluate(TAP,'#view'); ok(f'{name}: Options tab stays put',held(r),r)
        g.evaluate("gm('home')"); g.click('[data-a=simwk]'); s=g.evaluate(SEEN)
        ok(f'{name}: simulated week shows the result and Continue',s['fits'] and ('Win' in s['vis'] or 'Loss' in s['vis']),s)
        ok(f'{name}: play by play is there but closed',s['open']==0 and 'Play by play' in s['sum'] and 'Q1' not in s['vis'],s)
        g.screenshot(path='/tmp/q_week_'+name.replace(' ','_')+'.png')
        g.click('summary'); ok(f'{name}: a tap opens the play by play','Q1' in g.evaluate("$('box').innerText"))
        g.click('[data-a=close]'); ok(f'{name}: Continue goes on to the next week',g.evaluate("$('modal').classList.contains('hide')&&TAB==='home'&&G.week===1"))
        g.evaluate("()=>{G.drama=null;A.play('go');unmodal();M.phase='call';route();pauseUI()}"); r=g.evaluate(TAP,'#box'); ok(f'{name}: paused settings stay put',held(r),r)
        g.click('[data-a=simrest]'); g.wait_for_timeout(300); s=g.evaluate(SEEN)
        ok(f'{name}: Sim to the end shows the result and Continue',s['fits'] and s['open']==0 and 'Stats' in s['sum'] and 'passing yards' not in s['vis'],s)
        g.screenshot(path='/tmp/q_rest_'+name.replace(' ','_')+'.png')
        g.click('[data-a=after]'); ok(f'{name}: and goes on',g.evaluate("SCREEN==='gm'&&G.week===2"))
        # a game played to the end still shows its stats
        g.evaluate("()=>{G.drama=null;A.play('go');unmodal();M.auto=true;M.phase='call';while(M.phase!=='final')simDrive();M.auto=false;M.note=M.ban=null;route()}"); ok(f'{name}: a played game still shows its stats','passing yards' in g.evaluate("$('box').innerText"))
        # winning it all in a simulated final
        g.evaluate("()=>{M=null;unmodal();newLeague(12,'dynasty');G.opt.snd=0;while(G.phase==='season'){G.drama=null;byeOn()?takeBye('heal'):finishWeek([30,10],true)}while(G.rd<3){byeOn()?takeBye('heal'):finishWeek(myGame()?[30,10]:null,true)}const o=simGame;for(let i=0;i<1;i++){G.teams.forEach(t=>{if(t.i!==G.me)t.ros.forEach(p=>{p.ovr=40;ATT.forEach(a=>{if(p[a]!=null)p[a]=30})})})}gm('home');A.simwk()}"); s=g.evaluate(SEEN)
        ok(f'{name}: the final fits too',s['fits'],s); print('    ',s['vis'].split('\n')[0])
        ok(f'{name}: no errors',not errs,errs); c.close()
    b.close()
print('RESULT','FAIL' if bad else 'PASS')
