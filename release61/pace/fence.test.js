const assert=require('node:assert/strict'),fs=require('node:fs')
const make=Function(fs.readFileSync(__dirname+'/fence.js','utf8')+';return presentation08')()
let created=0,freed=0,lost=false,status=1
const gl={
 TIMEOUT_EXPIRED:1,WAIT_FAILED:2,SYNC_GPU_COMMANDS_COMPLETE:3,
 fenceSync(k,f){assert.equal(k,3);assert.equal(f,0);return ++created},
 isContextLost(){return lost},
 deleteSync(id){assert.equal(id,++freed)},
 clientWaitSync(id,flags,timeout){assert.equal(id,created);assert.equal(flags,0);assert.equal(timeout,0);return status}
}
const q=make(gl)
for(let i=0;i<90;i++){assert(q.ready(i*16));q.submit(i*16,16)}
assert.equal(created,0)
q.submit(1510,75)
assert(!q.ready(1526))
assert(!q.ready(1542))
status=4;assert(q.ready(1558));assert.equal(freed,1)
status=1;q.submit(1558,48);assert(q.ready(2470))
q.submit(2470,912);lost=true;assert(q.ready(2486));lost=false
q.submit(2540,70);status=2;assert(q.ready(2556))
q.submit(2556,16);assert.equal(created,freed)
q.submit(2636,80);status=4
for(let i=1;i<=12;i++){assert(q.ready(2636+i*16));q.submit(2636+i*16,16)}
assert.equal(created,freed)
q.submit(3000,80);q.reset();assert.equal(created,freed)
const fallback=make({});fallback.submit(80,80);assert(fallback.ready(96))
assert(fs.readFileSync('release/game.js','utf8').includes('present08:presentation08(renderer.getContext())'))
console.log('Non-blocking frame pacing, fast path, timeout, reset, GPU recovery and API fallback passed')
