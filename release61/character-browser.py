"""Actual GLTFLoader and skin/animation replacement in the existing game.
This private geometry fixture tests integration only, not likeness or quality.
"""
import functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450})
 errors=[];p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,res:60,shadows:0,water:0,effects:0,aa:false})')
  p.locator('[data-do=new]').click(timeout=15000)
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
  e=p.locator('#startupError');assert not e.count(),e.inner_text() if e.count() else ''
  assert p.evaluate('__aysuCharacter61Active.status().active') is False
  data=list(Path('fixture61.glb').read_bytes())
  result=p.evaluate('async b=>await __aysuCharacter61Active.load(new Uint8Array(b).buffer)',data)
  assert result['triangles']==1 and p.evaluate('__aysuCharacter61Active.status().active')
  p.keyboard.down('KeyW');p.wait_for_timeout(2000);p.keyboard.up('KeyW')
  p.evaluate('__aysuCharacter61Active.restore()')
  assert p.evaluate('__aysuCharacter61Active.status().active') is False
  assert not errors,errors
  print('GLB61 LIVE IMPORT:',json.dumps({'clips':result['clips'],'restore':True,'errors':errors}),flush=True)
 finally:b.close();server.shutdown()
