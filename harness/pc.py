from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');E=[]
    for w,h in[(1920,1080),(1366,768),(720,900),(2560,1080)]:
        q=b.new_page(viewport={'width':w,'height':h});q.on('pageerror',lambda e:E.append(str(e)))
        q.goto((__import__('pathlib').Path(__file__).resolve().parent.parent/'bunker_boulevard_v1.1.html').as_uri());q.wait_for_timeout(700);q.screenshot(path=f'pc{w}_t.png')
        q.click('#bHow');q.wait_for_timeout(100);q.screenshot(path=f'pc{w}_h.png');q.click('#card .pill')
        q.click('#streets button:nth-child(2)');q.mouse.move(w*.7,h*.6);q.keyboard.press('1');q.wait_for_timeout(900);q.keyboard.press('2')
        q.keyboard.down('d');q.keyboard.down('w');q.wait_for_timeout(1100);q.keyboard.up('w');q.keyboard.up('d')
        a=q.evaluate('({x:BB.S.craft[0].x,y:BB.S.craft[0].y,u:BB.S.units.filter(u=>!u.s).length,am:BB.S.craft[0].am,bo:BB.S.craft[0].bo,rk:BB.S.craft[0].rk})')
        q.mouse.down();q.wait_for_timeout(350);sh=q.evaluate("BB.S.shots.filter(s=>s.s===0&&s.k==='mg').map(s=>Math.round(Math.atan2(s.vy,s.vx)*57))[0]")
        q.mouse.move(w*.1,h*.6);q.wait_for_timeout(300);f=q.evaluate('BB.S.craft[0].f');q.mouse.up()
        q.mouse.down(button='right');q.wait_for_timeout(100);q.mouse.up(button='right');q.keyboard.press('e',delay=80);q.wait_for_timeout(50)
        z=q.evaluate('[BB.S.craft[0].am,BB.S.craft[0].bo,BB.S.craft[0].rk]')
        q.evaluate("()=>{const S=BB.S,c=S.craft[0],b=S.bunk[0];b.o=0;b.hp=320;c.dead=0;c.hp=100;c.x=b.x;c.y=230;c.vx=c.vy=0;S.cash[0]=200}");q.wait_for_timeout(400);q.keyboard.press('v');q.wait_for_timeout(200)
        mod=q.evaluate('BB.S.bunk[0].mod');q.screenshot(path=f'pc{w}_g.png')
        ov=q.evaluate("(()=>{const r=i=>document.getElementById(i).getBoundingClientRect();return[r('buy').right,r('fire').left,r('fire').right,r('buy').bottom]})()")
        q.keyboard.press('Escape');q.wait_for_timeout(100);v=q.is_visible('#card');q.keyboard.press('Escape');q.wait_for_timeout(100)
        print(w,h,a,'angle',sh,'face',f,'after',z,'mod',mod,'layout',ov,'pause',v,q.is_visible('#card'))
    print(E)
