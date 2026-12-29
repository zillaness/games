# usage: duo.py [first last]. Live two players on one tablet: whole games played by random touches from both seats at the same time, checking sides, scores, secrecy and that nobody gets stuck.
import sys
from playwright.sync_api import sync_playwright
JS=r"""seed=>{requestAnimationFrame=()=>0;const real=drawMatch;let dn_=0;const RD=(s=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;})(seed*7919+11);
 title();A.mode('h2h');A.opt('call:2');SET.o.call=2;SET.o.rules='arcade';SET.o.flags=SET.o.inj=0;SET.o.off=SET.o.dfn='play';SET.o.kick=1;SET.o.ql=60;SET.o.hand=seed%2?'R':'L';SET.o.hand2=seed%3?'R':'L';SET.o.dirO=seed%4<2?'R':'L';SET.o.plays=seed%2?'pick':'auto';A.start(seed%32);A.opp((seed*7+3)%32);
 const V=[],chk=(n,v)=>{if(!v&&V.length<6&&!V.some(x=>x.startsWith(n)))V.push(n+' '+[M&&M.phase,M&&M.q,M&&M.sc,M&&M.who,M&&M.pos,L&&L.st]);};
 const t1=G.me,t2=M.opp;A.recv(String(seed%2));const ev=(t,id,x,y,el)=>(el||cv).dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:false}));
 const T={};let nid=10,i=0,idle=0,ls='',pts={1:0,2:0},st={plays:0,pass:0,comp:0,picks:0,punt:0,hop:0,fg:0,tds:0,poss:0,both:0,sw:0,dmove:0},lw=M.who,lp='',lm2=null;
 const seatTouch=(s)=>{const top=s===2,k=s+(RD()<.5?'a':'b'),y0=top?H*.25:H*.75;if(!T[k]){if(RD()<.5){const id=nid++,x=k.endsWith('a')?W*.15:W*.85;T[k]={id,x,y:y0+(RD()-.5)*H*.2,n:0};ev('pointerdown',id,T[k].x,T[k].y);}}
   else{const t=T[k];t.n++;if(RD()<.75){t.x+=(RD()-.5)*120;t.y+=(RD()-.5)*120;ev('pointermove',t.id,t.x,t.y);}else{ev(RD()<.05?'pointercancel':'pointerup',t.id,t.x,t.y);delete T[k];}}};
 while(i++<120000){tick(1/20);if(!M)return'lost M';if(i%40===0&&M.phase!=='final'){try{drawMatch(1/60);dn_++;}catch(e){return'DRAW '+e.stack;}}
  const P=M.who,s=M.sc,n1=P===1?s[0]:s[1],n2=P===1?s[1]:s[0];chk('team matches player',G.me===(P===1?t1:t2)&&M.opp===(P===1?t2:t1));if(K){if(K!==st.k_){Object.defineProperty(st,'k_',{value:K,writable:true,enumerable:false,configurable:true});st.kn=0;}if(++st.kn>3000)return'STUCK KICK '+JSON.stringify(K,(k,v)=>k==='p'||k==='df'||k==='men'?undefined:v);}chk('scores never drop',n1>=pts[1]&&n2>=pts[2]);if(n1-pts[1]===6||n2-pts[2]===6)st.tds++;pts[1]=n1;pts[2]=n2;if(P!==lw){st.poss++;lw=P;}
  if(L&&(live()||M.phase==='pre')){chk('two humans',L.me&&L.m2);if(L.me&&L.m2){chk('m2 is a defender',L.m2.side==='D');chk('me not a defender',L.me.side==='O');chk('offense is side 0',M.pos===0);}if(JOY&&D2.JOY)st.both++;if(L.m2!==lm2){st.sw++;lm2=L.m2;}}
  if(M.phase==='pre'&&!K){const tx=[...document.querySelectorAll('.seat')].map(e=>{const k=e.querySelector('.pk');return e.textContent.replace(k?k.textContent:'','');}).join('');chk('nothing at the line names the play',!tx.includes(UI.op.n)&&!tx.includes(UI.dp.n)&&!tx.includes(plain(UI.op)));}if(UI.du){chk('no leak of the call',!['op','dp'].some(k=>UI.du[k]&&[...document.querySelectorAll('.dp')].some(e=>e.textContent.includes('Picked')&&e.textContent.includes(UI.du[k].n))));}
  if(M.phase+(L&&L.st)!==lp){lp=M.phase+(L&&L.st);if(lp==='liveqb')st.plays++;if(lp==='liveair')st.pass++;if(L&&L.play.fake&&lp==='liveqb')st.fake=(st.fake||0)+1;if(L&&L.ret&&lp==='livepunt')st.punt++;if(M.phase==='kick'&&K&&K.kind==='on')st.on=(st.on||0)+1;if(M.phase==='kchoice')st.kc=(st.kc||0)+1;}
  const key=[M.phase,M.q,Math.round(M.clk*9),s,M.down,L&&L.st,L&&Math.round(L.t*5),K&&K.st,K&&Math.round(K.t*5),UI.wait].join();idle=key===ls?idle+1:0;ls=key;if(idle>600)return'STUCK '+key+' '+$('box').textContent.slice(0,80)+' | '+$('duo').textContent.slice(0,200)+V.join(';');
  const open=!$('modal').classList.contains('hide');
  if(open&&$('box').querySelector('[data-a=rematch]')){const w=n1>n2?1:2;chk('right winner',$('box').querySelector('h1').textContent.includes('Player '+w)&&n1!==n2);return(V.length?'FAIL ':'ok ')+'P1 '+n1+' P2 '+n2+' '+JSON.stringify(st)+' '+V.join(' | ');}
  if(open){if(i%6===0){const b=[...$('box').querySelectorAll('button')].filter(x=>!['opt','lineup','menu'].includes(x.dataset.a));if(b.length)b[Math.floor(RD()*b.length)].click();}continue;}
  if(i%4===0){const b=[...$('duo').querySelectorAll('[data-d]')].filter(x=>x.dataset.d!=='pause'&&x.offsetParent);if(b.length){const x=b[Math.floor(RD()*b.length)];if(!(x.dataset.d==='clock'&&RD()<.8))ev('pointerdown',nid++,0,0,x);}}
  if(K){if(K.st==='hop')st.hop++;else st.fg++;if(K.st==='hop'&&RD()<.1){const q=hopXY(),z=kp(q),top=RD()<.5;ev('pointerdown',nid++,q.x,q.y);}else if(K.st==='aim'||K.st==='set'){if(RD()<.05){K.ang=30+RD()*25;kickKey();}}}
  for(const s of[1,2])if(RD()<.5)seatTouch(s);
  if(live()&&L.st==='qb'&&!L.play.run&&L.t>1.2&&RD()<.1&&L.rec.length){const w=L.rec[Math.floor(RD()*L.rec.length)];throwBall(w.x+3,w.y,false);}
 }return'TIMEOUT '+ls;}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for n in (range(*map(int,sys.argv[1:3])) if len(sys.argv)>1 else range(8)):
        g=b.new_page(viewport={'width':1180,'height':820},has_touch=True);E=[];g.on('pageerror',lambda e:E.append(str(e.stack)[:500]));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html')
        try:r=g.evaluate(JS,n)
        except Exception as e:r='FAIL '+str(e)[:700]
        ok=r.startswith('ok')and not E;bad+=not ok;print(r if ok else 'FAIL '+r,E[:2] or '',flush=True);g.close()
    print('RESULT','PASS' if not bad else 'FAIL')
