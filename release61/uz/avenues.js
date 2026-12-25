    // Four 2.8 m lanes, 20 cm margins at the kerbs. The crosswalks
    // are owned by buildSignals, not a second set of painted meshes.
    for (let x=-96;x<=96;x+=48)for(let z=18;z<=144;z+=42){
        function paint(length,alongX){
            const line=(u,v,w,d,color=mark)=>put(plane,base,
                x+(alongX?u:v),-.004,z+(alongX?v:u),
                alongX?w:d,alongX?d:w,1,color,0,-Math.PI/2,false)
            for(const sign of [-1,1]){
                line(length/2,sign*.124,length-12,.095,0xe6bd6a)
                line(length/2,sign*5.56,length-12,.115)
                for(let u=10.8;u<length-9;u+=5.5)line(u,sign*2.8,2.67,.116)
            }
        }
        if(x<96)paint(48,true)
        if(z<144)paint(42,false)
    }
    // Leave a flush apron at the lakeside for the parallel parking bays.
    for(let x=-105;x<=105;x+=4)box(x,.001,12.235,3.985,.047,.112,0xb9b1a2)
