function driveStep(v, input, dt, model, grip, damage) {
    // kg, wheelbase (m), driven axle (-1 rear, 0 AWD, 1 front),
    // static front weight fraction, Cd*A, tyre scale, steering response.
    const data=driveStep.profiles??={
      0:[1530,2.74,1,.59,.68,.98,7.2],1:[1150,2.45,1,.61,.63,.97,8.2],
      2:[2350,3.10,-1,.53,1.22,.91,5.3],3:[2050,2.85,0,.55,.99,.94,6],
      4:[1460,2.68,1,.60,.79,1,7.1],5:[2110,3.15,0,.54,1.15,.91,5.6],
      6:[1275,2.52,0,.55,.72,1.06,8.7],7:[1490,2.79,-1,.54,.87,.91,6.4],
      9:[1430,2.65,-1,.48,.63,1.12,8.4],10:[1880,2.99,0,.53,.64,1.01,6.5],
      12:[1448,2.87,-1,.43,.59,1.18,8.9],13:[1580,2.73,0,.53,.64,1.13,8.2],
      14:[2270,3.03,0,.54,.96,.96,5.9],15:[1610,2.82,-1,.51,.61,1.09,7.6],
      16:[1740,2.72,0,.49,.55,1.08,8.5]
    }
    if(!(dt>0))return v
    const [mass,base,drive,front,area,compound,response]=data[model.k]||data[0]
    const clamp=base_1.clamp
    const before=v.speed,abs=Math.abs(before),wear=clamp(damage*.01,0,1)
    const mu=clamp(grip,.16,1.25)*compound*(1-.17*wear),limit=mu*9.81
    const steerLimit=.59*(model.turn||2.1)/2.1/(1+abs*.046)
    const target=clamp(input.x,-1,1)*steerLimit
    v.steer+=(target-v.steer)*-Math.expm1(-dt*(response+(target===0?1.2:0)))
    const pedal=clamp(input.y,-1,1),reverse=pedal*before<-.12
    const braking=input.brake||reverse
    const power=braking?0:pedal
    v.pedal=(v.pedal||0)+(power-(v.pedal||0))*-Math.expm1(-dt*(braking?45:14))
    const top=model.top*(1-.58*wear)
    const ratio=abs/Math.max(1,top)
    // Simulated automatic gearbox. Hysteresis prevents rapid cycling around a shift.
    let gear=v.gear||1
    const gears=driveStep.gears??=[0,.27,.44,.63,.81,.94,1.1]
    if(gear<6&&ratio>gears[gear])gear++
    else if(gear>1&&ratio<gears[gear-1]-.07)gear--
    v.shift=Math.max(0,(v.shift||0)-dt)
    if(gear!==v.gear&&v.gear&&gear>v.gear)v.shift=.105
    v.gear=gear
    const demand=Math.abs(v.pedal)*model.acc*(1-.6*wear)*(1460/mass)**.32*
        Math.max(.17,1-.84*ratio*ratio)*(v.shift>0?.56:1)
    const load=clamp(front-(v.accel||0)*.49/(base*9.81),.28,.74)
    const traction=drive===0?1:drive>0?load:1-load
    const rolling=.155+.007*abs+.6125*area*abs*abs/mass
    const force=braking?-Math.sign(before)*limit*(input.brake?.975:.809):
        Math.sign(v.pedal)*Math.min(limit*Math.min(traction,1-.18*Math.abs(input.x)),demand)
    // Longitudinal force and cornering share the contact patches. Leave some
    // steering authority under ABS, even on wet roads.
    const possible=Math.sqrt(Math.max(0,limit*limit-force*force))
    const next=before+dt*force
    const mag=Math.max(0,Math.abs(next)-dt*rolling)
    v.speed=braking&&before*next<=0?0:clamp(Math.sign(next)*mag,-8,top)
    const desired=v.speed*Math.tan(v.steer)/base
    const cap=possible/Math.max(1,Math.abs(v.speed))
    const yaw=clamp(desired,-cap,cap)
    const old=v.yawRate||0
    v.yawRate=clamp(old+(yaw-old)*-Math.expm1(-dt*(18+response)*mu),-cap,cap)
    if(Math.abs(v.speed)<.04)v.yawRate=0
    const slide=-(desired-yaw)*v.speed*(drive<0?.39:.29)
    v.lateral+=(clamp(slide,-6,6)-v.lateral)*-Math.expm1(-dt*mu*(braking?3.4:6.5))
    if(Math.abs(v.speed)<.35)v.lateral*=Math.exp(-dt*15)
    v.accel=(v.speed-before)/dt
    return v
}
