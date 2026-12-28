from playwright.sync_api import sync_playwright
JS="""([cfg,team,mode,seed])=>{const log=[];setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF[mode],cfg);mode==='run'?newRun(team):newLeague(team,mode==='run'?'run':'dynasty');G.tell=1;if(mode==='run')G.run.rel=Object.keys(REL).filter(()=>R()<.4);
 const opp=mode==='run'?32+seed%8:(team+7+seed)%32;let done=null;kick0(opp,seed%2,s=>{done=s;});requestAnimationFrame=()=>0;A.recv(seed%2);let i=0,idle=0,kinds={},lastS='';
 while(!done&&i++<60000){try{tick(1/20);}catch(e){return 'EXC '+e.stack+JSON.stringify({p:M&&M.phase})}
  const s=M?[M.phase,M.q,Math.round(M.clk*10),M.sc,M.down,L&&L.st,L&&Math.round(L.t*5),K&&K.st,UI.wait].join():'';if(s===lastS)idle++;else idle=0;lastS=s;if(idle>400)return 'STUCK '+s+' modal '+$('modal').className+' '+$('box').textContent.slice(0,80)+' call '+$('call').className+' '+$('pre').innerHTML;
  if(i%6===0&&M){let b=[];if(!$('modal').classList.contains('hide'))b=[...$('box').querySelectorAll('button')].filter(x=>!['opt','lineup','simrest'].includes(x.dataset.a));else if(!$('call').classList.contains('hide'))b=[...$('call').querySelectorAll('button')].filter(x=>x.dataset.a!=='simd'||R()<.03);else if(!$('pre').classList.contains('hide'))b=[...$('pre').querySelectorAll('button')].filter(x=>x.dataset.a!=='audible'||R()<.1);
   if(b.length){const x=pick(b);kinds[x.dataset.a]=(kinds[x.dataset.a]||0)+1;(A[x.dataset.a]||A.lob)(x.dataset.v);}
   if(!M)break;if(K){if(K.st==='set'||K.st==='aim'){K.ang=30+R()*25;K.az=(R()-.5)*.1;kickKey();}else if(K.st==='hop'&&R()<.2){const q=hopXY();hopTap({x:q.x+gs()*30,y:q.y},0);}}
   else if(live()&&L.st==='qb'&&!L.play.run&&M.pos===0&&!UI.coach&&L.t>1&&R()<.5){const w=pick(L.rec);throwBall(w.x+4,w.y,R()<.3);}
   else if(live()){JOY={x0:0,y0:0,jx:R()*2-1,jy:R()*2-1};if(R()<.3)actJ();if(R()<.15)actV();dash(R()<.4);}}
 }return done?'ok '+done+' iters '+i+' '+Object.keys(kinds).join(' '):'TIMEOUT '+lastS}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    cfgs=[({},'dynasty'),({},'run'),({'off':'coach','dfn':'coach','kick':0},'dynasty'),({'off':'play','dfn':'skip'},'quick'),({'off':'skip','dfn':'play'},'dynasty'),({'ql':60},'dynasty'),({},'run'),({},'dynasty')]
    for n in range(16):
        c,m=cfgs[n%8];g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
        print(m,c,g.evaluate(JS,[c,(n*5)%32,m,n]),E);g.close()
