import sys
from playwright.sync_api import sync_playwright
U=(__import__('pathlib').Path(__file__).resolve().parent.parent/'bunker_boulevard_v1.1.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    errs=[]
    def pg(w,h):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
        q=c.new_page();q.on('pageerror',lambda e:errs.append(str(e)));q.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        s=c.new_cdp_session(q);s.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'left':59,'right':59,'bottom':21} if w>h else {'top':59,'bottom':34}})
        q.goto(U);q.wait_for_timeout(700);return q
    q=pg(852,393);q.screenshot(path='a.png')
    q.tap('#bHow');q.wait_for_timeout(200);q.screenshot(path='how.png');q.tap('#card .pill')
    q.tap('#streets button:nth-child(3)');q.wait_for_timeout(300)
    for k in ['crew','tank']:q.tap(f'#buy [data-k={k}]');q.wait_for_timeout(900)
    # fly right by real touch drag on the left half
    q.evaluate("""()=>{const c=document.getElementById('cv');const f=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:5,pointerType:'touch',clientX:x,clientY:y,bubbles:true}));f('pointerdown',200,220);f('pointermove',245,200)}""")
    q.wait_for_timeout(2500);x=q.evaluate("[BB.S.craft[0].x,BB.S.craft[0].y,BB.S.units.length,BB.S.cash[0]]");print('flew',x)
    q.evaluate("()=>{for(let i=0;i<60*50;i++)BB.S.over||(i%60||BB.aiBuy(0),BB.step(BB.aiPilot(BB.S.craft[0])))}")
    q.wait_for_timeout(300);q.screenshot(path='b.png')
    q.evaluate("()=>{const S=BB.S;S.bunk[0].o=0;S.bunk[0].hp=320;S.craft[0].dead=0;S.craft[0].hp=100;S.craft[0].x=S.bunk[0].x;S.craft[0].y=230}")
    q.evaluate("()=>document.getElementById('cv').dispatchEvent(new PointerEvent('pointerup',{pointerId:5}))")
    q.wait_for_timeout(900);q.screenshot(path='c.png')
    q.tap('#bPause');q.wait_for_timeout(200);q.reload();q.wait_for_timeout(600);print('resume visible',q.is_visible('#bResume'));q.tap('#bResume');q.wait_for_timeout(300);print('t',q.evaluate('BB.S.t'))
    r=pg(393,852);r.screenshot(path='d.png');r.tap('#streets button:nth-child(5)');r.wait_for_timeout(1500);r.evaluate("()=>{const c=document.getElementById('cv');const f=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:5,pointerType:'touch',clientX:x,clientY:y,bubbles:true}));f('pointerdown',200,200);f('pointermove',220,250)}");r.wait_for_timeout(1500);print('portrait x,y',r.evaluate('[BB.S.craft[0].x,BB.S.craft[0].y]'));r.screenshot(path='e.png')
    # balance: same autopilot on the player side, plus a hands-off player
    print(q.evaluate("""()=>{const out=[];for(const mode of['pilot'])for(let d=0;d<3;d++)for(let l=0;l<6;l++){let w=0,T=[],o=0;for(let k=0;k<6;k++){BB.newGame(l,d,k*77+5);const S=BB.S;while(!S.over&&S.t<1500){if(mode==='pilot'&&Math.floor(S.t*2)!==Math.floor((S.t-1/60)*2))BB.aiBuy(0);BB.step(mode==='pilot'?BB.aiPilot(S.craft[0]):{x:0,y:0});BB.ev.length=0}if(S.over===1)w++;if(!S.over)o++;T.push(Math.round(S.t))}out.push(`${mode} d${d} l${l} wins ${w}/6 undecided ${o} t ${T}`)}return out.join('\\n')}"""))
    print('ERR',errs)
