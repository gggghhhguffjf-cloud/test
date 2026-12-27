"""Mobile viewport with a real Chromium touch sequence on the on-screen stick."""
import base64
import json,os,functools,threading,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(has_touch=True,is_mobile=True,viewport={'width':390,'height':844})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' and 'shader' in m.text.lower() else None)
 report={'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:65,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
  p.locator('[data-do="new"]').first.tap()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  pad=p.locator('#stick')
  pad.wait_for(state='visible',timeout=30000)
  bounds=pad.bounding_box()
  x,y=bounds['x']+bounds['width']/2,bounds['y']+bounds['height']/2
  where='()=>[__qa.g.x,__qa.g.z]'
  a=report['start']=p.evaluate(where)
  session=p.context.new_cdp_session(p)
  def touch(event,dy=0):
   pts=[] if event=='touchEnd' else [dict(x=x,y=y+dy,id=1)]
   session.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=pts))
  touch('touchStart')
  try:
   touch('touchMove',-41)
   p.wait_for_function('a=>Math.hypot(__qa.g.x-a[0],__qa.g.z-a[1])>.48',arg=a,timeout=60000)
  finally:touch('touchEnd')
  report['end']=p.evaluate(where)
  p.wait_for_function("()=>!document.querySelector('#stick i').style.transform",timeout=20000)
  p.screenshot(path=out/'touch.png',timeout=60000)
  assert not errors,errors
  print(report)
 finally:
  (out/'touch.json').write_text(json.dumps(report,indent=2))
  b.close()
