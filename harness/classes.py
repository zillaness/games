# Draft classes and scouting reports: hidden gems, warnings that mean something, gambles, the firm ceiling, play style fit, old saves. usage: python3 harness/classes.py (harness/classes.js measures the balance)
from playwright.sync_api import sync_playwright
SETUP="""()=>{newLeague(12,'dynasty');G.opt.snd=0;SUB={};while(G.phase!=='resign'){G.drama=null;finishWeek(myGame()?[20,17]:null,true);}G.cexp=[];toFA();toDraft();G.drama=null;unmodal();let k;while((k=curPick())&&k.own!==G.me)aiDraft();gm('scout')}"""
with sync_playwright() as p:
    b=p.chromium.launch();r={};E=[];g=b.new_page(viewport={'width':844,'height':390});g.on('pageerror',lambda e:E.append(str(e)));g.goto('file:///tmp/superb_owl_test.html');ev=g.evaluate;R=lambda k,v:r.__setitem__(k,v)
    ev(SETUP)
    # many classes: the size, the number of stars, near 99 when there are one or two, and no NaN
    c=ev("""()=>{const o=[];for(let i=0;i<300;i++){mkClass();const s=G.cls.filter(p=>p.ovr>=82);o.push([G.cls.length,s.length,Math.min(99,...s.map(p=>p.ovr)),G.cls.every(p=>[p.ovr,p.pot,p.err,p.perr,p.sal].every(isFinite)&&p.pot>=p.ovr&&POS.includes(p.pos)),G.cls.filter(p=>p.gem).length]);}return o}""")
    R('size',all(x[0]==c[0][0] and 140<=x[0]<=160 for x in c));R('stars vary',{x[1] for x in c}>={1,2,3,4,5});R('few are special',all(x[2]>=95 for x in c if x[1]<=2));R('numbers',all(x[3] for x in c));R('gems',2<sum(x[4] for x in c)/300<6)
    # a hidden gem: an ordinary rating by the usual formula with a standout Football IQ, seen only by scouting. He has to start before it is settled
    ev("()=>{window.mk=(k,f)=>{const p=mkProspect('WR',k,f);delete p.frag;delete p.fate;delete p.gam;p.cha=40;delete p.err;delete p.perr;p.yrs=4;return p};window.play=(t,p,first)=>{const d=t.dep[p.pos];t.dep[p.pos]=first?[p.id,...d.filter(i=>i!==p.id)]:[...d.filter(i=>i!==p.id),p.id];}}")
    R('usual formula',ev("()=>{for(let i=0;i<400;i++){const p=mkProspect(pick(POS.slice(0,9)),i%2?6:ri(0,5),i%3===0),w=WT[p.pos];if(p.ovr!==Math.round(p.spd*w[0]+p.pow*w[1]+p.skl*w[2]+p.iq*w[3]))return false;if(i%2&&(p.ovr>68||p.iq<84))return false;}return true}"))
    R('smarter is likelier',ev("()=>{const n={lo:[0,0],hi:[0,0]};for(let i=0;i<3000;i++){const p=mk(6),k=p.iq<89?'lo':p.iq>93?'hi':0;if(k){n[k][0]++;n[k][1]+=p.gem>1;}}return n.lo[1]/n.lo[0]<.35&&n.hi[1]/n.hi[0]>.5}"))
    R('hidden on other teams',ev("()=>{const p=mk(6);return stat1(p,'iq')===p.ovr&&(p.sc=1,stat1(p,'iq')===p.iq)}"))
    R('bench never shows',ev("()=>{const t=me(),p=mk(6);p.gem=86;p.tr=-1;p.sc=1;t.ros.push(p);play(t,p,0);G.phase='season';G.week=0;for(let i=0;i<40;i++)proveIt({[t.i]:{}});const k=!!p.gem;window.gem=p;return k}"))
    R('starting shows',ev("()=>{const t=me(),p=gem,o=p.ovr,q=p.iq;play(t,p,1);G.news=[];for(let i=0;i<PROVE.most;i++)proveIt({[t.i]:{}});return !p.gem&&p.ovr===86&&p.iq===q&&p.tr>=0&&p.pot>=p.ovr&&G.news.some(n=>n.s.includes('has arrived'))}"))
    R('look-alike settles',ev("()=>{const t=me(),p=mk(6),o=p.ovr;p.gem=1;t.ros.push(p);play(t,p,1);for(let i=0;i<PROVE.most;i++)proveIt({[t.i]:{}});return !p.gem&&p.ovr===o}"))
    R('no game, no start',ev("()=>{const t=me(),p=mk(6);t.ros.push(p);play(t,p,1);for(let i=0;i<40;i++)proveIt({});return !!p.gem}"))
    # rookie year fates
    R('falls apart',ev("()=>{const t=me(),o=[];for(const f of['inj','div','gam']){const p=mk(1),b=p.ovr;p.fate=f;t.ros.push(p);G.news=[];G.week=WEEKS-1;proveIt({[t.i]:{}});o.push(b-p.ovr>=6&&!p.fate&&G.news.some(n=>n.s.includes(p.n)))}return o.every(x=>x)}"))
    R('gamble pays',ev("()=>{const t=me(),p=mk(1),b=p.ovr;p.gam=[b-8,b+8];p.fate='up';t.ros.push(p);const shown=potTx(p);proveIt({[t.i]:{}});return shown===(b-8)+' to '+(b+8)&&p.ovr>b&&p.pot===b+8&&!p.gam}"))
    # what the reports say is true
    R('warnings are true',ev("()=>{for(let i=0;i<40;i++){mkClass();for(const p of G.cls){const w=warnings(p).length;if(w!==(p.gam?1:0)+(p.frag?1:0)+(p.cha>=DIVA.star?1:0))return false;if(p.fate&&!w)return false;}}return true}"))
    R('hurt more often',ev("()=>hurtRisk({frag:1})>hurtRisk({})"))
    R('special skill',ev("()=>{const t=me(),f=(iq,age,first)=>{const p=mkP('WR',75,age,80);p.tr=-1;p.dn=9;p.iq=iq;t.ros.push(p);play(t,p,first);for(let i=0;i<300;i++)proveIt({[t.i]:{}});return p.tr>=0};return f(90,22,1)&&!f(90,22,0)&&!f(80,22,1)&&!f(90,29,1)}"))
    R('IQ points to potential',ev("()=>{const a=[],b=[];for(let i=0;i<60;i++){mkClass();G.cls.forEach(p=>{if(p.ovr>=67&&p.ovr<=73&&!p.gam&&!p.gem&&p.err>-12&&p.pos!=='K'&&p.pos!=='P')(p.pot-p.ovr>=8?a:b).push(p.iq);});}const m=l=>l.reduce((s,x)=>s+x,0)/l.length;return m(a)-m(b)>8}"))
    R('gambles too',ev("()=>{const a=[],b=[];for(let i=0;i<200;i++){mkClass();G.cls.forEach(p=>{if(p.gam&&p.ovr<74)(p.fate==='up'?a:b).push(p.iq);});}const m=l=>l.reduce((s,x)=>s+x,0)/l.length;return m(a)-m(b)>8}"))
    R('smart quarterback grows in Skill',ev("()=>{let k=0,o=0;for(let j=0;j<20;j++){const p=mkP('QB',70,22,95);p.dn=5;p.iq=92;calc(p);const a={...p};for(let i=0;i<20;i++)gainXP(p,60);k+=p.skl-a.skl;o+=Math.max(p.spd-a.spd,p.pow-a.pow);}return k>o*1.5}"))
    # potential is a firm ceiling
    R('ceiling',ev("()=>{const p=mkP('WR',75,24,75),q=mkP('WR',75,24,95),f=x=>{for(let i=0;i<10;i++)gainXP(x,60);return x.ovr};const a=f(p),b=f(q);return b-a>=2&&perfNet(me(),mkP('WR',75,24,75),100)<=15}"))
    # a drafted star does not count as home grown
    R('not born twice',ev("()=>{newLeague(12,'dynasty');while(G.phase!=='resign'){G.drama=null;finishWeek(myGame()?[20,17]:null,true);}G.cexp=[];toFA();toDraft();let k;while((k=curPick())&&k.own!==G.me)aiDraft();const p=mk(0,true);G.cls.unshift(p);bornCheck();const c=G.cash;draftP(p);bornCheck();return p.ovr>=95&&G.cash===c&&p.dn===G.dp}"))
    # play style: a big arm suits Air Coryell, an accurate one the West Coast; your own games add to it; ratings never change
    R('fit',ev("()=>{G.sty=null;const p=mkP('QB',75,22,80);p.sc=1;Object.assign(p,{pow:95,skl:68,spd:60,iq:70});calc(p);const o=p.ovr,m=me();m.os='Air Coryell';const a=fitOf(p);m.os='West Coast';const b=fitOf(p);return a[0]>6&&/big arm for Air Coryell/.test(a[1])&&b[0]<0&&p.ovr===o}"))
    R('your games count',ev("()=>{const p=mkP('QB',75,22,80);p.sc=1;Object.assign(p,{pow:95,skl:68,spd:60,iq:70});calc(p);me().os='West Coast';const a=fitOf(p)[0];G.sty={n:5,w:4,att:80,cmp:50,py:800,car:60,qr:10,rc:4};const f=fitOf(p);return f[0]>a+5&&/you throw deep/.test(f[1])}"))
    R('own IQ skipped',ev("()=>{G.sty=null;G.opt.off='play';const p=mkP('QB',75,22,80);p.sc=1;me().os='West Coast';p.iq=60;calc(p);const f=()=>fitOf(p)[0]+WT.QB.reduce((s,x,i)=>s+x*p[ATT[i]],0);const a=f();p.iq=95;return Math.abs(f()-a)<.01}"))
    # screens
    ev(SETUP);ev("()=>{G.cls.slice(0,40).forEach(p=>p.sc=1);gm()}");t=ev("$('view').textContent");R('reports show',any(k in t for k in('Star now','Ready to start','A year away')));R('fits the screen',ev("()=>{const v=$('view');return v.scrollWidth<=v.clientWidth+1&&[...document.querySelectorAll('.pl .nm')].every(e=>e.scrollWidth<=e.clientWidth+1)}"))
    g.locator('[data-a=sort][data-v="cls:fit"]').click();R('sort by fit',ev("()=>{const l=draftList().map(p=>(fitOf(p)||[0])[0]);return l.every((x,i)=>!i||l[i-1]>=x)}"))
    ev("()=>{const p=mkProspect('QB',6);p.sc=1;p.frag=1;p.cha=90;delete p.gam;G.cls.unshift(p);playerCard(p)}");R('card',ev("$('box').textContent.includes('More than his rating')&&$('box').textContent.includes('Fit')||$('box').textContent.toLowerCase().includes(' fit')"))
    # a class from before this version still works, and a save round trip keeps the new fields
    R('old class',ev("()=>{G.cls=[];for(let i=0;i<60;i++){const p=mkP(pick(POS),ri(55,72),22,ri(75,90));p.y={};p.col=1;p.err=2;p.perr=2;p.sc=i%2;G.cls.push(p);}gm();return $('view').textContent.length>500}"))
    R('save code',g.evaluate("async()=>{const p=mk(6);p.frag=1;p.gam=[60,90];me().ros.push(p);const g=await unpack(await pack(JSON.stringify(G))),q=g.teams[G.me].ros.find(x=>x.id===p.id);return q.gem===p.gem&&q.frag===1&&q.gam[1]===90}"))
    print({k:v for k,v in r.items() if not v},E[:3],len(r),'RESULT','PASS' if all(r.values()) and not E else 'FAIL')
