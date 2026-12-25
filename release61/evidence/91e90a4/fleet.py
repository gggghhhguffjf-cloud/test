"""Read the actual factory, generate a contact sheet for visual model review."""
from pathlib import Path
import base64,os,json,threading,http.server,functools
from playwright.sync_api import sync_playwright
root=Path("release").resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root))) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 p.goto('http://127.0.0.1:'+str(server.server_port)+'/build-revision.txt')
 data=p.evaluate("""async ([fleet,code])=>{
 const T=await import('/assets/vendor/three/build/three.module.js')
 const util=await (await fetch('/assets/vendor/three/examples/jsm/utils/BufferGeometryUtils.js')).text()
 const {mergeGeometries}=await import(URL.createObjectURL(new Blob([util.replaceAll("'three'","'"+location.origin+"/assets/vendor/three/build/three.module.js'")],{type:"text/javascript"})))
 const make=Function("T","mergeGeometries","coachwork",code+"; return coach61")(T,mergeGeometries,fleet)
 const scene=new T.Scene()
 const cam=new T.PerspectiveCamera(26,1.78,.1,100)
 const r=new T.WebGLRenderer({antialias:true})
 r.setSize(720,404)
 r.shadowMap.enabled=true
 const sun=new T.DirectionalLight(0xfff3dc,3.4);sun.position.set(3,6,3)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.016
 const rim=new T.DirectionalLight(0x9ccfff,1.7);rim.position.set(-1,2,-4)
 scene.add(sun,rim,new T.HemisphereLight(0xf7fbff,0x8b8987,2.5))
 const ground=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshLambertMaterial({color:0x717c89}))
 ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground)
 const canvas=document.createElement("canvas");canvas.width=1920;canvas.height=1200
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#15202c';ctx.fillRect(0,0,1920,1200)
 ctx.fillStyle='#fff';ctx.font='bold 22px Arial'
 const colors=[0xefaf19,0x93bed6,0xebede6,0x454e5e,0x2f516e,0xf2f1e5,0xd9dad2,0x344249,0xfaf9ef,0xbe3423,0x949ca4,0xab2111,0x367570,0x262736,0xb6afa7,0x497ab8]
 let i=0
 for(const [key,[id,name,length,height]] of Object.entries(fleet)){
   const obj=make(colors[i],null,key,true)
   scene.add(obj)
   const scale=Math.max(.97,length/4.45,height/1.8)
   cam.position.set(5.2*scale,2.47*scale,4.89*scale)
   cam.lookAt(0,height*.49,0)
   r.render(scene,cam)
   const x=i%4*480,y=(i>>2)*300
   ctx.drawImage(r.domElement,x+2,y+2,476,257)
   ctx.fillText(name.slice(10)+(id===0?' · Такси':id===8?' · YPX':''),x+14,y+286)
   scene.remove(obj);i++
 }
 return canvas.toDataURL('image/webp',.94).split(',')[1]
}""",[json.loads(Path('release61/uz/fleet.json').read_text()),Path('release61/cars.js').read_text()])
 (out/'fleet.webp').write_bytes(base64.b64decode(data))
 b.close()
