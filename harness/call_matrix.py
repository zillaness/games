# Play calling duel: average gain, success rate and turnovers for each kind of call against each defense. Args: plays per cell, then defenses (default all).
import sys
from playwright.sync_api import sync_playwright
J=r"""([n,di])=>{requestAnimationFrame=()=>0;cardArt=()=>{};coinDraw=()=>{};title();A.mode('h2h');A.opt('call:1');const rn=()=>{A.mode('h2h');A.opt('call:1');A.start(ri(0,15));A.opp(ri(16,31));A.recv('1');unmodal();if(M.who!==1||M.pos)swapSides();UI.coach=true;};const Q=['Quick','Safe','Beats blitz'],OG=[p=>p.run&&p.tag!=='Trick play'&&!p.sneak,p=>!p.run&&Q.includes(p.tag),p=>p.pa===1,p=>!p.run&&!p.pa&&!Q.includes(p.tag)];const d=DPLAYS[di],out=[];
for(const f of OG){const l=PLAYS.filter(f);let y=0,to=0,ok=0,sk=0,big=0;for(let i=0;i<n;i++){if(i%20===0)rn();M.pos=0;M.los=40;M.phase='live';firstTen();M.pat=0;M.hot={};[0,1].forEach(s=>teamOf(s).ros.forEach(p=>p.en=100));setup(l[i%l.length],d,R()<.5);L.me=null;snap();let t=0;while(L.st!=='dead'&&t++<1500){qbAI(1/60);step(1/60,null);}const r=L.res,g=r.t==='inc'||r.t==='int'?0:Math.min(100,r.x)-40;if(r.t==='int'||r.t==='fum')to++;if(r.t==='sack')sk++;if(g>=4)ok++;if(g>=20)big++;y+=g;}out.push([y/n,ok/n*100,big/n*100,sk/n*100,to/n*100].map((x,i)=>x.toFixed(i?0:1)).join('/'));}return[d.n,...out];}"""
with sync_playwright() as p:
    n=int(sys.argv[1]);T=[]
    b=p.chromium.launch();g=b.new_page();g.goto('file:///tmp/superb_owl_test.html');N=g.evaluate("DPLAYS.length")
    print('yards / % gaining 4+ / % 20+ / % sacked / % turnover');print(' '*13+''.join(x.rjust(19) for x in ['Run','Quick','Play action','Other pass']))
    A=[0]*4
    pick=sys.argv[2:]
    for i in range(N):
        if pick and g.evaluate('i=>DPLAYS[i].n',i) not in pick:continue
        b.close();b=p.chromium.launch();g=b.new_page();g.goto('file:///tmp/superb_owl_test.html');r=g.evaluate(J,[n,i]);print(r[0].ljust(13)+''.join(x.rjust(19) for x in r[1:]),flush=True)
        for k in range(4):A[k]+=float(r[k+1].split('/')[0])/N
    print('average'.ljust(13)+''.join(('%.1f'%x).rjust(19) for x in A))
