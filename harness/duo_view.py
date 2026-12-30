# view turning, swipe directions, aiming and tapping in both views, for every seat and hand
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();I=[];bad=0
    for (w,h),h1,h2,v in(((820,1180),'R','R','ball'),((820,1180),'L','R','ball'),((1180,820),'R','L','ball'),((1180,820),'R','R','r'),((1180,820),'R','R','l')):
      for who in(1,2):
        c=b.new_context(viewport={'width':w,'height':h},screen={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:print('ERR',e.stack[:300]));g.goto('file:///tmp/superb_owl_test.html');d=c.new_cdp_session(g)
        def T(t,pts):d.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
        g.wait_for_timeout(200);g.evaluate("([a,b,v,who])=>{A.mode('h2h');A.opt('call:2');A.opt('hand:'+a);A.opt('hand2:'+b);A.opt('view:'+v);A.start(3);A.opp(9);A.recv(String(who===1?0:1));K=null;L=null;M.phase='call';M.pos=0;M.los=25;M.down=1;M.ltg=35;if(M.who!==who)swapSides();M.pos=0;route();}",[h1,h2,v,who]);g.wait_for_timeout(300)
        g.evaluate("()=>{UI.op=PLAYS.find(p=>!p.run&&!p.rpo&&ptype(p)==='short');lineUp(UI.op,UI.dp);cam.x=M.los+9;}");g.wait_for_timeout(200)
        # tap a defender where he is on the glass
        q=g.evaluate("()=>{const s=seatDef(),a=L.ag.filter(a=>a.side==='D'&&a!==L.m2).sort((a,b)=>Math.abs(a.x-L.m2.x)-0)[0];const f=p=>vf()?{x:W-p.x,y:H-p.y}:p,z=f({x:sx(a.x),y:sy(a.y)-cam.s*1.4});return{z,seat:z.x<W/2?1:2,def:s,id:a.p.id,page:ROT?[innerWidth-z.y,z.x]:[z.x,z.y]}}")
        tap=''
        if 1:
            T('touchStart',[(1,*q['page'])]);T('touchEnd',[]);g.wait_for_timeout(60);tap=g.evaluate("i=>L.m2.p.id===i",q['id'])
        r=g.evaluate("""()=>{const s=seatOff(),ph=x=>vf()?W-sx(x):sx(x);return{who:s,VF,away:(ph(M.los+20)-ph(M.los))*(s===1?1:-1)>0,rightTop:(s===1?VF:!VF)}}""")
        x=g.evaluate("()=>{const r=document.querySelector('[data-d=snap]').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}");T('touchStart',[(1,*x)]);T('touchEnd',[]);g.wait_for_timeout(250)
        P=g.evaluate("""()=>{const s=seatOff(),a=(seatHand(s)==='R')===(s===1),x=s===1?W*.13:W*.87,y=a?H*.8:H*.2,m=(a,b)=>ROT?[innerWidth-b,a]:[a,b],k=s===1?-1:1;return[m(x,y),m(x+k*90,y+30),m(x+k*90,y-30)]}""")
        T('touchStart',[(4,*P[0])]);T('touchMove',[(4,*P[1])]);g.wait_for_timeout(150);a=g.evaluate("AIM&&[AIM.on,AIM.tx-L.qb.x,vf()?H-sy(AIM.ty):sy(AIM.ty)]")
        T('touchMove',[(4,*P[2])]);b2=g.evaluate("AIM&&[AIM.ty,vf()?H-sy(AIM.ty):sy(AIM.ty)]");T('touchEnd',[]);z=g.evaluate("[L.st,L.air&&L.air.ty]")
        ok=tap is True and r['who']==who and r['away'] and(v!='ball'or r['rightTop']==((h1 if who==1 else h2)=='R'))and a and a[0]and z[0]=='air';bad+=not ok;print('ok' if ok else 'FAIL',h1,h2,v,r,'tap',tap,'aim',a,'thrown',z);c.close()
    for who in(1,2):
      for kind in('ko','punt'):
        g=b.new_page(viewport={'width':1180,'height':820},has_touch=True);g.on('pageerror',lambda e:print('ERR',e.stack[:300]));g.goto('file:///tmp/superb_owl_test.html')
        r=g.evaluate("""([who,kind])=>{requestAnimationFrame=()=>0;A.mode('h2h');A.opt('call:2');A.start(3);A.opp(9);A.recv('0');K=null;L=null;M.phase='call';M.pos=0;M.los=30;if(M.who!==who)swapSides();M.pos=0;duoView();const v0=VF;startKick(kind);let i=0;while(i++<900&&!(L&&L.ret)){tick(1/30);drawMatch(1/30);if(K&&(K.st==='set'||K.st==='aim')){K.ang=45;kickKey();}}
          if(!L)return['none',K&&K.st];const s=seatOff(),t=VF===(s===1);const k=[who,kind,'returner',s,'view',VF,'turned',VF!==v0];let n=0;while(n++<600&&L&&M.phase==='live'){tick(1/30);if(L)drawMatch(1/30);if(seatOff()===s&&VF!==(s===1))return['turned mid play',k];}return[t&&s!==who?'ok':'FAIL',...k];}""",[who,kind]);bad+=r[0]!='ok';print(*r);g.close()
    print('RESULT','FAIL' if bad else 'PASS')
