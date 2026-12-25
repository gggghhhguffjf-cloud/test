// Limit the queue of stale views on slow GPUs. Poll only in a later RAF,
// never wait on the main thread. The independent fixed-step pump keeps running.
function presentation08(gl){
 let fence=null,armed=false,submitted=0,fast=0
 const supported=!!gl.fenceSync&&!!gl.clientWaitSync&&!!gl.deleteSync
 const discard=()=>{
   if(fence)gl.deleteSync(fence)
   fence=null
 }
 function reset(){
   discard();armed=false;fast=0
 }
 function ready(now){
   if(!fence)return true
   if(gl.isContextLost()){reset();return true}
   const status=gl.clientWaitSync(fence,0,0)
   // A missing signal must never strand input or leave a frozen view.
   if(status===gl.TIMEOUT_EXPIRED&&now-submitted<900)return false
   discard()
   if(status===gl.WAIT_FAILED)armed=false
   return true
 }
 function submit(now,elapsed){
   if(!supported)return
   if(elapsed>48){armed=true;fast=0}
   else if(armed&&elapsed<27){if(++fast>=12)armed=false}
   else fast=0
   if(!armed||gl.isContextLost())return
   discard()
   fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   submitted=now
 }
 return {ready,submit,reset}
}
