"""Install test for the games site. usage: check.py SITE_DIR game  Emulates an iPhone 15 cutout, checks the manifest, icons, offline start, updates and that controls stay clear."""
import sys,http.server,threading,json,shutil,tempfile,pathlib
from playwright.sync_api import sync_playwright
k=sys.argv[2];T=pathlib.Path(tempfile.mkdtemp());shutil.copytree(pathlib.Path(sys.argv[1])/k,T/k);bad=0
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a):super().__init__(*a,directory=str(T))
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://localhost:{srv.server_port}/{k}/'
def ok(n,c,x=''):
    global bad;print('ok  ' if c else 'FAIL',k,n,'' if c else x);bad|=not c
CLEAR="""([l,t,r,b])=>{const w=innerWidth,h=innerHeight,o=[];document.querySelectorAll('button,canvas#game,#joybase,#mmap').forEach(e=>{const q=e.getBoundingClientRect(),c=getComputedStyle(e);if(!q.width||c.visibility==='hidden')return;let z=e.parentElement;while(z&&!(/auto|scroll/.test(getComputedStyle(z).overflowY)&&z.scrollHeight>z.clientHeight+1))z=z.parentElement;if(z)return;if(q.left<l-1||q.top<t-1||q.right>w-r+1||q.bottom>h-b+1)o.push((e.id||e.textContent).slice(0,20)+[q.left,q.top,q.right,q.bottom].map(Math.round));});return o;}"""
OVER="""()=>{const e=[...document.querySelectorAll('#joybase,.fpbtn,.actbtn,#status,#apanel,#mmap,#weatherind')].filter(x=>x.getBoundingClientRect().width&&!x.closest('.minimized .x'));const o=[];e.forEach((a,i)=>e.slice(i+1).forEach(b=>{if(a.contains(b)||b.contains(a))return;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();if(p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1)o.push((a.id||a.textContent)+'/'+(b.id||b.textContent));}));return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name,w,h,ins in (('sideways',852,393,(59,0,59,21)),('upright',393,852,(0,59,0,34))):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
        cd=c.new_cdp_session(g);cd.send('Emulation.setSafeAreaInsetsOverride',{'insets':dict(zip(('left','top','right','bottom'),ins))})
        g.goto(U);g.evaluate("navigator.serviceWorker.ready.then(()=>1)");g.wait_for_timeout(500)
        def look(n):
            g.wait_for_timeout(300);g.screenshot(path=f'/tmp/w/c_{k}_{name}_{n}.png');o=g.evaluate(CLEAR,list(ins));ok(f'{name} {n} clear of cutout',not o,o)
        look('start')
        if k=='cluck-storm':
            g.touchscreen.tap(*g.evaluate("(()=>{const L=titleLayout(),r=cv.getBoundingClientRect(),q=Object.values(L)[0];return [r.left+(q.x+q.w/2)*scale,r.top+(q.y+q.h/2)*scale]})()"));g.wait_for_timeout(500);look('play')
        if k=='p51-dogfight':
            ok(f'{name} start button in view',g.evaluate("(()=>{const q=document.getElementById('btn-start').getBoundingClientRect();return q.bottom<=innerHeight&&q.top>=0})()"))
            g.locator('#btn-start').tap();look('play')
            for s in ('shop','gameover'):
                g.evaluate("s=>{for(const e of ['screen-title','screen-shop','screen-gameover','game'])document.getElementById(e).classList.add('hidden');document.getElementById('screen-'+s).classList.remove('hidden')}",s)
                if s=='shop':g.evaluate("typeof renderShop==='function'&&renderShop()")
                look(s);i='#btn-continue' if s=='shop' else '#btn-retry';g.locator(i).scroll_into_view_if_needed();ok(f'{name} {s} button reachable',g.evaluate("i=>{const q=document.querySelector(i).getBoundingClientRect();return q.top>=0&&q.bottom<=innerHeight}",i))
        if k=='naval-commander':
            o=g.evaluate(OVER);ok(f'{name} nothing overlaps',not o,o)
            m="document.getElementById('apanel').classList.contains('minimized')"
            ok(f'{name} aim starts folded',g.evaluate(m));g.locator('.actbtn').nth(1).tap();g.wait_for_timeout(400);ok(f'{name} one tap opens aim',not g.evaluate(m));look('aim');g.locator('.actbtn').nth(1).tap();g.wait_for_timeout(400);ok(f'{name} one tap folds aim',g.evaluate(m))
            g.locator('.actbtn').nth(0).tap();g.wait_for_timeout(300);look('port');o=g.evaluate("(()=>{const m=document.getElementById('menu'),q=m.getBoundingClientRect(),o=[];for(let x=q.left+12;x<q.right-12;x+=30)for(let y=q.top+12;y<q.bottom-12;y+=30){const e=document.elementFromPoint(x,y);if(!m.contains(e))o.push([x|0,y|0,e.id||e.className]);}return o})()");ok(f'{name} nothing covers the port menu',not o,o[:3]);g.evaluate("closeMenu()")
            g.evaluate("openTreasure({type:'treasure',gold:10})");look('treasure');ok(f'{name} dig button in view',g.evaluate("(()=>{const q=document.getElementById('tdigbtn').getBoundingClientRect(),b=document.getElementById('tgbox').getBoundingClientRect();return q.bottom<=b.bottom&&b.bottom<=innerHeight})()"));q=g.locator('#tgcvs').bounding_box();g.touchscreen.tap(q['x']+18,q['y']+18);g.wait_for_timeout(100);ok(f'{name} tap picks a square',g.evaluate("TG_CX===0&&TG_CY===0"));g.evaluate("tCancel();openSavePanel()");look('save');g.evaluate("closeSavePanel();openMapOverlay()");look('map');o=g.evaluate("document.elementFromPoint(innerWidth/2,innerHeight-60).closest('#mapoverlay')!==null");ok(f'{name} map on top',o)
        if k.startswith('drift'):
            g.keyboard.press('Enter');g.wait_for_timeout(1500);look('drive');ok(f'{name} view fits inside the cutout',g.evaluate("([l,t,r,b])=>{const q=canvas.getBoundingClientRect();return Math.abs(q.left-l)<1&&Math.abs(q.top-t)<1&&Math.abs(q.right-innerWidth+r)<1&&Math.abs(q.bottom-innerHeight+b)<1&&vw===canvas.clientWidth}",list(ins)))
        if name=='sideways':
            m=cd.send('Page.getAppManifest');ok('manifest',not m['errors'],m['errors']);e=[x for x in cd.send('Page.getInstallabilityErrors')['installabilityErrors'] if x['errorId']!='in-incognito'];ok('installable',not e,e)
            c.set_offline(True);t=g.title();g.reload();ok('opens offline',g.title()==t);c.set_offline(False)
            f=T/k/'index.html';x=f.read_text();f.write_text(x.replace('<title>','<title>Next ',1));g.reload();ok('update shows on next open',g.title().startswith('Next'),g.title());f.write_text(x)
        ok(f'{name} no errors',not E,E);c.close()
    # desktop still works
    g=b.new_page(viewport={'width':1280,'height':800});E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto(U);g.wait_for_timeout(600);g.screenshot(path=f'/tmp/w/c_{k}_desk.png');ok('desktop no errors',not E,E)
print(k,'RESULT','FAIL' if bad else 'PASS')
