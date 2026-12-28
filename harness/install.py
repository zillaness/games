# Home screen install: manifest, icons, offline play, updates, and room for the camera cutout (iPhone 15 size), upright and sideways.
import http.server, json, pathlib, shutil, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).parent.parent;D=pathlib.Path(tempfile.mkdtemp())/'superb-owl';shutil.copytree(ROOT/'site',D);shutil.copy('/tmp/superb_owl_test.html',D/'index.html')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a):super().__init__(*a,directory=str(D.parent))
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://localhost:{srv.server_port}/superb-owl/';bad=0
def ok(n,c,x=''):
    global bad;print('ok  ' if c else 'FAIL',n,x);bad|=not c
CLEAR="""([l,t,r,b])=>{const w=innerWidth,h=innerHeight,o=[];document.querySelectorAll('#app button,#hud>div,#cards button,#gest>div').forEach(e=>{const q=e.getBoundingClientRect();let z=e.parentElement;while(z&&z.id!=='app'&&!(z.scrollHeight>z.clientHeight+1&&/auto/.test(getComputedStyle(z).overflowY)||z.scrollWidth>z.clientWidth+1&&/auto/.test(getComputedStyle(z).overflowX)))z=z.parentElement;if(!q.width||z&&z.id!=='app')return;if(q.left<l-1||q.top<t-1||q.right>w-r+1||q.bottom>h-b+1)o.push((e.id||e.textContent).slice(0,20)+' '+[q.left,q.top,q.right,q.bottom].map(Math.round));});return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,w,h,ins in (('sideways',852,393,(59,0,59,21)),('upright',393,852,(0,59,0,34))):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:E.append(m.text) if m.type=='error' else None)
        cd=c.new_cdp_session(g);l,t,r,bt=ins;cd.send('Emulation.setSafeAreaInsetsOverride',{'insets':{'left':l,'top':t,'right':r,'bottom':bt}})
        g.goto(U);g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.wait_for_timeout(300)
        def look(n):
            g.wait_for_timeout(250);g.screenshot(path=f'/tmp/i_{name}_{n}.png');o=g.evaluate(CLEAR,list(ins));ok(f'{name} {n} clear of cutout',not o,o)
        look('title');g.evaluate("A.mode('dynasty')");ok(f'{name} load a save from the menu',g.locator('[data-a=restore],button:has-text("Load a save code")').count()>0);look('setup');g.evaluate("unmodal()")
        g.evaluate("setup0=Object.assign({diff:1,snd:0,push:0,auto:1,hand:'R'},DEF.dynasty,{flags:0});newLeague(12,'dynasty');gm('home')");look('home')
        code=g.evaluate("pack(JSON.stringify(G))")
        g.evaluate("kick0(13,1,()=>{});A.recv('1');M.los=40;firstTen();UI.op=0;route()");look('call')
        g.evaluate("lineUp(PLAYS.find(p=>p.n==='Stretch'),DPLAYS[1])");look('pre');g.locator('#pre .hot').tap();g.wait_for_timeout(500);look('run')
        if name=='sideways':
            m=cd.send('Page.getAppManifest');ok('manifest',not m['errors'] and json.loads(m['data'])['display']=='standalone',m['errors'])
            e=cd.send('Page.getInstallabilityErrors')['installabilityErrors'];ok('installable',not [x for x in e if x['errorId']!='in-incognito'],e)
            c.set_offline(True);srv_up=g.reload();ok('opens offline',g.evaluate("typeof title==='function'&&!!document.querySelector('#tmenu')"));c.set_offline(False)
            f=D/'index.html';f.write_text(f.read_text().replace('<title>Superb Owl','<title>Next'));g.reload();ok('next version shows on the next open',g.title()=='Next',g.title())
            g.evaluate("localStorage.clear()");g.reload();g.evaluate("A.mode('dynasty');A.restore()");g.fill('#code',code);g.evaluate("A.chkcode()");g.wait_for_timeout(300);g.evaluate("A.usecode()");ok('save code loads in an empty copy',g.evaluate("!!G&&G.mode==='dynasty'&&hasSave('dynasty')"))
        ok(f'{name} no errors',not E,E);c.close()
print('RESULT','FAIL' if bad else 'PASS')
