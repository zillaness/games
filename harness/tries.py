# Two point tries and penalties: a good try always pays, a flag that takes a score away says so, and a flag on the defense never costs a score. usage: python3 harness/tries.py
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,x=''):
    global bad
    print(('ok ' if v else 'FAIL ')+n,x if not v else '');bad+=0 if v else 1
HOLD="{side:'O',n:'Holding',y:10}";OFF="{side:'D',n:'Offside',y:5}";PI="{side:'D',n:'Pass interference',x:99,spot:1}"
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));ev=g.evaluate
    g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html')
    # one play through the real buttons and banners. fp: the flag on it, res: how it ends
    ev("""()=>{window.try_=(mode,pos,pat,fp,res,o)=>{setup0=Object.assign({diff:1,snd:0,push:0},DEF[mode],{flags:0,inj:0,ko:0,ret:0},o||{});newLeague(12,mode);kick0(13,1,()=>{});A.recv('1');
      L=null;K=null;UI.after=null;UI.wait=0;unmodal();M.q=2;M.ot=0;M.foe=null;M.rels=[];M.sc=[0,0];M.sc[pos]=pat?6:0;M.clk=40;M.pos=pos;M.down=1;M.los=98;M.ltg=100;M.pat=0;M.phase='call';if(pat){M.pat=1;if(pos===0){M.phase='pat';A.two();}else twoPt();}
      lineUp(PLAYS.find(p=>p.n==='Four Verts'),DPLAYS[0]);M.phase='live';doSnap();const c=L.car||L.qb;L.fp=fp;L.bump=null;finish(res);if(!fp)L.flag=null;const ban=M.ban.join(' / ');afterPlay();const f=UI.after;UI.after=null;f();
      const seen=()=>({ban,sc:M.sc.slice(),pat:M.pat,phase:M.phase,los:M.los,pos:M.pos,ask:M.phase==='flag'?$('modal').innerText.replace(/\\s+/g,' '):'',hot:M.phase==='flag'?[...$('modal').querySelectorAll('.hot')].map(x=>x.textContent).join():''});return seen()};
      window.pick_=v=>{A.flag(v);return{sc:M.sc.slice(),pat:M.pat,los:M.los}};0}""")
    t=lambda mode,pos,pat,fp='null',res="{t:'td',x:100}",o='{}':ev(f"try_('{mode}',{pos},{pat},{fp},{res},{o})")
    for m,o in(('run','{}'),('quick','{}'),('dynasty','{}'),('h2h','{}'),('h2h','{call:1}')):
        nm=m+(' calls only' if 'call' in o else '')
        r=t(m,0,1,o=o);two=[0,8] if m=='h2h' and 'call' not in o else [8,0] # the phone changes hands, and its holder is listed first
        ok(f'{nm}: a good try is worth two',r['sc']==two and not r['pat'] and r['ban'].startswith('Two points!'),r)
        r=t(m,0,1,OFF,o=o);ok(f'{nm}: a flag on the defense leaves the two points up, nothing to answer',r['sc']==two and not r['ask'] and 'declined' in r['ban'],r)
        r=t(m,0,0,PI,o=o);ok(f'{nm}: same for a touchdown',r['sc']==[6,0] and not r['ask'] and r['pat']==1,r)
    for m in('run','dynasty'):
        r=t(m,0,1,HOLD);ok(f'{m}: holding takes the two points off, says so, and you try again',r['sc']==[6,0] and r['pat']==1 and r['los']==88 and r['ban'].startswith('Two points called back / Holding'),r)
        r=t(m,0,0,HOLD);ok(f'{m}: holding on a touchdown says so too',r['sc']==[0,0] and r['los']==88 and r['ban'].startswith('Touchdown called back / Holding'),r)
        r=t(m,0,1,HOLD,"{t:'inc',x:98}");ok(f'{m}: holding on a failed try does not give you another',r['sc']==[6,0] and not r['pat'],r)
        r=t(m,0,1,OFF,"{t:'inc',x:98}");ok(f'{m}: offside on a failed try: you choose, and it suggests another go',r['phase']=='flag' and 'try is played again' in r['ask'] and r['hot'].startswith('Accept'),r)
        r=ev("pick_('1')");ok(f'{m}: and you get it, closer',r['pat']==1 and r['los']==99 and r['sc']==[6,0],r)
        r=t(m,1,1,HOLD);ok(f'{m}: they score the try while holding: you choose',r['phase']=='flag' and r['hot'].startswith('Accept') and 'called back' not in r['ban'],r)
        r=ev("pick_('0')");ok(f'{m}: decline and it counts',r['sc']==[0,8] and not r['pat'],r)
        r=t(m,1,1,OFF);ok(f'{m}: your offside does not take their two points off',r['sc']==[0,8] and not r['pat'],r)
    ok('no errors',not E,E[:3]);print('RESULT','FAIL' if bad else 'PASS');b.close()
