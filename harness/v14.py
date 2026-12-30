# v1.4 checks: head to head overtime, saves from the old name, adaptive option. Saves screenshots.
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390});g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None)
    ok=lambda n,v:print(('PASS ' if v else 'FAIL ')+n)
    g.goto('file://'+__import__('os').path.abspath(__file__).replace('harness/v14.py','sunday_dynasty_v1.3.html')+'');g.evaluate("setup0=null;newLeague(7,'dynasty');G.cash=42.5;save();got={win1:2026};localStorage.setItem('sunday_dynasty_1_ach',JSON.stringify(got))")
    g.goto('file:///tmp/superb_owl_test.html');ok('title is Superb Owl',g.title()=='Superb Owl');g.wait_for_timeout(200);g.screenshot(path='/tmp/v_title.png')
    g.click('[data-v=dynasty]');g.screenshot(path='/tmp/v_setup.png');g.click('[data-a=cont]');ok('save made under the old name loads',g.evaluate("G.cash===42.5&&G.me===7&&!!got.win1"))
    g.evaluate("A.tab('opt');A.opt('diff:3')");g.screenshot(path='/tmp/v_adapt.png');ok('adaptive can be switched on in an old save',g.evaluate("G.opt.diff===3&&lvl('o')===AD.o"))
    OT="""([first,second])=>{const H=()=>{while(M.phase==='pat')cpuKick(true);if(M.phase==='kchoice'){M.phase='call';kickoff(0,0);}};title();A.mode('h2h');A.start(1);A.opp(2);A.recv('1');unmodal();G.opt.ko=0;K=null;UI.after=null;M.q=5;M.ot=1;M.otp=0;M.clk=60;M.sc=[14,14];M.pos=0;const o=[];
      for(const x of [first,second]){if(M.phase==='final')break;if(M.pos===1)swapSides();const w=M.who;if(x==='fg'){kickDone(true,false,30);H();}else if(x==='td'){M.los=95;firstTen();setup(PLAYS[0],DPLAYS[0]);snap();L.car=L.rb;L.st='run';finish({t:'td',x:100});advance();H();}else turn(50);o.push('P'+w+' '+x);}
      return M.phase+' '+o.join(', ')+' '+(M.who===1?M.sc:[M.sc[1],M.sc[0]]).join('-');}"""
    R=lambda a,b_:g.evaluate(OT,[a,b_])
    r=R('fg','td');ok('overtime: FG then TD, second player wins ('+r+')',r.startswith('final P1 fg, P2 td') and '17-20' in r)
    r=R('fg','stop');ok('overtime: FG then stop ('+r+')',r.startswith('final') and '17-14' in r)
    r=R('td','fg');ok('overtime: TD then FG ('+r+')',r.startswith('final P1 td, P2 fg'))
    r=R('fg','fg');ok('overtime: both score 3, keeps going ('+r+')',r.startswith('call'))
    r=R('stop','fg');ok('overtime: stop then FG ('+r+')',r.startswith('final') and '14-17' in r)
    g.evaluate("title();unmodal();A.mode('h2h')");g.screenshot(path='/tmp/v_h2h.png');g.evaluate("A.start(1);A.opp(18)");g.screenshot(path='/tmp/v_coin.png');g.evaluate("A.recv('0')");g.wait_for_timeout(100);g.screenshot(path='/tmp/v_hand.png');ok('second player starts when he receives','Player 2' in g.inner_text('#box'));g.click('[data-a=ready]');g.wait_for_timeout(400);g.screenshot(path='/tmp/v_play.png')
    g.evaluate("M.sc=[21,17];M.stats=[180,60,150,44];M.phase='final';hideCtl();route()");g.screenshot(path='/tmp/v_end.png');print('errors',E)
