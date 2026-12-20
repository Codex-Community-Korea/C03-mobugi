import {smalltalk} from './smalltalk.js'
import {T,cam,group} from './world.js'
import {buildTogether,firstPersonStrike} from './building.js'
import {snowman,toddler} from './snowman.js'
import {snowPortrait} from './portrait.js'

const {smoothstep,lerp,clamp}=T.MathUtils
const $=id=>document.getElementById(id)
const center=11.8
// Conversation clusters on both sides of the snowman, including the market guests.
const places=[
  [-2.36,-.82],[2.35,-.77],[-1.26,-1.13],[1.23,-1.07],[-3.63,-.22],
  [-3.36,-1.47],[3.32,-1.42],[.53,-2.78],[2.86,.49],[-2.38,1.95],
  [-2.9,.63],[-2.07,-2.03],[2.02,-2.02],[3.8,-.20],[-.65,-2.68],
  [2.41,1.83],[-.08,-3.77],
  [-4.31,-2.5],[-3.33,-2.86],[3.33,-2.86],[4.31,-2.5],
  [-1.95,-5.06],[-.82,-5.2],[-1.51,-5.98],
  [-4.18,1.45],[-3.50,2.27],[1.18,-5.05],[2.23,-4.78],
  [4.13,2.39],[3.38,2.98],[-2.27,3.42],[-1.21,3.76],[1.27,3.87],[2.26,3.64]
]
// Keep both sides of the nearest conversations in a narrow portrait view.
const portraitPlaces={0:[-1.52,-2.62],2:[-.94,-1.60],11:[-2.05,-1.34],
  3:[1.52,-2.62],1:[.94,-1.60],12:[2.05,-1.34]}
const formation=[-.81,1.14,-1.14,.81,-2.43,-2.06,2.06,.23,1.62,-1.60,-1.62,-.68,.68,2.43,0,1.60,-.23]
const front=new Set([0,3,4,8,10,13,14])
const hits=[.12,.36,.61,.91],stomps=[.24,.55,.86]
const beatTime=1,fallTime=.36,stompTime=1
const turnTime=.25,holdTime=2,chargeTime=1.22,reach=1.8
const angleDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const rotation=new T.Quaternion(),target=new T.Quaternion()

