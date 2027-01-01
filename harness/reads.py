# file: harness/reads.py | author: Sam Cao | The defense reads a play you keep calling (v1.71, Sam). How much it is worth is measured by spam.js; this checks the rules.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    g=b.new_page(viewport={'width':844,'height':390});g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html')
    g.evaluate("""()=>{window.requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,ko:0});newLeague(12,'dynasty');kick0(3,1,()=>{});A.recv('1');UI.after=null;K=null;L=null;unmodal();
     window.pl=n=>PLAYS.find(p=>p.n===n);window.after=(l,n)=>{M.seen=[];l.forEach(x=>sawPlay(pl(x)));return readLv(pl(n));};
     window.ready=()=>{L=null;K=null;UI.after=null;UI.rk=null;M.phase='call';M.pos=0;M.pat=0;M.auto=false;M.down=1;M.los=40;M.ltg=50;M.clk=90;M.q=2;};0}""")
    v='Four Verts'
    r=g.evaluate("v=>[1,2,3,4,5,6,9,12].map(n=>after(Array(n).fill(v),v))",v)
    ok('twice in a row is free, then it climbs and stops at full',r[0]==r[1]-r[1]==0 and r[1]<.15 and all(a<=c for a,c in zip(r,r[1:])) and r[-1]<=1 and r[-1]>.85,[round(x,2) for x in r])
    ok('one call in four is never read',g.evaluate("v=>Math.max(...[0,1,2,3].map(k=>after([...Array(12)].map((_,i)=>i%4===k?v:['Slants','Power','Curls'][i%3]),v)))",v)<.1)
    ok('it wears off as you call something else',g.evaluate("v=>after([...Array(8).fill(v),'Slants','Power','Curls','Mesh'],v)",v)<.15)
    a,c=g.evaluate("v=>[after(['Spread Verts','Post Wheel','Sluggo','Spread Verts','Post Wheel','Sluggo'],v),after(['Slants','Curls','Slants','Curls','Slants','Curls'],v)]",v);ok('other deep passes warm it up some, short ones do not',0<a<.8 and c==0,[a,c])
    ok('a sneak and a Hail Mary are never read',g.evaluate("()=>after(Array(9).fill('QB Sneak'),'QB Sneak')+after(Array(9).fill('Hail Mary'),'Hail Mary')")==0)
    r=g.evaluate("()=>{ready();M.seen=Array(9).fill('Four Verts');const c={};for(let i=0;i<600;i++){const n=cpuDef().n;c[n]=(c[n]||0)+1;}return c;}");ok('they answer four deep mostly with Cover 4',r.get('Cover 4',0)>330 and r.get('Tampa 2',0)+r.get('Cover 2 Drop',0)<60,r)
    ok('every answer is a real defense',g.evaluate("()=>PLAYS.every(p=>antiOf(p).length)&&Object.values(ANTI).flat().every(n=>DPLAYS.some(d=>d.n===n))"))
    r=g.evaluate("""()=>{const f=(k,dd,dr)=>{L.know=k;return catchOdds(L.rec[0],L.ag.find(a=>a.side==='D'&&spotOn(a)==='S'),dd,dr,0,0,{d:15,lob:false},false);};ready();M.seen=[];setup(pl('Four Verts'),DPLAYS.find(d=>d.n==='Cover 4'));const o=[f(0,3,.3),f(1,3,.3),f(0,.6,.3),f(1,.6,.3),f(0,1.4,.3),f(1,1.4,.3),f(0,1.4,1.3),f(1,1.4,1.3)];L=null;return o;}""")
    ok('a good throw to an open man is as safe as ever',r[0]==r[1],r[:2]);ok('a closely contested throw is caught less and picked more',r[3]['p']<r[2]['p'] and r[3]['pk']>r[2]['pk']);ok('a man a step off adds no pick risk, unless the throw is bad',r[5]['pk']==r[4]['pk'] and r[7]['pk']>r[6]['pk'])
    r=g.evaluate("""()=>{const o=[];[false,true].forEach(fl=>DPLAYS.forEach(d=>{ready();setup(pl('Four Verts'),d,fl);L.ag.filter(a=>a.side==='D'&&a.zn&&a.p.pos==='CB').slice(0,2).forEach(a=>{if(Math.abs(a.as[1])>6&&Math.sign(a.zn.y-CY)!==Math.sign(a.y-CY))o.push([fl,d.n]);});}));L=null;return o;}""");ok('flipped or not, a corner guards the side he lines up on',not r,r)
    def card(n,pk=0):
        return g.evaluate("([n,pk])=>{ready();G.opt.pk=pk;M.seen=Array(n).fill('Four Verts');offPanel();UI.form=pk?'long':'Gun';offPanel();const b=[...$('call').querySelectorAll('[data-a=playc]')].find(b=>+b.dataset.v===PLAYS.indexOf(pl('Four Verts')));return b.querySelector('small').textContent;}",[n,pk])
    r=[card(0),card(4),card(9),card(9,1)];ok('the play card warns you',r[0]=='Deep shot' and r[1]=='Catching on' and r[2]==r[3]=='They know this',r)
    card(9);g.screenshot(path='/tmp/reads_card.png')
    ok('the coach does not suggest a play they are reading',g.evaluate("()=>{let n=0;for(let i=0;i<200;i++){ready();G.opt.pk=1;M.seen=Array(9).fill('Four Verts');if(readLv(recPlay())>=TEND.cold)n++;}return n;}")<5)
    r=g.evaluate("()=>{ready();G.opt.pk=0;M.seen=Array(9).fill('Four Verts');lineUp(pl('Four Verts'),cpuDef());const a=[L.know,L.txt.map(t=>t.s)];ready();lineUp(pl('Slants'),cpuDef());return[...a,L.know,L.txt.length];}");ok('they say so at the line, only on that play',r[0]>.8 and 'They know this one!' in r[1] and r[2]==0 and r[3]==0,r)
    r=g.evaluate("()=>{ready();M.seen=Array(9).fill('Four Verts');lineUp(pl('Four Verts'),cpuDef(),1);const k=L.know;M.pos=1;setup(pl('Four Verts'),cpuDef());return[k,L.know];}");ok('not when the coach called it, and not for the computer',r==[0,0],r)
    r=g.evaluate("()=>{ready();M.seen=['Mesh'];M.seen2=['Power'];swapSides();const a=[M.seen[0],M.seen2[0]];swapSides();return[...a,M.seen[0]];}");ok('two players: each has their own habits',r==['Power','Mesh','Mesh'],r)
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS')
