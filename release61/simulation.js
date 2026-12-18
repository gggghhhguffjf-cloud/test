    // The simulation owns all authoritative positions. Rendering samples two poses.
    const clock61=__aysuFixed61.create()
    const previous61={x:0,z:0,yaw:0,drive:false}
    let presented61=0, pumped61=0, pumpCost61=0, lastActive61=null
    const playing61=()=>base_2.state.mode==='play'&&!document.hidden&&!base_2.state.panel
    function resetClock61(){
        clock61.reset()
        lastActive61=null
        presented61=clock61.stats().steps
        pumped61=0
        pumpCost61=0
    }
    function simulate61(h,i){
        const g=base_2.g
        previous61.x=g.x;previous61.z=g.z;previous61.drive=g.drive
        previous61.yaw=g.drive?g.car.yaw:g.angle
        t+=h
        effects.advance(h)
        crashPhysics.step(h)
        base_2.state.playerSpeed=speed
        if(i%2===0){
            people(2*h,t)
            cars.progress(2*h)
            drivers.update(2*h,t)
            world61.advance(2*h,t,(0,climate_1.climate)(g.day,g.time,base_2.opt.rain))
            transit61.advance(2*h)
        }
        if(transit61.riding()){walk=0;speed=0}
        else if(!g.cruise&&!base_2.state.scope&&!base_2.state.swapping)move(h)
        else walk=0
        police.road(h,previous61,speed)
        if(i%2===0){
            rescue.step(2*h,t)
            police.update(2*h,speed)
            ;(0,community_1.mission)(2*h)
        }
        return playing61()
    }
    function pump61(){
        const start=performance.now()
        if(!playing61()){if(lastActive61!==null)resetClock61();return}
        const g=base_2.g
        if(g.incident)__aysuFixed61.remaining(g.incident,lastActive61===null?0:(start-lastActive61)/1000)
        if(g.northWalk)__aysuGrid61.trailTick(g,lastActive61===null?0:(start-lastActive61)/1000)
        lastActive61=start
        // Load the current and adjacent cells before checking contacts.
        world61.stream()
        region.update(g.x,g.z,.7)
        const count=clock61.run(start,true,simulate61)
        pumped61+=count
        pumpCost61+=performance.now()-start
    }
    function pose61(){
        const g=base_2.g,from=previous61,angle=g.drive?g.car.yaw:g.angle
        const f=from.drive!==g.drive||Math.hypot(from.x-g.x,from.z-g.z)>2?1:clock61.alpha()
        return {x:from.x+(g.x-from.x)*f,z:from.z+(g.z-from.z)*f,yaw:__aysuFixed61.mixAngle(from.yaw,angle,f)}
    }
