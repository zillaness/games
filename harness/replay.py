# Replay booth: every kind of call, right and wrong: loops, scrubs by touch, gives the verdict, and the game goes on with the right result.
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();bad=0;c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda x:E.append(x.text) if x.type=='error' else None);cd=c.new_cdp_session(g);sheet=Image.new('RGB',(1700,3140));n=0
    T=lambda t,pts:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]})
    def ok(n,v,x=''):
        global bad
        print('ok' if v else 'FAIL',n,x);bad+=0 if v else 1
    def shot():
        global n
        g.screenshot(path='/tmp/r1.png');sheet.paste(Image.open('/tmp/r1.png').convert('RGB'),((n%2)*850,(n//2)*392));n+=1
    for k,good in (('catch',1),('catch',0),('fumble',1),('fumble',0),('drop',1),('drop',0)):
        g.goto('file:///tmp/superb_owl_test.html');g.evaluate("""([k,good])=>{setup0=Object.assign({diff:1,snd:0,push:0,auto:1},DEF.dynasty,{flags:1,inj:0});newLeague(12,'dynasty');kick0(3,1,()=>{});A.recv('1');UI.after=null;UI.wait=0;M.ban=null;M.pos=k==='drop'?1:0;M.phase='call';M.los=40;firstTen();lineUp(PLAYS.find(x=>x.n==='Dagger'),DPLAYS.find(x=>x.n==='Cover 3'));snap();M.phase='live';L.st='air';L.tgt=L.rec[0];L.air={tx:52,ty:16,x0:35,y0:16,T:1,t:.9,d:17,pk:1,tip:{}};if(k==='drop'){L.st='run';L.car=L.caught=L.rec[0];L.cont=1;L.cx=50;L.car.x=52;}else if(k==='fumble'){L.st='run';L.car=L.rb;L.rb.x=46;}finish(k==='catch'?{t:'inc',x:52,broke:1}:k==='fumble'?{t:'fum',x:46,by:L.ag.find(a=>a.side==='D')}:{t:'tackle',x:52});L.flag=null;L.rev={k,gap:good?2.5:-2.5,good:!!good};afterPlay();}""",[k,good])
        b0=g.evaluate("[M.ch,M.to[0]]");g.tap('[data-a=review]');ok('same uniforms and skin as on the field',g.evaluate("""()=>{const seen=[],o=poseSprite;poseSprite=(...a)=>{seen.push(a.slice(0,5)+'');return o(...a);};L.ag.forEach(drawAgent);poseSprite=o;return seen.includes(RV.pa+'')&&seen.includes(RV.pb+'')&&RV.pa[0]!==RV.pb[0];}"""));g.wait_for_timeout(700);t1=g.evaluate("RV.T");g.wait_for_timeout(400);t2=g.evaluate("RV.T");ok(f'{k} {good}: plays by itself',t2>t1)
        r=g.locator('#rv').bounding_box();y=r['y']+r['height']/2;X=lambda u:r['x']+r['width']*(.06+.88*u);T('touchStart',[(X(.2),y)]);T('touchMove',[(X(.8),y)]);g.wait_for_timeout(60);a=g.evaluate("RV.T");T('touchMove',[(X(.5),y)]);g.wait_for_timeout(60);z=g.evaluate("RV.T");ok('drag scrubs both ways',abs(a-.8)<.03 and abs(z-.5)<.03,[a,z]);g.wait_for_timeout(120)
        if k=='fumble':T('touchMove',[(X(g.evaluate("rvKey()")),y)]);g.wait_for_timeout(80)
        shot()
        if good and k!='drop':
            for u in (.12,.36):T('touchMove',[(X(u),y)]);g.wait_for_timeout(80);shot()
        T('touchEnd',[]);bb=g.locator('[data-a=chal]').bounding_box();ok('buttons on screen',bb['y']+bb['height']<=390,round(bb['y']+bb['height']))
        g.tap('[data-a=chal]');b1=g.evaluate("[M.ch,M.to[0]]");ok('cost is right',b1==[b0[0]-1,b0[1]-(0 if good else 1)],[b0,b1]);g.wait_for_timeout(1900);shot();g.wait_for_timeout(3200);s=g.evaluate("[M.phase,!RV,M.pos,$('modal').classList.contains('hide')]");want={'catch':0,'fumble':0 if good else 1,'drop':1}[k];ok('game goes on',s[0] in('call','pre') and s[1] and s[2]==want and s[3],s)
    ok('no errors',not E,E[:3]);sheet.save('/tmp/r_all.png');print('RESULT','FAIL' if bad else 'PASS')
