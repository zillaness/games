# Simple play menu: plays sorted into Run, Short throw, Long throw and Trick play, with a suggested type for the down and distance.
import os
from playwright.sync_api import sync_playwright
LIB=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read()
NEW="""([o,pk])=>{requestAnimationFrame=()=>0;setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,ql:90,kick:0,off:o,dfn:'skip',pk});newLeague(12,'dynasty');G.tips=99;kick0(3,0,()=>{});A.recv('1');}"""
RST="unmodal();hideCtl();UI.after=null;UI.wait=0;L=null;K=null;UI.rk=UI.sk=null;UI.form=null;M.phase='call';M.pat=0;M.note=M.ban=null;M.banShow=0;M.q=1;M.ot=0;M.clk=80;M.run=0;M.down=1;M.los=25;M.ltg=35;M.to=[3,3];M.sc=[0,0];M.pos=0;"
TABS="[...$('call').querySelectorAll('.tabs button')]"
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;E=[]
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    g.goto('file:///tmp/superb_owl_test.html');g.evaluate(LIB);g.evaluate(NEW,['play',1])
    r=g.evaluate("PLAYS.map(p=>[ptype(p),p.n,plain(p),p.tag])")
    for k in ('run','short','long','trick'):print(' ',k+':',', '.join(f'{x[1]} ({x[2]})' for x in r if x[0]==k))
    T={x[1]:x[0] for x in r}
    ok('every play has one of the four types',all(x[0] in('run','short','long','trick') for x in r) and len({x[0] for x in r})==4)
    ok('known plays land where expected',all(T[n]==k for n,k in {'Four Verts':'long','Flood':'long','Dagger':'long','PA Post':'long','PA Deep Cross':'long','PA Leak':'long','Slants':'short','Mesh':'short','Stick':'short','Bubble Screen':'short','Levels':'short','Power':'run','QB Sneak':'run','HB Draw':'run','Flea Flicker':'trick','Statue of Liberty':'trick'}.items()))
    ok('a new play sorts itself, and k overrides',g.evaluate("[ptype({r:{X:'go',Z:'go',S:'go',T:'block',R:'check'}}),ptype({r:{X:'go',Z:'go'},k:'trick'}),ptype({r:{X:'slant',Z:'brandnew'}})]")==['long','trick','short'])
    r=g.evaluate("()=>{"+RST+"route();const t="+TABS+";return[t.map(b=>b.firstChild.textContent),t.filter(b=>b.querySelector('.sg')).length,t.find(b=>b.classList.contains('on')).dataset.v,ptype(recPlay()),$('cards').firstChild.className,PLAYS[+$('cards').firstChild.dataset.v]===recPlay()]}")
    ok('four types and kicks, one suggested and open, coach pick first',r[0]==['Run','Short throw','Long throw','Trick play','Kick and clock'] and r[1]==1 and r[2]==r[3] and r[4]=='rec' and r[5],r)
    r=g.evaluate("()=>{const o={};for(const k in PTYPE){A.form(k);o[k]=[...$('cards').children].map(b=>ptype(PLAYS[+b.dataset.v]));}return[o,[...new Set("+TABS+".filter(b=>b.querySelector('.sg')).map(b=>b.dataset.v))]]}")
    ok('each tab shows only its own plays',all(v and set(v)=={k} for k,v in r[0].items()))
    S="(s)=>{const c={};for(let i=0;i<400;i++){"+RST+"Object.assign(M,s);route();const k="+TABS+".find(b=>b.querySelector('.sg')).dataset.v;c[k]=(c[k]||0)+1;}return c}"
    def sug(**s):return g.evaluate(S,s)
    r=sug(down=3,los=40,ltg=41);ok('3rd and 1: run',set(r)=={'run'},r)
    r=sug(down=3,los=40,ltg=46);ok('3rd and 6: short throw',set(r)=={'short'},r)
    r=sug(down=3,los=40,ltg=55);ok('3rd and 15: long throw',set(r)=={'long'},r)
    r=sug();ok('1st and 10: a mix, mostly run and short',len(r)==4 and r['run']>r['short']>r['long']>r['trick'],r)
    r=sug(q=4,clk=5,sc=[0,7]);ok('last seconds, behind: long throw',set(r)=={'long'},r)
    r=sug(q=4,clk=30,sc=[14,7]);ok('late with a lead: run',set(r)=={'run'},r)
    r=sug(down=2,los=92,ltg=100);ok('close to the goal: nothing long',not {'long','trick'}&set(r),r)
    r=sug(down=4,los=30,ltg=40);ok('4th and 10, own 30: kick',set(r)=={'kick'},r)
    r=g.evaluate("()=>{"+RST+"M.down=4;M.los=30;M.ltg=40;route();const h=$('call').querySelector('button.hot');A.form('run');return[h.textContent,$('cards').children.length>3]}");ok('and punt is lit up, but you can still go for it',r==['Punt',True],r)
    r=g.evaluate("()=>{"+RST+"M.down=4;M.q=4;M.clk=20;M.sc=[0,7];M.los=60;M.ltg=68;route();return UI.form}");ok('4th down, must score: go for it',r in('short','long'),r)
    r=g.evaluate("()=>{"+RST+"M.phase='pat';route();A.two();return["+TABS+".map(b=>b.dataset.v),UI.form,M.pat]}");ok('two point try: no kick tab',r[0]==['run','short','long','trick'] and r[1] in('run','short') and r[2]==1,r)
    r=g.evaluate("()=>{"+RST+"route();A.form('trick');A.flip();A.tempo('hurry');const a=UI.form;const i=PLAYS.findIndex(x=>x.n==='Flea Flicker');A.playc(i);const b=[M.phase,UI.op.n];A.audible();return[a,b,UI.form===ptype(recPlay())]}");ok('tab stays while you look around, play runs, audible reopens',r==['trick',['pre','Flea Flicker'],True],r)
    r=g.evaluate("()=>{"+RST+"route();pauseUI();[...document.querySelectorAll('#modal button')].find(b=>b.dataset.v==='pk:0').click();A.resume();const a="+TABS+".map(b=>b.dataset.v);const t=$('cards').querySelector('small').textContent;pauseUI();[...document.querySelectorAll('#modal button')].find(b=>b.dataset.v==='pk:1').click();A.resume();return[a.includes('Gun'),"+TABS+"[0].dataset.v,UI.form in PTYPE]}");ok('switch menus from pause, both ways',r==[True,'run',True],r)
    r=g.evaluate("()=>{"+RST+"M.pos=0;G.opt.off='auto';M.down=4;M.los=30;M.ltg=40;route();const a=UI.form;"+RST+"route();A.audible();const b=UI.form===ptype(UI.op);G.opt.off='play';return[a,b]}");ok('works with Just play',r==['kick',True],r)
    for t in('run','long','kick'):
        g.evaluate("t=>{"+RST+"M.run=1;route();A.form(t)}",t);g.wait_for_timeout(200);g.screenshot(path=f'/tmp/simple_{t}.png')
    r=g.evaluate(TABS+".map(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=844&&r.height>=40})");ok('all tabs fit without scrolling',all(r),r)
    g.evaluate("()=>{"+RST+"route();pauseUI()}");g.wait_for_timeout(200);g.screenshot(path='/tmp/simple_opt.png')
    # whole games on the suggested play
    r=g.evaluate("""()=>{const o=[];for(const pk of[1,0]){let pts=0,opp=0,sn=0,done=0;for(let i=0;i<4;i++){setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0,ql:90,kick:0,off:'play',dfn:'skip',pk});newLeague(12,'dynasty');G.tips=99;kick0(3,i%2,()=>{});A.recv(String(i%2));let n=0;
      while(M&&M.phase!=='final'&&n++<60000){if(UI.after){tick(.1);continue;}if(M.phase==='kchoice'){A.deep();continue;}if(M.phase==='pat'&&M.pos===0){A.xp();continue;}if(M.phase==='pre'){sn++;doSnap();if(L&&M.phase==='live')humanPlay(.5,newS(),{});continue;}
        if(M.phase==='call'&&!$('call').classList.contains('hide')){if(M.down>=4&&!M.pat){const h=pk?UI.s4:fourth(0);if(h!=='go'){A[h]();continue;}}lineUp(recPlay(),cpuDef());continue;}tick(.1);}
      if(M&&M.phase==='final'){done++;pts+=M.sc[0];opp+=M.sc[1];}unmodal();UI.after=null;L=null;}o.push([done,sn,pts,opp]);}return o}""");ok('full games on suggested plays finish (simple, then full menu: games, snaps, points, against)',r[0][0]==4 and r[0][1]>60,r)
    print(E or '','RESULT','FAIL' if bad or E else 'PASS')