export function opening({crowd,move,keys,stick,sound,rustle,getAudio,finish,blow,encore,defeat,album,onTransform}){
  const set=group()
  set.position.z=center
  const snow=encore||defeat?null:snowman(set),child=toddler(set),eye=new T.Vector3()
  const building=snow&&buildTogether(set,child,snow,rustle)
  const light=new T.PointLight(0xffdeab,14,6)
  light.position.set(-1.4,3.45,2.07);set.add(light)
  const fill=new T.PointLight(0xa9dfff,9,6)
  fill.position.set(2.2,2.87,1.84);set.add(fill)
  const bystanders=crowd.map((n,i)=>{
    n.root.userData.bystander=true
    const [x,z]=(cam.aspect<.8&&portraitPlaces[i])||places[i]
    const home=n.p.clone(),angle=n.angle
    if(encore||defeat){
      n.down=n.mad=n.provoked=n.counter=0
      n.act=n.reaction=null
      n.body.rotation.set(0,0,0)
      n.body.position.set(0,0,0)
      n.animate?.(.3,0,false)
    }
    // Leave an open sightline behind the child when the player returns.
    if(encore&&Math.abs(x)<.8)n.p.set(i===16?-2.48:Math.sign(x)*1.35,0,z+center-.68)
    else n.p.set(x,0,z+center)
    const close=front.has(i)
    const a=formation[i],r=close?.745:1.54
    const offset=a==null?new T.Vector3():new T.Vector3(Math.sin(a)*r,0,-Math.cos(a)*r)
    return {n,home,angle,close,offset}
  })
  const strike=encore||defeat?null:firstPersonStrike()
  eye.set(0,1.20,center+(cam.aspect<.8?1.72:1.56))
  cam.position.copy(eye);cam.rotation.set(encore?-.34:-.11,0,0)
  function lens(fov){
    if(cam.fov===fov)return
    cam.fov=fov;cam.updateProjectionMatrix()
  }
  const wide=()=>cam.aspect<.8?87:73
  const closeLens=()=>encore?(cam.aspect<.8?72:60):(cam.aspect<.8?96:82)
  lens(closeLens())
  const overlay=$('prologue'),black=$('blackout'),impact=$('impact')
  let portrait
  overlay.classList.toggle('encore',!!encore)
  $('smash').hidden=false
  $('snowVerb').textContent=encore?'눈사람 되기':'눈사람 부수기'
  if(encore){
    child.root.position.set(0,0,0)
    child.root.rotation.y=0
    child.pose(0,false,false)
    child.head.lookAt(eye)
    $('date').textContent='12월 25일'
    $('openingTitle').textContent='크리스마스'
    impact.style.background='#fffaf0'
  }
  const chat=smalltalk(crowd,overlay,getAudio)
  overlay.hidden=false
  let phase='',elapsed=0,clock=0,step=0,beat=0,nextNote=0,hit=0,kick=0
  let fromYaw,fromPitch,yaw,range,childYaw,headOff=false,crushed=false
  const distanceToSnow=()=>Math.hypot(eye.x,eye.z-center)
  function begin(name){
    phase=overlay.dataset.phase=name
    elapsed=0
  }
  if(defeat){
    set.visible=false
    chat.stop()
    yaw=0
    turnAround()
    facePlayer(0,turnTime)
    cam.rotation.set(-.145,0,0)
    begin('stare')
  }else begin('explore')
  function smash(){
    if(phase!=='explore'||distanceToSnow()>reach)return
    album?.smash()
    building?.hide()
    $('smash').blur()
    fromYaw=cam.rotation.y;fromPitch=cam.rotation.x
    yaw=Math.atan2(eye.x,eye.z-center)
    range=distanceToSnow()
    if(encore){
      onTransform()
      chat.stop()
      turnAround()
      begin('turn')
      impact.style.opacity=1
      return
    }
    begin('punch')
    sound(345,.25,.06,63)
  }
  function punch(dt){
    const t=elapsed,face=smoothstep(t,0,.29)
    cam.rotation.set(lerp(fromPitch,.045,face),fromYaw+angleDiff(fromYaw,yaw)*face,-.07*Math.sin(Math.PI*face))
    strike.swing(t,range)
    if(t>=.49&&!headOff){
      headOff=true;snow.knockHead(yaw)
      chat.stop();turnAround()
      rustle(.24,.49,2200);sound(216,.18,.16,46)
    }
    if(headOff){
      facePlayer(dt,t-.49)
      snow.tumble(dt)
      if(t>=.71)album?.broken(center)
      cam.rotation.z=.095*(1-smoothstep(t,.49,.82))
    }
    if(t>=.91)begin('kick')
  }
  function kickBody(dt){
    const t=elapsed
    snow.tumble(dt)
    cam.rotation.set(lerp(.045,-.41,smoothstep(t,0,.34))+.095*(smoothstep(t,.52,.58)-smoothstep(t,.58,.79)),yaw,.055*Math.sin(t*7))
    facePlayer(0,turnTime)
    strike.kick(t,range)
    if(t>=.54&&!crushed){
      crushed=true
      snow.smash(yaw)
      rustle(.35,.58,3200);sound(186,.31,.25,32);sound(1020,.16,.09,67)
    }
    if(crushed)snow.fall(dt)
    if(t>=.95){strike.remove();begin('turn')}
  }
  function look(dx,dy){
    if(phase!=='explore'||encore)return
    cam.rotation.y-=dx*.004
    cam.rotation.x=clamp(cam.rotation.x-dy*.004,-1.25,1.1)
  }
  function explore(dt){
    look((keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*420,(keys.has('ArrowDown')-keys.has('ArrowUp'))*dt*350)
    const yaw=cam.rotation.y,x=+keys.has('KeyD')-keys.has('KeyA')+stick.x,z=+keys.has('KeyS')-keys.has('KeyW')+stick.z
    const len=Math.hypot(x,z),distance=dt*(keys.has('ShiftLeft')?5.3:3.2)/Math.max(len,1)
    if(len>.08){
      move(eye,(Math.cos(yaw)*x+Math.sin(yaw)*z)*distance,(-Math.sin(yaw)*x+Math.cos(yaw)*z)*distance)
      step+=distance*len*3.5
      function avoid(x,z,r){
        const a=eye.x-x,b=eye.z-z,d=Math.hypot(a,b)
        if(d<r&&d>0){eye.x=x+r*a/d;eye.z=z+r*b/d}
      }
      for(const n of crowd)avoid(n.p.x,n.p.z,.57)
      avoid(child.root.position.x,center+child.root.position.z,.5)
      avoid(0,center,1)
    }
    const near=distanceToSnow()<=reach
    $('smash').hidden=!near
    album?.watch(near)
    const hint=!near?'눈사람 가까이 다가가세요':building.done?'WASD 이동':'단추를 위로 드래그　 ·　 WASD 이동'
    if($('walking').textContent!==hint)$('walking').textContent=hint
    cam.position.copy(eye);cam.position.y+=.018*Math.sin(step)+.006*Math.sin(clock*2)
    lens(closeLens())
    if(clock>nextNote){
      const key=[0,4,7,12,11,7,4,2,0,4,9,12,11,7,2,4][beat++%16]
      sound(392*2**(key/12),.86,.026)
      nextNote=clock+.39
    }
  }
  function build(dt){
    if(phase==='explore')building?.update(dt)
    else if(!headOff)child.pose(clock,true,false)
    else{
      const hop=smoothstep(phase==='punch'?elapsed-.49:elapsed+.42,0,.84)
      // Step clear of the kick while staying in view from either side.
      const side=cam.aspect<.8?-.43:-.66
      child.root.position.set(lerp(-.67,side*Math.cos(yaw)-.38*Math.sin(yaw),hop),0,
        lerp(.52,-side*Math.sin(yaw)-.38*Math.cos(yaw),hop))
      child.pose(clock,false,hop<1)
    }
    if(!headOff)chat.tick(clock,dt)
  }
  function turnAround(){
    childYaw=child.root.rotation.y
    // The outer rank closes in from all sides. Keep their angular order, even
    // if the player has walked behind the snowman before striking it.
    const outer=bystanders.slice(formation.length)
    const side=b=>angleDiff(-yaw,Math.atan2(b.n.p.x-eye.x,eye.z-b.n.p.z))
    outer.sort((a,b)=>side(a)-side(b))
    outer.forEach((b,i)=>{
      const a=((i+.5)/outer.length-.5)*2*Math.PI
      b.offset.set(2.25*Math.sin(a),0,-2.25*Math.cos(a))
    })
    for(const b of bystanders){
      const {n}=b
      b.yaw=n.root.rotation.y
      b.start=n.p.clone()
      b.goal=b.offset.clone().applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).add(eye).setY(0)
      // Approach along a curve if the player broke the snowman from the opposite side.
      const bearing=p=>Math.atan2(p.x-eye.x,p.z-eye.z)
      b.bearing=bearing(n.p)
      b.arc=angleDiff(b.bearing,bearing(b.goal))
      b.radius=Math.hypot(n.p.x-eye.x,n.p.z-eye.z)
      n.act=null
      n.angle=Math.atan2(eye.x-n.p.x,eye.z-n.p.z)
    }
  }
  function facePlayer(dt,age){
    const u=smoothstep(age,0,turnTime)
    const c=child.root
    c.rotation.y=childYaw+angleDiff(childYaw,Math.atan2(eye.x-c.position.x,eye.z-center-c.position.z))*u
    for(const {n,yaw} of bystanders){
      if(dt)n.animate?.(dt,0,false)
      n.root.rotation.y=yaw+angleDiff(yaw,n.angle)*u
      n.body.rotation.x=0
      for(const arm of n.arms)arm.rotation.x=0
      if(n.joints){
        const head=n.joints.Head
        rotation.copy(head.quaternion)
        head.lookAt(cam.position)
        head.quaternion.slerp(rotation,1-u)
      }
    }
    if(u===1)child.head.lookAt(cam.position)
  }
  function stare(){
    const u=smoothstep(elapsed,0,turnTime)
    if(encore)impact.style.opacity=1-u
    cam.position.y=lerp(eye.y,1.54,u)
    cam.rotation.set(lerp(encore?fromPitch:-.41,-.145,u),yaw,0)
    lens(lerp(closeLens(),wide(),u))
    facePlayer(0,turnTime)
    if(u===1)begin('stare')
  }
  function charge(dt,age){
    for(const b of bystanders){
      const {n,start,goal}=b
      const duration=clamp(start.distanceTo(goal)/5.25,b.close?.96:1.14,1.5)
      const u=Math.min(1,age/duration)
      const radius=lerp(b.radius,b.offset.length(),u),a=b.bearing+b.arc*u
      n.p.set(eye.x+radius*Math.sin(a),0,eye.z+radius*Math.cos(a))
      n.angle=Math.atan2(eye.x-n.p.x,eye.z-n.p.z)
      n.root.rotation.y=n.angle
      const punching=age>=Math.max(duration,chargeTime)
      if(punching){
        n.act??={type:'combo',duration:1.54}
        n.act.elapsed=(age-duration+(n.i===14?0:n.i*.163))%n.act.duration
        n.counter=.45
      }
      if(n.animate)n.animate(dt,u===1?0:start.distanceTo(goal)/duration,false)
      else{
        const swing=Math.sin(age*15+n.i)
        n.body.position.y=punching?0:Math.abs(swing)*.09
        for(let i=0;i<2;i++){
          const side=i?1:-1
          n.legs[i].rotation.x=punching?0:side*.76*swing
          n.arms[i].rotation.x=punching?-1.17+side*swing*.68:-.45-side*swing
        }
      }
    }
  }
  function impactAt(dt,times,heavy){
    if(hit<times.length&&elapsed>=times[hit]){
      kick=1;hit++
      blow?.()
      while(hit<times.length&&elapsed>=times[hit]){hit++;blow?.()}
      rustle(.11,.57,1320)
      sound(heavy?106:150+hit%3*45,heavy?.3:.19,.24,32);sound(502,.064,.08,66)
    }
    else kick=Math.max(0,kick-dt*6)
    return hit%2?1:-1
  }
  function beaten(dt){
    const side=impactAt(dt,hits,false)
    impact.style.opacity=kick*.74
    cam.position.y=1.54+.047*kick
    cam.rotation.set(-.10+.105*kick,yaw+side*.12*kick,.109*side*kick)
    if(elapsed>=beatTime){
      hit=0
      for(const {n} of bystanders){n.act=null;n.counter=0}
      begin('fall')
    }
  }
  // Aim each segment in world space so the planted leg can retain its idle pose.
  const bend=new T.Euler()
  function tilt(bone,angle,pitch,weight){
    bone.parent.getWorldQuaternion(rotation)
    target.setFromEuler(bend.set(pitch,angle,Math.PI,'YXZ'))
    bone.quaternion.slerp(rotation.invert().multiply(target),weight)
  }
  function ground(dt){
    const falling=phase==='fall',drop=falling?smoothstep(elapsed,0,fallTime):1
    const t=falling?elapsed-fallTime:elapsed
    for(const {n,close} of bystanders){
      n.animate?.(dt,0,false)
      if(n.joints){
        n.joints.Spine.rotation.x+=.26*drop
        n.joints.Head.rotation.x+=.46*drop
      }else{
        n.body.position.y=0
        for(const arm of n.arms)arm.rotation.x=-.5
      }
      if(!close)continue
      const beat=n.i===14?0:n.i===0?1:n.i===3?2:n.i%3
      const side=beat===1?'Left':'Right'
      const offset=t-stomps[beat]
      const plant=smoothstep(offset,-.43,-.14)-smoothstep(offset,.07,.32)
      const lift=smoothstep(offset,-.43,-.14)-smoothstep(offset,-.14,0)
      if(n.joints){
        tilt(n.joints[side+'UpLeg'],n.angle,-.61-1.14*lift,plant)
        tilt(n.joints[side+'Leg'],n.angle,-.48+1.12*lift,plant)
        tilt(n.joints[side+'Foot'],n.angle,-1.06-.21*lift,plant)
      }else{
        n.legs[0].rotation.x=0;n.legs[1].rotation.x=0
        n.legs[side==='Left'?1:0].rotation.x=-.55*plant-.51*lift
      }
    }
    const side=impactAt(dt,falling?[]:stomps,true)
    impact.style.opacity=kick*.82+drop*.13
    cam.position.y=lerp(1.54,.16,drop)-.043*kick
    cam.rotation.set(lerp(-.10,.56,drop)+.11*kick,yaw+side*.06*kick,.10*drop+side*.08*kick)
    lens(lerp(wide(),cam.aspect<.8?112:100,drop))
    child.head.lookAt(cam.position)
    if(falling&&elapsed>=fallTime){
      sound(93,.22,.19,32);rustle(.21,.41,970)
      begin('stomp')
    }else if(!falling&&elapsed>=stompTime){
      begin('black');black.style.opacity=1
      sound(85,.75,.16,28)
    }
  }
  function restore(photo){
    for(const {n,home,angle} of bystanders){
      delete n.root.userData.bystander
      n.p.copy(home);n.root.rotation.y=n.angle=angle
      n.counter=0;n.act=null;n.body.position.y=n.body.rotation.x=0
      n.animate?.(.23,0,false)
    }
    set.removeFromParent()
    set.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
    overlay.hidden=true;impact.style.opacity=0
    lens(66);cam.rotation.set(0,0,0)
    finish(photo)
  }
  function tick(dt,frame){
    // A render hitch must not extend the silent stare. Physics still uses a capped step.
    elapsed+=['stare','beating','fall','stomp'].includes(phase)?frame:dt
    clock+=dt
    if(portrait){portrait(dt);return}
    if(phase==='explore'){if(!encore)explore(dt);build(dt);return}
    if(phase==='punch'){build(dt);punch(dt);return}
    if(phase==='kick'){build(dt);kickBody(dt);return}
    if(phase==='black'){
      if(elapsed>=.94)restore()
      return
    }
    if(!encore&&!defeat){snow.fall(dt);snow.tumble(dt)}
    if(phase==='turn')stare()
    else if(phase==='stare'){
      if(elapsed>=holdTime){
        begin('rush');sound(96,.75,.13,154)
        if(encore)portrait=snowPortrait({set,child,hero:encore,bystanders,charge,sound,rustle,impact,begin,finish:restore})
      }
    }else if(phase==='rush'){
      if(Math.floor(elapsed*10)!==Math.floor((elapsed-dt)*10)){
        rustle(.16,.16+elapsed*.22,900)
        sound(90,.11,.05,41)
      }
      charge(dt,elapsed)
      cam.rotation.x=lerp(-.145,-.10,smoothstep(elapsed,0,chargeTime))
      lens(wide()+6*smoothstep(elapsed,0,chargeTime))
      if(elapsed>=chargeTime)begin('beating')
    }else if(phase==='beating'){
      charge(dt,chargeTime+elapsed)
      beaten(dt)
    }else if(phase==='fall'||phase==='stomp')ground(dt)
  }
  function quiet(){album?.watch(false);chat.quiet()}
  return {tick,look,smash,quiet,push:building?.push,canGrab:building?.canGrab,get exploring(){return phase==='explore'}}
}
