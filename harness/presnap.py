# Before the snap: motion, shifts after an audible, illegal shifts, false starts, offsides and free plays.
from playwright.sync_api import sync_playwright
NEW="""(q)=>{UI.after=null;UI.prev=null;L=null;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:1,inj:0,ql:90,kick:0},q);newLeague(12,'dynasty');G.tips=99;kick0(3,0,()=>{});A.recv(q.recv||'1');UI.after=null;$('ban').innerHTML='';M.pos=q.recv==='0'?1:0;M.phase='call';M.los=40;firstTen();UI.cpu=cpuOff();}"""
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[];g=b.new_context(viewport={'width':844,'height':390},has_touch=True).new_page()
    g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');ev=g.evaluate
    ev("window.requestAnimationFrame=()=>0;drawMatch=()=>{};window.pl=n=>PLAYS.find(p=>p.n===n);window.dpl=n=>DPLAYS.find(p=>p.n===n);window.go=s=>{for(let i=0;i<s*30&&M&&M.phase==='pre';i++)tick(1/30);};window.P0=Object.assign({},PRE);window.set_=o=>Object.assign(PRE,P0,{odds:0,fs:0,jump:0,late:0,cpu:0},o);window.far=s=>L.ag.filter(a=>a.side===s&&Math.hypot(a.hx-a.x,a.hy-a.y)>1).length;window.ids=()=>L.ag.map(a=>a.p.id).sort().join();0")
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def new(**q):ev(NEW,q)
    # motion
    for r in ['pro','arcade']:
        new(rules=r,flags=0);ev("set_({odds:1});lineUp(pl('Bubble Screen'),dpl('Man Press'))")
        a=ev("[L.rec[2].y<CY===L.flip>0,offSet()]");ev("go(1.6)");m=ev("[Math.hypot(L.rec[2].vx,L.rec[2].vy)>2,Math.abs(L.ag.find(d=>d.man===L.rec[2]).y-L.rec[2].y)<3.5]")
        ev("window.y0=L.rec[2].y;doSnap()");s=ev("[M.phase,!L.fp,Math.abs(L.rec[2].wp[0].y-L.rec[2].y)<4]");ok(f'{r}: motion starts on the far side, his man chases, and snapping during it is legal',all(a) and all(m) and s==['live',True,True],[a,m,s])
        ev("L=null;M.phase='call';lineUp(pl('Bubble Screen'),dpl('Cover 3'));go(5)");ok(f'{r}: motion ends at his normal spot',ev("L.pre.mo.st===2&&Math.abs(L.rec[2].y-CY-9.5*L.flip)<3"))
    # the route keeps its shape and mirrors across the ball
    new();ev("set_({odds:1});lineUp(pl('HB Draw'),dpl('Cover 2'));L.rec[2].rt='flat';setRoute(L.rec[2]);holdRoute(L.rec[2]);window.d0=L.rec[2].wp[0].y-L.rec[2].y;go(5)");ok('a route mirrors when he crosses the ball',ev("Math.abs((L.rec[2].wp[0].y-L.rec[2].y)+d0)<.01"),ev("[d0,L.rec[2].wp[0].y,L.rec[2].y,L.pre.mo.st,L.rec[2].rt]"))
    # audible, arcade: instant
    new(rules='arcade');ev("set_({});lineUp(pl('Slants'),dpl('Cover 2'));A.audible();lineUp(pl('Power'),cpuDef())");ok('Arcade: an audible is instant',ev("offSet()&&far('O')===0&&far('D')===0"))
    # audible, pro
    new();ev("set_({late:1});lineUp(pl('Four Verts'),dpl('Man Press'));window.w=ids();A.audible()");c=ev("[$('call').textContent.includes('Same eleven'),L!==null]");ev("A.playc(PLAYS.indexOf(pl('Power')))")
    a=ev("[ids()===w,far('O')>1,far('D')>0,offSet(),UI.dp.f,$('pre').textContent]");ok('Pro: the same men shift to the new formation, and so does the defense',all(c) and a[0] and a[1] and a[2] and not a[3] and a[4]=='Nickel',[c,a])
    t=ev("(()=>{let t=0;while(!offSet()&&t<8){tick(1/60);t+=1/60;}return[t,far('O'),far('D'),L.ag.some(a=>a.lost&&Math.hypot(a.hx-a.x,a.hy-a.y)>1)]})()");ok('your men are set in a few seconds, with a defender still out of place',.6<t[0]<5 and t[1]==0 and t[3],t)
    ev("tick(1/60);doSnap()");ok('snapping then is legal',ev("M.phase==='live'&&!L.fp"));
    new();ev("set_({});lineUp(pl('Four Verts'),dpl('Man Press'));A.audible();A.keepcall()");ok('keeping the play goes straight back to the line',ev("M.phase==='pre'&&offSet()&&UI.op.n==='Four Verts'&&!$('pre').classList.contains('hide')"))
    ev("A.audible();A.pause();A.resume()");ok('pausing in the audible menu keeps it',ev("M.phase==='call'&&!!UI.prev&&!$('call').classList.contains('hide')"));ev("A.keepcall();go(.2);A.preflip()");ok('Flip makes the team shift too',ev("!offSet()&&far('O')>0"))
    # illegal shift
    new();ev("set_({});lineUp(pl('Four Verts'),dpl('Cover 2'));A.audible();A.playc(PLAYS.indexOf(pl('Power')));go(.2);doSnap()");a=ev("[M.phase,L.fp&&L.fp.n]");ev("finish({t:'tackle',x:M.los+9});advance()");ok('snapping before your men are set is an illegal shift, 5 yards back, same down',a==['live','Illegal shift'] and ev("M.los===35&&M.down===1&&M.ltg===50"),[a,ev("[M.los,M.down,M.ltg]")])
    new();ev("set_({});lineUp(pl('Four Verts'),dpl('Cover 2'));A.audible();A.playc(PLAYS.indexOf(pl('Power')));go(.2);doSnap();finish({t:'int',x:60,by:L.ag.find(a=>a.side==='D')});advance()");ok('the defense keeps an interception on it',ev("M.pos===1"))
    new(flags=0);ev("set_({});lineUp(pl('Four Verts'),dpl('Cover 2'));A.audible();A.playc(PLAYS.indexOf(pl('Power')));doSnap()");a=ev("M.phase");ev("go(6)");ok('with penalties off the ball waits until they are set',a=='pre' and ev("M.phase==='live'&&!L.fp"))
    # each audible sharpens the defense
    d=ev("(()=>{const r=[];for(const k of [1,3]){let s=0;for(let i=0;i<40;i++){M.phase='call';M.pos=0;UI.prev=null;lineUp(pl('Four Verts'),dpl('Man Press'));M.aud=0;for(let j=0;j<k;j++){A.audible();A.playc(PLAYS.indexOf(j%2?pl('Four Verts'):pl('Power')));}s+=L.ag.filter(a=>a.side==='D').reduce((x,a)=>x+a.dl,0)/440;}r.push(s);}return r})()");ok('repeated audibles make the defense react faster',d[1]<d[0]*.6,d)
    # false start, encroachment, offside and free plays
    new();ev("set_({fs:9});lineUp(pl('Four Verts'),dpl('Cover 2'));go(5)");ok('a lineman flinches: false start, 5 yards',ev("M.phase==='dead'&&M.los===35&&$('ban').textContent.includes('False start')"))
    def jump(hit):new();ev("(h)=>{set_({jump:9});lineUp(pl('Four Verts'),dpl('Cover 2'));L.pre.jp.hit=h;L.pre.jp.at=.5;window.j=L.pre.jp.a;go(.7)}",hit)
    jump(True);ev("go(1)");ok('a defender who hits your line is flagged at once',ev("M.phase==='dead'&&M.los===45&&$('ban').textContent.includes('Encroachment')"))
    jump(False);ev("go(2)");ok('one who gets back in time is fine',ev("M.phase==='pre'&&Math.abs(j.x-j.hx)<.1&&!L.pre.jp"))
    jump(False);ev("doSnap()");a=ev("[M.phase,L.fp&&L.fp.n]");ev("finish({t:'int',x:60,by:j});M.banShow=0;advance()");c=ev("M.phase");ev("A.flag('1')");ok('snap before he gets back and it is a free play, even on an interception',a==['live','Offside'] and c=='flag' and ev("M.pos===0&&M.los===45&&M.down===1"),[a,c])
    jump(False);ev("doSnap();finish({t:'td',x:100});advance()");ok('a touchdown on it just counts, nothing to answer',ev("M.sc[0]")==6 and ev("M.phase")=='pat')
    new(flags=0);ev("set_({fs:9,jump:9})");ok('no flinches or jumps with penalties off',ev("(lineUp(pl('Slants'),dpl('Cover 2')),!L.pre.jp)"))
    # on defense
    new(recv='0');ev("set_({cpu:9});UI.cpu=pl('Four Verts');lineUp(UI.cpu,dpl('Man Press'));L.me=L.ag.filter(a=>a.side==='D')[6];window.mp=L.me.p;for(let i=0;i<200&&UI.op===UI.cpu;i++)go(.1)");ok('the computer audibles, your defense adjusts and you keep your man',ev("UI.op.n!=='Four Verts'&&L.me.p===mp&&L.me.side==='D'"),ev("UI.op.n"))
    r=ev("()=>{const o={live:0,early:0,flag:0,other:0};for(let i=0;i<150;i++){M.pos=1;M.phase='call';M.los=40;firstTen();M.clk=60;M.run=0;UI.after=null;UI.prev=null;resetPC();lineUp(pl('Four Verts'),dpl('Man Press'));go(16);if(M.phase==='live'){L.fp?o.early++:o.live++;}else if(M.phase==='dead')o.flag++;else o.other++;}return o}")
    ok('it never snaps before its own men are set',r['early']==0 and r['other']==0 and r['live']>120,r)
    new(recv='0');ev("set_({});UI.cpu=pl('Four Verts');M.lim=9;M.used=0;lineUp(UI.cpu,dpl('Man Press'));go(3);A.audible();M.used=7.6");a=ev("$('call').querySelectorAll('[data-a=dplayc]').length===DPLAYS.filter(p=>p.f==='Nickel').length&&$('call').textContent.includes('Keep the call')");ev("A.dplayc(DPLAYS.indexOf(dpl('Cover 4')));go(1.5)");ok('your own audible keeps the front, and they can snap while you shift',a and ev("M.phase==='live'&&UI.dp.n==='Cover 4'"),a)
    # with the play clock
    new();ev("set_({});lineUp(pl('Four Verts'),dpl('Cover 2'));M.used=9;A.audible();for(let i=0;i<60;i++)tick(1/30)");u=ev("M.used");ev("A.playc(PLAYS.indexOf(pl('Power')))");ok('the play clock keeps running through an audible',10.8<u<11.2 and ev("M.used>=10.8&&M.phase==='pre'"),u)
    ev("L.pre.jp={k:'fs',at:0,a:L.ag[0]};go(6)");ok('a dead ball foul resets it',ev("M.phase==='dead'&&!M.used"))
    new();ev("set_({});lineUp(pl('Four Verts'),dpl('Cover 2'));M.used=23;A.audible();for(let i=0;i<75;i++)tick(1/30)");ok('running out in the audible menu is delay of game',ev("$('ban').textContent.includes('Delay')"))
    new(recv='0');ev("set_({});UI.cpu=pl('Four Verts');UI.drp=dpl('Bear');M.lim=9;M.used=2;lineUp(UI.cpu,dpl('Man Press'));A.audible();for(let i=0;i<240&&UI.prev;i++)tick(1/30)");ok('too slow on a defensive audible keeps your call',ev("UI.dp.n==='Man Press'&&!UI.prev&&M.phase==='pre'"),ev("[M.phase,UI.dp.n]"))
    # everything on, many snaps: nobody is lost and nothing breaks
    ev("Object.assign(PRE,P0,{fs:.05,jump:.12,cpu:.3})");new();r=ev("""()=>{const o={live:0,fs:0,enc:0,free:0,ill:0,stuck:0,bad:0};for(let i=0;i<800;i++){M.pos=i%2;M.phase='call';M.los=40;firstTen();M.clk=60;M.pat=0;UI.after=null;UI.prev=null;lineUp(cpuOff(),cpuDef());const n=ids();if(i%5===0&&M.phase==='pre'){go(R()*2);if(M.phase==='pre'){A.audible();if(UI.prev)M.pos?A.dplayc(DPLAYS.indexOf(pick(DPLAYS.filter(p=>p.f===UI.dp.f)))):A.playc(ri(0,PLAYS.length-1));}}
      if(L&&ids()!==n)o.bad++;if(M.pos===0){go(R()*4);if(M.phase==='pre')doSnap();}else go(14);if(M.phase==='pre')o.stuck++;else if(M.phase==='dead'){$('ban').textContent.includes('False')?o.fs++:o.enc++;}else{o.live++;if(L.fp)L.fp.side==='D'?o.free++:o.ill++;if(L.ag.some(a=>!isFinite(a.x+a.y+a.vx)))o.bad++;}}return o}""")
    ok('800 snaps with everything on',r['bad']==0 and r['stuck']==0 and r['fs']>5 and r['enc']>3 and r['free']>3,r)
    print(E or '','RESULT','FAIL' if bad or E else 'PASS');b.close()
