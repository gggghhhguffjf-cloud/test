// Texture landmarks in a frontal 1254px plate. The input is the neutral head rig.
// [rig elevation, image row, rig midline, image midline, horizontal magnification]
const lines07=[
 [42,7,615,606,1],[101,55,620,613,1.05],[207,180,628,611,1.14],
 [300,291,630,618,1.10],[415,423,632,620,1.04],[485,527,644,624,1.09],
 [562,601,645.5,624,1.115],[621,683,641,621,1.12],[700,792,639,618,1.127],
 [740,846,639,619,1.128],[827,918,638,621,1.15],[889,998,637,618,1.14],
 [932,1041,638,617,1.12],[1005,1115,639,610,1.1],[1056,1160,639,605,1.04],[1091,1191,639,604,1]
]
function uv07(x,y){
 let i=1
 while(i<lines07.length-1&&lines07[i][0]<y)i++
 const a=lines07[i-1],b=lines07[i],w=(y-a[0])/(b[0]-a[0])
 const mix=k=>a[k]+w*(b[k]-a[k])
 const raw=x-mix(2)
 const ease=Math.min(1,Math.max(0,(y-550)/166))
 const dx=raw-Math.sign(raw)*Math.max(0,Math.abs(raw)-205)*ease*.28
 // Beyond the mouth the atlas narrows sooner than the head mesh.
 // Ease into stubble on the cheek, keeping the ear and collar out of the jaw.
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 const edge=smooth((Math.abs(dx)-111)/142)*smooth((y-652)/135)
 const taper=edge*(.13+.035*smooth((y-814)/107))
 return [(mix(3)+dx*mix(4)*(1-taper))/1254,(mix(1)-dx*.023-24*edge)/1254]
}
