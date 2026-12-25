# Test player that plays like a person (see human.js). usage: python3 harness/human.py [plays] [skill 0..1] [opts json: play, hold, patient, defend, detail]
import sys,json,os
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 300;SK=float(sys.argv[2]) if len(sys.argv)>2 else .5;OPT=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
LIB=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'human.js')).read()
JS=r"""([N,SK,diff,opt])=>{requestAnimationFrame=()=>0;drawMatch=()=>{};hud=()=>{};setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:0,inj:0},{diff});if(opt.help!=null)setup0.help=opt.help;newLeague(12,'dynasty');G.tips=99;avgTeams(12,3);const S=newS();kick0(3,1,()=>{});A.recv('1');UI.after=null;
 for(let i=0;i<N;i++){hideCtl();M.phase='call';M.pos=opt.defend?1:0;M.los=ri(20,60);firstTen();M.down=pick([1,1,2,2,3]);M.ltg=Math.min(100,M.los+pick([10,10,7,4,8]));M.clk=100;M.run=0;M.hot={};M.pat=0;M.wx={t:'clear',x:0,y:0,w:0};if(i%50===0)G.teams.forEach(t=>t.ros.forEach(p=>p.en=100));
  const pl=opt.defend?cpuOff():opt.play?PLAYS.find(p=>p.n===opt.play):R()<.62||opt.hold?pick(PLAYS.filter(p=>!p.run)):pick(PLAYS.filter(p=>p.run&&!p.sneak));lineUp(pl,cpuDef());UI.auto=0;snap();M.phase='live';humanPlay(SK,S,opt);L=null;UI.after=null;UI.wait=0;}
 return ['Rookie','Veteran','All-star'][diff].padEnd(9)+fmtS(S,opt.detail);}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    for d in range(3):
        g.goto('file:///tmp/sunday_dynasty_test.html');g.evaluate(LIB);print(g.evaluate(JS,[N,SK,d,OPT]),flush=True)
    if E:print('errors',E[:3])
