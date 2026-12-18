// Keep the existing public namespace. The test site must never modify it.
function saveStore61(host,open){
 const legacy='aysu2:',live=host==='tihiy-bereg-aysu.onrender.com'
 const prefix=live?legacy:'aysu61-test:',protectedKeys=new Set()
 function decode(raw,key){
   if(raw===null)return undefined
   try{
     const v=JSON.parse(raw)
     if(v===null&&key==='checkpoint')return null
     if(v&&typeof v==='object'&&!Array.isArray(v))return v
   }catch{}
   return undefined
 }
 function read(key){
   try{
     const db=open(),id=prefix+key
     const current=decode(db.getItem(id),key)
     if(current!==undefined)return current
     const copy=decode(db.getItem(id+':before61'),key)
     if(copy!==undefined)return copy
     if(!live)return decode(db.getItem(legacy+key),key)??null
   }catch{}
   return null
 }
 function write(key,value){
   try{
     const db=open(),id=prefix+key,encoded=JSON.stringify(value)
     if(typeof encoded!=='string')return false
     if(!protectedKeys.has(key)){
       const old=db.getItem(id),backup=id+':before61'
       // Only take a snapshot of an existing slot, once, before replacing it.
       if(old!==null&&old!==encoded&&decode(old,key)!=null&&db.getItem(backup)===null)
         db.setItem(backup,old)
       protectedKeys.add(key)
     }
     db.setItem(id,encoded)
     return true
   }catch{return false}
 }
 return {read,write}
}
