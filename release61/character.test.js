const assert=require('node:assert/strict'),{inspect}=require('./character.js');
function fixture(data){const json=Buffer.from(JSON.stringify(data));const n=Math.ceil(json.length/4)*4,b=Buffer.alloc(20+n,32);b.writeUInt32LE(0x46546c67,0);b.writeUInt32LE(2,4);b.writeUInt32LE(b.length,8);b.writeUInt32LE(n,12);b.writeUInt32LE(0x4e4f534a,16);json.copy(b,20);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
const doc={asset:{version:'2.0'},skins:[{joints:Array.from({length:15},(_,i)=>i)}],meshes:[{primitives:[{attributes:{POSITION:0,JOINTS_0:1,WEIGHTS_0:2}}]}],accessors:[{count:3}],animations:['idle','walk','run','jump','drive'].map(name=>({name}))};
assert.equal(inspect(fixture(doc)).triangles,1);
assert.throws(()=>inspect(fixture({...doc,skins:[]})),/скелета/);
assert.throws(()=>inspect(fixture({...doc,animations:[]})),/клипы/);
assert.throws(()=>inspect(fixture({...doc,images:[{uri:'https://example.com/image.png'}]})),/встроены/);
assert.throws(()=>inspect(fixture({...doc,accessors:[{count:900000}]})),/бюджет/);
console.log('CHARACTER61: validation rejects unrigged, missing clips, external texture and over-budget assets');
