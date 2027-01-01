# χρήση: shot.py <φάκελος> <js αρχείο με λίστα λήψεων> <πρόθεμα> [mobile]
import sys,threading,functools,http.server,json
from playwright.sync_api import sync_playwright
D,shots,pre=sys.argv[1],json.loads(open(sys.argv[2]).read(),strict=False),sys.argv[3]; mob=len(sys.argv)>4
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D)); port=srv.server_port; threading.Thread(target=srv.serve_forever,daemon=True).start()
def cdn(r): r.fulfill(path='/home/claude/work/t/node_modules/three/'+r.request.url.split('three@0.147.0/')[1],content_type='text/javascript')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':844} if mob else {'width':1280,'height':800},has_touch=mob,is_mobile=mob); c.add_init_script("try{if(!localStorage.haropalema_lang)localStorage.haropalema_lang='%s'}catch(e){}"%__import__('os').environ.get('LG','el')); g=c.new_page(); g.set_default_timeout(300000)
    errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(' @'+(e.stack or '').split('\n')[1].strip()[-60:] if e.stack and len(e.stack.split('\n'))>1 else ''))); g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    g.route('**/cdn.jsdelivr.net/**',cdn); g.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    g.goto(f'http://127.0.0.1:{port}/index.html'); g.wait_for_timeout(3000); [print('LOAD',e[:900]) for e in errs if 'ERR_FAILED' not in e][:3]
    g.evaluate("()=>{window.__stop=1;start(null);window.go=(x,z,n=40)=>{P.x=x;P.z=z;for(let i=0;i<n;i++)tick(.04,false);tick(.04)}}")
    for s in shots:
        try: r=g.evaluate(s['js'])
        except Exception as e: print('FAIL',s['n'],str(e)[:300],errs[:4]); break
        print(s['n'],json.dumps(r,ensure_ascii=False) if r is not None else '')
        if not s.get('noshot'): g.screenshot(path=f"{pre}_{s['n']}.png")
    print('MISS',json.dumps(g.evaluate('()=>[...GLOSSA.miss]'),ensure_ascii=False)) if __import__('os').environ.get('LG') else 0
    print('errors',[e for e in errs if 'ERR_FAILED' not in e][:8]); b.close()
