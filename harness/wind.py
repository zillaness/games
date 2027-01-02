# The wind blows one way over the stadium, so it turns around between the teams and when they switch ends after each quarter (Sam).
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,x=''):
    global bad
    print(('ok ' if v else 'FAIL ')+n,x if not v else '');bad+=0 if v else 1
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':844,'height':390});E=[];g.on('pageerror',lambda e:E.append(str(e)))
    g.add_init_script("window.requestAnimationFrame=()=>0");g.goto('file:///tmp/superb_owl_test.html');ev=g.evaluate
    start="m=>{localStorage.clear();A.menu();A.mode(m);if(m==='h2h')A.opt('call:2');A.start(5);if(m==='h2h')A.opp(9);else A.play();A.recv('1');unmodal();L=null;K=null;M.std='open';M.bn=[{},{}];M.wx={t:'clear',x:12,y:9,w:15};}"
    # how far the wind moves the same kick: [along it, to the right], by side
    ev("void(window.push=s=>{const w=s?-1:1,a=flight(45,24,0,0,w),z=flight(45,24,0,0,0);return[Math.sign(Math.round((a.x-z.x)*100)),Math.sign(Math.round((a.y-z.y)*100))]})")
    ev(start,'dynasty')
    r=ev("[1,2,3,4,5].map(q=>{M.q=q;return[push(0),push(1)]})")
    ok('you and the computer get opposite wind, and both turn every quarter, overtime too',r==[[[s,s],[-s,-s]] for s in(1,-1,1,-1,1)],r)
    r=ev("(()=>{M.q=1;M.ot=0;M.clk=0;M.pat=0;M.phase='call';const a=push(0);checkQ();const b=push(0);M.q=2;M.clk=0;M.phase='call';checkQ();return[a,b,push(0),M.q]})()")
    ok('it turns at the end of a quarter and at halftime',r==[[1,1],[-1,-1],[1,1],3],r)
    # a real field goal: what flies, and the arrow on the screen, agree
    r=ev("""()=>{const o=[];for(const q of[1,2]){M.q=q;M.clk=80;M.pos=0;M.los=70;M.down=4;M.run=0;M.pat=0;M.phase='call';M.ban=null;startKick('fg');const rot=[],f=X.rotate;X.rotate=function(a){rot.push(a);return f.call(X,a)};drawKick();X.rotate=f;
      const c=kpos(2,40,24,0,0),n=kpos(2,40,24,0,0,0),want=Math.atan2(-(c.x-n.x)*2,c.y-n.y);o.push([Math.sign(c.y-n.y),rot.some(a=>Math.abs(a-want)<.01)]);K=null;hideCtl();}return o}""") if ev("typeof drawKick==='function'") else None
    ok('the arrow points where the ball drifts',r==[[1,True],[-1,True]],r)
    # the clock can run out while the ball is up, or the sides swap: the flight does not change
    r=ev("(()=>{M.q=1;const f=flight(45,24,0,0,1),a=f.pos(2).y;M.q=2;return a===f.pos(2).y})()");ok('a ball in the air keeps its wind',r)
    ev(start,'h2h')
    r=ev("(()=>{M.q=1;M.who=1;const a=push(0),b=push(1);swapSides();return[a,b,push(0),push(1)]})()")
    ok('two players: each gets his own end, whoever holds side 0',r==[[1,1],[-1,-1],[-1,-1],[1,1]],r)
    ok('no errors',not E,E);b.close()
print('RESULT','PASS' if not bad else 'FAIL')
