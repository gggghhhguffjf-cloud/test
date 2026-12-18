const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const store=vm.runInNewContext(fs.readFileSync(__dirname+'/storage.js','utf8')+'\nsaveStore61')
const host='tihiy-bereg-aysu.onrender.com'
const db=new Map(),open=()=>({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)})
const live=store(host,open),test=store('localhost',open)
for(const key of ['save','checkpoint','settings']){
 const id='aysu2:'+key,old={time:700,day:6,money:1234,bag:{keys:1},foo:'legacy'}
 db.set(id,JSON.stringify(old))
 assert.equal(test.read(key).money,1234)
 assert(test.write(key,{money:777}));assert.equal(test.read(key).money,777)
 assert.equal(live.read(key).money,1234)
 assert(live.write(key,{money:222}));assert(live.write(key,{money:333}))
 assert.equal(live.read(key).money,333);assert.equal(db.get(id+':before61'),JSON.stringify(old))
 db.set(id,'{"day":4,');assert.equal(store(host,open).read(key).foo,'legacy')
 assert(store(host,open).write(key,{money:444}));assert.equal(live.read(key).money,444)
 assert.equal(db.get(id+':before61'),JSON.stringify(old))
}
assert(live.write('checkpoint',null));assert.equal(live.read('checkpoint'),null)
const denied=store(host,()=>{throw Error('blocked')})
assert.equal(denied.read('save'),null);assert.equal(denied.write('save',{}),false)
const quota=store(host,()=>({getItem:open().getItem,setItem(){throw Error('quota')}}))
assert(!quota.write('save',{money:0}));assert.equal(live.read('save').money,444)
console.log('Legacy slots, staging isolation, invalid JSON, checkpoint clear and denied storage passed')
