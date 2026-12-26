# Play calling duel: is it fair to both players? Args: games per pairing (see call_matrix.py for how calls match up).
import sys
from playwright.sync_api import sync_playwright
GAMES=r"""([a,b,n])=>{requestAnimationFrame=()=>0;drawMatch=()=>{};cardArt=()=>{};coinDraw=()=>{};let w=[0,0],pt=[0,0];for(let g=0;g<n;g++){title();A.mode('h2h');A.opt('call:1');SET.o.ql=60;A.start(a);A.opp(b);A.recv(String(g%2));let i=0;while(i++<60000){tick(1/20);const mo=!$('modal').classList.contains('hide');if(mo&&$('box').querySelector('[data-a=rematch]'))break;if(i%3)continue;if(mo){const x=$('box').querySelector('[data-a=ready],[data-a=flag]');if(x)A[x.dataset.a](x.dataset.v);}else if(!$('call').classList.contains('hide')){if(M.phase==='pat')A.xp();else if(M.phase==='kchoice')A.deep();else if(M.pos)A.dplayc(DPLAYS.indexOf(cpuDef()));else{const f=M.down===4&&!M.pat?fourth(0):'go';f==='go'?A.playc(PLAYS.indexOf(cpuOff())):A[f]();}}}
 const s=M.who===1?M.sc:[M.sc[1],M.sc[0]];pt[0]+=s[0];pt[1]+=s[1];w[s[0]>s[1]?0:1]++;}return{w,pt:pt.map(x=>Math.round(x/n*10)/10)};}"""
with sync_playwright() as p:
    b=p.chromium.launch();n=int(sys.argv[1])
    for a,o in [(1,2),(2,1),(9,20),(20,9)]:
        w=[0,0];pt=[0,0]
        for k in range(n//6):
            b.close();b=p.chromium.launch();g=b.new_page();g.goto('file:///tmp/superb_owl_test.html');x=g.evaluate(GAMES,[a,o,6]);w=[w[i]+x['w'][i] for i in (0,1)];pt=[pt[i]+x['pt'][i]/(n//6) for i in (0,1)]
        print('teams',a,o,'wins',w,'points per game',[round(v,1) for v in pt],flush=True)
