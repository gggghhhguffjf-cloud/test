// Verify every branch of the in-world screen and that static content doesn't
// cause a texture upload per frame. The Chromium theft test covers the real UI.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
let writes=0,images=0,labels=[],spoken=[],cancel=0
const cg={createLinearGradient(){return {addColorStop(){}}},fillRect(){},
  fillText(s){labels.push(s)},drawImage(){images++}}
const window={speechSynthesis:{
  getVoices(){return [{lang:'ru-RU',localService:false},{lang:'ru-RU',localService:true}]},
  speak(line){spoken.push(line);this.speaking=true},cancel(){++cancel;this.speaking=false}
}}
const g={incident:null,drive:false}
const runtime={
 T:{CanvasTexture:class{set needsUpdate(v){if(v)writes++}},MeshBasicMaterial:class{}},
 document:{createElement(){return {getContext:()=>cg}},hidden:false},
 tex:{face:{image:{width:1280,height:1280}}},tv:{},g,opt:{muted:false,music:45},
 window,toast(){},SpeechSynthesisUtterance:class{constructor(text){this.text=text}}
}
vm.runInNewContext(fs.readFileSync(__dirname+'/newsroom.js','utf8')+'\nthis.station=bulletin61',runtime)
assert.equal(runtime.tv.material,runtime.station.material)
function step(seconds){runtime.station.update(seconds)}
for(let i=0;i<900;i++)step(1/60)
assert.equal(writes,1)
assert.equal(spoken.length,0)
for(const [event,label] of Object.entries({theft:'Угон автомобиля',pedestrian:'ДТП с пешеходом',patrol:'Угон патрульной машины',assault:'Нападение'})){
 const before=writes,count=images
 labels=[]
 g.incident={event,activeRemaining:180}
 step(.05)
 assert.ok(labels.includes(label)&&labels.includes('Отабек, 23 года'))
 assert.equal(images,count+1)
 for(let i=0;i<300;i++)step(1/60)
 assert.equal(writes,before+1)
 g.incident.activeRemaining=0
 labels=[]
 step(.05)
 assert.ok(!labels.includes('РОЗЫСК'))
 assert.equal(writes,before+2)
}
assert.equal(spoken.length,0)
g.incident={event:'theft',activeRemaining:180}
g.drive=true;runtime.opt.muted=true
step(1)
assert.equal(spoken.length,0)
runtime.opt.muted=false
step(1);step(1);step(1)
assert.equal(spoken.length,1)
assert.equal(spoken[0].voice.localService,true)
assert.equal(spoken[0].volume,.45)
g.incident=null;step(1)
assert.equal(cancel,1)
window.speechSynthesis.getVoices=()=>[{lang:'ru-RU',localService:false}]
g.incident={event:'patrol',activeRemaining:175}
step(1)
assert.equal(spoken.length,1)
console.log('Shared city bulletin: 4 causes, expiry, paused audio, local voice only and bounded texture uploads passed')
