# Pro rules clocks: the game clock runs from the whistle to the snap after a tackle in bounds, and the play clock ends in delay of game.
from playwright.sync_api import sync_playwright
NEW="""([rules,f,ql])=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{rules,flags:f,inj:0,kick:0,ql});newLeague(12,'dynasty');G.tips=99;kick0(3,0,()=>{});A.recv('1');presnap=()=>null;
 window.RST=(o={})=>{unmodal();hideCtl();paused=false;UI.after=null;UI.wait=0;UI.dl=0;L=null;K=null;resetPC();G.opt.off='play';G.opt.dfn='play';G.opt.flags=f;Object.assign(M,{phase:'call',pat:0,note:null,ban:null,banShow:0,q:1,ot:0,clk:100,down:1,los:40,ltg:50,to:[3,3],sc:[0,0],pos:0,run:1},o);};
 window.go=s=>{for(let i=0;i<Math.round(s*20);i++)tick(1/20);};window.menu=()=>!$('call').classList.contains('hide');
 // end the play now with result r, then let the banner pass
 window.end=r=>{L.flag=null;finish(r);L.flag=L.rev=null;afterPlay();};
 window.sn=n=>{lineUp(PLAYS.find(x=>x.n===n),cpuDef());doSnap();};window.PN=s=>PLAYS.findIndex(x=>x.n===s);}"""
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def page(rules='pro',flags=1,ql=120,w=844,h=390):
        g=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True).new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);g.goto('file:///tmp/superb_owl_test.html');g.evaluate(NEW,[rules,flags,ql]);return g
    near=lambda a,c,t=.2:abs(a-c)<=t
    g=page();J=lambda s:g.evaluate('()=>{'+s+'}')
    r=J("RST();route();go(6);const a=[M.clk,M.used];A.playc(PN('Four Verts'));go(4);return[...a,M.clk,M.used,M.phase]");ok('clock runs in the menu and at the line',near(r[0],94) and near(r[1],6) and near(r[2],90) and near(r[3],10) and r[4]=='pre',r)
    r=J("RST({run:0});route();go(6);return[M.clk,M.used,$('hud').innerText]");ok('stopped clock stays put, play clock still runs',r[0]==100 and near(r[1],6) and (':19' in r[2] or ':20' in r[2]),r)
    for t,x,dn,want in (('tackle',44,1,1),('oob',44,1,0),('inc',40,1,0),('tackle',44,4,0),('tackle',-2,1,0)):
        r=J("RST({run:0,los:%d,ltg:%d,down:%d});sn('Four Verts');L.car=L.rec[0];const c=M.clk;end({t:'%s',x:%s,by:null});go(1);const a=c-M.clk;go(4);return[a,M.run,M.phase,menu()]"%((40,50,dn,t,x) if x>0 else (3,13,dn,t,x)));ok(f'{t} at {x} on down {dn}: clock '+('runs from the whistle' if want else 'stops'),(r[0]>.8)==bool(want) and r[1]==want,r)
    r=J("RST();route();go(25.5);const a=[M.los,M.down,M.run,$('ban').innerText,M.clk];go(1.7);return[...a,menu(),M.used,M.ltg]");ok('delay of game costs 5 yards, keeps the down, stops the clock',r[0]==35 and r[1]==1 and r[2]==0 and 'Delay' in r[3] and near(r[4],75) and r[5] and r[6]<1 and r[7]==50,r)
    r=J("RST();route();A.playc(0);go(26);return[M.los,M.phase,$('pre').classList.contains('hide')]");ok('delay of game at the line too',r[0]==35 and r[2],r)
    r=J("RST();route();go(60);return[M.los,paused]");ok('two in a row pauses the game',r==[30,True],r)
    r=J("RST();route();go(3);pauseUI();const a=[M.clk,M.used];go(20);const c=[M.clk,M.used];A.resume();go(1);return[a,c,M.used]");ok('pause stops both clocks and resume keeps them',r[0]==r[1] and near(r[2],4),r)
    r=J("RST();route();A.playc(0);go(2);const t=$('pre').innerText;A.audible();go(1);return[t,M.clk,M.used,M.run]");ok('audible keeps the clocks going',near(r[1],97) and near(r[2],3) and r[3]==1,r)
    r=J("RST();route();A.playc(0);A.burn();go(3.5);return[M.used,M.clk,M.phase,$('pre').innerText]");ok('Run clock drains fast, then leaves time to snap',21<=r[0]<=24 and near(r[1]+r[0],100) and r[2]=='pre' and 'Run clock' not in r[3],r)
    r=J("RST();route();go(5);A.timeout();go(3);const a=[M.clk,M.used,M.to[0]];RST();route();A.playc(0);go(5);A.pto();go(3);return[a,[M.clk,M.used,M.to[0]]]");ok('timeouts stop the clock from the menu and the line',all(near(x[0],95) and near(x[1],3) and x[2]==2 for x in r),r)
    r=J("RST({q:2,clk:4});route();go(5);const a=[M.q,M.clk];go(3);RST({q:1,clk:4,to:[3,3]});route();A.playc(0);go(5);const z=[M.q,L===null];go(3);return[a,z,menu(),M.phase]");ok('quarter ends in the menu or at the line',r[0]==[3,120] and r[1]==[2,True] and r[2],r)
    r=J("RST({q:4,clk:4,sc:[7,3]});route();go(5);return[M.phase]");ok('game ends when time runs out',r[0]=='final',r)
    # defense
    r=J("const o=[];for(const [q,sc,clk] of [[1,[0,0],100],[4,[3,0],40],[4,[0,3],60]]){RST({pos:1,q,sc,clk});route();const c=M.ct;A.dplayc(0);let n=0;const c0=M.clk;while(M.phase==='pre'&&n++<400)tick(1/20);o.push([c,c0-M.clk,n/20,M.phase]);L=null;}return o");ok('they snap on their own schedule: normal, hurry, milk',[x[0] for x in r]==['normal','hurry','milk'] and near(r[0][1],13,1) and r[1][1]<6 and near(r[2][1],24,1) and all(x[2]<5 for x in r),r)
    r=J("RST({pos:1,q:4,sc:[3,0],clk:40});route();go(5);const a=menu();go(4.5);return[a,M.phase,M.clk,UI.dp===UI.drp]");ok('slow pick: the coach calls it',r[0] and r[1]=='pre' and r[3],r)
    r=J("RST({pos:1,q:4,sc:[3,0],clk:60});route();let n=0;while(M.phase!=='live'&&n++<2000){if(M.phase==='pre'){A.switch();if(n%7===0){A.audible();}}tick(1/20);}return[n/20,60-M.clk]");ok('stalling on defense cannot hold up the snap',r[0]<32,r)
    r=J("RST({pos:1});route();go(4);A.timeout();go(2);return[M.clk,M.to[0],M.run]");ok('timeout on defense',near(r[0],96) and r[1]==2 and r[2]==0,r)
    r=J("kick0(3,0,()=>{});A.recv('0');delete M.used;delete M.lim;M.note=null;route();go(3);const a=[M.used,menu()];A.dplayc(0);let n=0;while(M.phase==='pre'&&n++<400)tick(1/20);return[...a,n/20]");ok('opening drive on defense, and games saved before this version',near(r[0],3) and r[1] and r[2]<5,r)
    r=J("RST({pos:1,q:4,sc:[7,0],clk:11,los:55,ltg:65});route();const h=UI.cpu.hail;A.dplayc(0);let n=0;while(M.phase==='pre'&&n++<400)tick(1/20);return[!!h,M.clk]");ok('down a score with seconds left, they throw the Hail Mary',r[0] and 3<r[1]<8,r)
    # just play
    r=J("const o=[];for(const [sc,clk] of [[[0,0],100],[[7,0],60],[[0,7],40]]){RST({q:sc[0]||sc[1]?4:1,sc,clk});G.opt.off='auto';route();go(4);o.push([UI.tempo,M.used,M.phase]);}return o");ok('just play: the coach works the clock at the line',[x[0] for x in r]==['normal','milk','hurry'] and 13<=r[0][1]<18 and 20<=r[1][1]<23 and near(r[2][1],4),r)
    r=J("RST({down:2});route();const u=M.used;A.kneel();return[100-M.clk,M.run,M.down]");ok('kneel runs the play clock out',near(r[0],27) and r[1]==1 and r[2]==3,r)
    r=J("RST({pat:1,run:0,los:98,ltg:100,down:4});route();go(26);return[M.los,M.pat,M.clk]");ok('two point try has a play clock',r[0]==93 and r[1]==1 and r[2]==100,r)
    # looks
    J("RST();G.opt.off='play';route();go(21)");g.screenshot(path='/tmp/ck_menu.png');J("A.playc(PN('Four Verts'));tick(.01);tick(.01)");g.screenshot(path='/tmp/ck_line.png')
    fit="[...document.querySelectorAll('#pre button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})&&(()=>{const d=[...document.querySelectorAll('#hud>div')],m=document.querySelector('#hud button').getBoundingClientRect();return d[0].getBoundingClientRect().left>=0&&d[d.length-1].getBoundingClientRect().right<=m.left})()"
    ok('fits on screen',g.evaluate(fit));J("RST({pos:1});route();go(2)");g.screenshot(path='/tmp/ck_def.png')
    g.context.close();g=page(w=667,h=375);J("RST();route();A.playc(PN('Four Verts'));tick(.01);tick(.01)");ok('fits on a small phone',g.evaluate(fit));g.screenshot(path='/tmp/ck_small.png');g.context.close()
    g=page(flags=0);r=J("RST();route();go(25.2);const a=[M.phase,M.los];RST();route();A.playc(0);go(25.2);const c=M.phase;RST({down:4,los:20,ltg:30});route();go(26);return[a,c,M.pos]");ok('penalties off: the coach picks and it snaps instead of a flag',r[0]==['pre',40] and r[1] in('live','dead') and r[2]==1,r);g.context.close()
    g=page(ql=60);r=J("RST({clk:50});route();go(10);return M.clk");ok('short quarters tick slower between plays',near(r,45),r);g.context.close()
    g=page('arcade');r=J("RST();route();go(30);const a=[M.clk,M.phase,$('hud').querySelector('.pclk')===null,$('call').innerText.includes('Milk')];A.playc(0);return[...a,M.clk]");ok('arcade is unchanged',r[0]==100 and r[1]=='call' and r[2] and r[3] and near(r[4],95.5,.3),r)
    print(E or '','RESULT','FAIL' if bad or E else 'PASS')
