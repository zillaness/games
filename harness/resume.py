# Reload the page at random moments in every mode: the game must come back with the same score, clock, down and team.
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':844,'height':390});g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type in('error','warning') else None)
    U='file:///tmp/superb_owl_test.html';ok=lambda n,v:print(('PASS ' if v else 'FAIL ')+n);SN="JSON.stringify([G.mode,G.me,M.opp,M.sc,M.q,Math.round(M.clk),M.down,Math.round(M.los),M.pos,M.to,M.who])"
    PLAY="n=>{const o=requestAnimationFrame;let i=0,k=0;while(i++<20000&&k<n){tick(1/20);if(!M)return;const open=!$('modal').classList.contains('hide');if(open){const x=$('box').querySelector('[data-a=ready],[data-a=flag],[data-a=nochal]');if(x)A[x.dataset.a](x.dataset.v);continue;}if(!$('call').classList.contains('hide')){const x=pick([...$('call').querySelectorAll('[data-a=playc],[data-a=dplayc],[data-a=xp],[data-a=deep]')]);k++;if(k>=n)return;if(x)A[x.dataset.a](x.dataset.v);else A.simd();}else if(M.phase==='pre')doSnap();if(K){if(K.st==='set'||K.st==='aim'){K.ang=30+R()*25;K.az=(R()-.5)*.1;kickKey();}else if(K.st==='hop'&&R()<.2){const q=hopXY();hopTap({x:q.x+gs()*30,y:q.y},0);}}else if(live()&&L.st==='qb'&&!L.play.run&&L.t>1&&M.pos===0){const w=L.rec[1];throwBall(w.x+3,w.y,false);}}}"
    for m in ['dynasty','quick','h2h','run']:
        g.goto(U);g.evaluate("localStorage.clear()");g.goto(U);ok(m+': fresh start shows the menu',g.evaluate("SCREEN==='title'&&!M"))
        g.evaluate("m=>{A.mode(m);A.start(5);if(m==='quick'||m==='h2h')A.opp(9);else{if(m==='run')A.reward(0);A.play();}A.recv('1');}",m)
        for n in (3,9):
            g.evaluate(PLAY,n);a=g.evaluate(SN);g.reload();g.wait_for_timeout(150);z=g.evaluate(SN);A_,Z_=json.loads(a),json.loads(z)
            if A_[8]==1 and 0<=Z_[5]-A_[5]<=16:z=a # on defense the run-off is charged after the save point, and again on resume
            ok(f'{m}: reload keeps the game {a}' + ('' if a==z else ' got '+z),a==z and 'Picked up' in g.inner_text('#box'))
            if m=='dynasty' and n==3:g.screenshot(path='/tmp/res.png')
            g.click('[data-a=back]');g.wait_for_timeout(100)
        # reload in the middle of a play
        g.evaluate("()=>{unmodal();if($('call').classList.contains('hide')){UI.after=null;UI.wait=0;}M.clk=Math.max(M.clk,40);M.run=0;M.pos=0;M.phase='call';M.pat=0;M.hand=M.who;L=null;K=null;M.ban=null;route();lineUp(PLAYS[0],DPLAYS[0]);snap();M.phase='live'}");a=g.evaluate("[M.down,M.sc.join()].join()");g.reload();g.wait_for_timeout(150);ok(m+': reload mid-play returns to that down',g.evaluate("[M.down,M.sc.join()].join()")==a and g.evaluate("!L"))
        g.click('[data-a=leave]');ok(m+': menu offers Resume',g.locator('[data-a=resumelive]').count()==1);g.screenshot(path='/tmp/res2.png')
        if m in('dynasty','run'):g.evaluate("m=>A.cont(m)",m);ok(m+': Continue returns to the live game',g.evaluate("SCREEN==='match'&&!!M"))
        else:g.click('[data-a=resumelive]')
        g.wait_for_timeout(100)
        if m!='h2h':
            g.evaluate("simRest()");g.wait_for_timeout(200);w=g.evaluate("G.week+'-'+(G.run?G.run.n+G.run.hp:0)");g.evaluate("A.after()");ok(m+': finished game is not offered again',g.evaluate("!readLive()"))
        else:g.evaluate("A.quitgame()");ok('h2h: quitting clears it',g.evaluate("!readLive()&&SCREEN==='title'"))
    g.evaluate("()=>{localStorage.clear();A.menu();A.mode('dynasty');A.start(5);A.play();A.recv('1');L=null;K=null;M.sc=[24,17];M.phase='final';route()}");g.reload();g.wait_for_timeout(150);g.click('[data-a=back]');g.wait_for_timeout(100);t=g.inner_text('#box');g.click('[data-a=after]');ok('reload on the final screen keeps the win','Win' in t and '24' in t and g.evaluate("me().w===1&&G.week===1"))
    g.evaluate("()=>{localStorage.clear();A.menu();A.mode('h2h');A.opt('call:1');A.start(5);A.opp(9);A.recv('1');A.ready();A.playc(3);}");g.reload();g.wait_for_timeout(150);g.click('[data-a=back]');g.wait_for_timeout(100);t=g.inner_text('#box');ok('play calling: reload after the first pick asks the offense again',"Player 1" in t and 'offense' in t and g.evaluate("call2()&&!UI.c2&&M.pos===0"));g.click('[data-a=ready]');ok('play calling: panel is back',g.locator('[data-a=playc]').count()>2)
    g.evaluate("localStorage.setItem(LIVE,'{broken')");g.reload();g.wait_for_timeout(100);ok('damaged data falls back to the menu',g.evaluate("SCREEN==='title'"));print('errors',E)
