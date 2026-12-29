"""Check revision and file digests from the built bundle or the public staging server."""
import concurrent.futures, hashlib, json, os, sys, time, urllib.request
from pathlib import Path

site='https://tihiy-bereg-aysu.onrender.com/' if '--public' in sys.argv else 'https://tihiy-bereg-performance-test.onrender.com/'
remote='--live' in sys.argv
revision=os.environ.get('EXPECTED_REVISION') or os.environ.get('GITHUB_SHA')
if not revision:
    raise ValueError('Provide EXPECTED_REVISION')
# A Render edge can recompress JPEGs after its first response.
# Keep local verification byte-exact. Only allow CDN recompression for
# our two photographic maps, with both source and decoded image checks.
polished={}
def read(name):
    if not remote:
        return (Path('release')/name).read_bytes()
    with urllib.request.urlopen(site+name+'?verify='+revision,timeout=100) as res:
        assert res.status==200 and res.geturl().startswith(site)
        data=res.read()
        if name in ('assets/rock_face_03.jpg','assets/rock_face_03-n.jpg') and res.headers.get('cf-polished','').startswith('ok,'):
            source=(Path(__file__).parent/'landscape'/Path(name).name).read_bytes()
            assert res.headers.get_content_type()=='image/jpeg' and data.endswith(b'\xff\xd9'),name
            assert 'orig_size='+str(len(source)) in res.headers['cf-polished'],name
            assert hashlib.sha256(source).hexdigest()==manifest[name],name
            polished[name]=(source,data)
        return data
assert read('build-revision.txt').decode().strip()==revision,'Wrong revision'
manifest=json.loads(read('checksums.json'))
assert {'game.js','index.html','assets/grid61.js','assets/world61.js','assets/character61.js','assets/perf-diagnostics.js','assets/rock_face_03.jpg','assets/rock_face_03-n.jpg','assets/harbour.bin','assets/concept.bin','assets/craft.bin','assets/harbour.js','assets/lights05.js','licenses.txt'}<=manifest.keys()
def verify(name):
    assert not name.startswith('/') and '..' not in name
    data=read(name)
    if name not in polished:
        assert hashlib.sha256(data).hexdigest()==manifest[name],name
names=sorted(manifest) if not remote else [x for x in manifest if x.endswith(('.html','.js','.css')) and '/vendor/' not in x or x in {'licenses.txt','assets/rock_face_03.jpg','assets/rock_face_03-n.jpg','assets/harbour.bin','assets/concept.bin','assets/craft.bin'}]
with concurrent.futures.ThreadPoolExecutor(4) as ex:
    list(ex.map(verify,names))
print('Verified',revision,len(names)-len(polished),'byte-exact files',site if remote else 'local')
if remote:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        p=b.new_page(viewport={'width':980,'height':560},accept_downloads=True)
        for name,images in sorted(polished.items()):
            import base64
            rms=p.evaluate("""async urls=>{
              const canvas=document.createElement('canvas')
              canvas.width=canvas.height=1024
              const ctx=canvas.getContext('2d',{willReadFrequently:true})
              const buffers=[]
              for(const url of urls){
                const img=new Image()
                img.src=url
                await img.decode()
                if(img.naturalWidth!==1024||img.naturalHeight!==1024) throw Error('Texture dimensions')
                ctx.drawImage(img,0,0)
                buffers.push(ctx.getImageData(0,0,1024,1024).data)
              }
              const [a,b]=buffers
              let error=0
              for(let i=0;i<a.length;i++)error+=(a[i]-b[i])**2
              return Math.sqrt(error/(3*1024*1024))
            }""",['data:image/jpeg;base64,'+base64.b64encode(data).decode() for data in images])
            assert rms<9,(name,rms)
            print('Verified decoded 1024px CDN texture',name,'RGB RMS',round(rms,3))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        assert p.goto(site,timeout=120000).ok
        assert p.evaluate('window.__aysuRevision')==revision
        if os.getenv('SOFTWARE_SMOKE')=='1':
            p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do=new]').click()
        p.wait_for_function("()=>!document.querySelector('#hud').hidden",timeout=300000)
        assert p.evaluate("()=>Object.keys(Harbour61.placed).length===15 && __qa.state.traffic.length>0 && __qa.state.traffic.every(v=>v.model.name.startsWith('Chevrolet '))")
        assert p.evaluate("()=>Object.keys(Harbour61.inventory).length===26 && Object.values(Harbour61.inventory).every(n=>n>0) && !!globalThis.Street06")
        print('26 craft models present. Instances',p.evaluate('()=>Object.values(Harbour61.inventory).reduce((a,b)=>a+b,0)'))
        assert p.evaluate("()=>Lights05.progress(__qa.g).total===25 && Lights05.halls.every(v=>__aysuPlaces60Active.roomAt(v.x,v.z)===v.id)")
        print('Loaded the 25 objectives and both walk-in halls')
        print('Loaded Chevrolet traffic and all 15 waterfront models')
        out=Path(os.getenv('LIVE_RESULTS','live61'));out.mkdir(exist_ok=True)
        p.keyboard.down('w');p.wait_for_timeout(3500);p.keyboard.up('w')
        p.screenshot(path=str(out/'game.png'),timeout=120000)
        p.keyboard.press('F3')
        p.wait_for_function('()=>__aysuPerf.report().frames.length>4',timeout=120000)
        with p.expect_download() as export:p.get_by_text('Экспорт JSON',exact=True).click()
        export.value.save_as(out/'f3.json')
        assert json.loads((out/'f3.json').read_text())['revision']==revision and not errors,errors
        b.close()
        print('Live game and diagnostics passed')
