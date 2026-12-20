import {T,cam,group,part} from './world.js'

const {smoothstep,lerp}=T.MathUtils
const oval=new T.SphereGeometry(1,20,14)
const red=0xc32136,cream=0xffefd0

// Wrist points along local -Z. The sleeves run back to the bottom of the frame.
function glove(parent,s){
  const hand=group(parent)
  part(hand,0,0,0,.073,.058,.113,red,oval)
  part(hand,-s*.058,.026,.01,.034,.031,.064,red,oval).rotation.y=-s*.43
  for(let i=0;i<3;i++)part(hand,0,.003,.074+i*.018,.076,.059,.025,i===1?red:cream,oval)
  for(let i=-2;i<=2;i++){
    const stitch=part(hand,.019*i,.054-i*i*.002,-.025+.013*Math.abs(i),.012,.006,.009,cream,oval)
    stitch.rotation.y=.72
  }
  const sleeve=group(parent)
  for(let i=0;i<5;i++)part(sleeve,0,0,.106+.195*i,.078+i*.007,.075+i*.009,.158,0x205651,oval)
  const anchor=new T.Vector3(),wrist=new T.Vector3()
  hand.reach=()=>{
    // Anchor the cuff to the mitten and the other end to the player's shoulder.
    anchor.set(.29*s,-.39,.06)
    wrist.set(0,0,.099).applyQuaternion(hand.quaternion).add(hand.position)
    sleeve.position.copy(wrist)
    sleeve.scale.z=wrist.distanceTo(anchor)
    sleeve.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),anchor.sub(wrist).normalize())
  }
  return hand
}

export function buildTogether(set,child,snow,rustle){
  const hands=group(cam),mittens=[glove(hands,-1),glove(hands,1)]
  hands.name='First-person mittens'
  const parcel=group(set)
  parcel.name='Shared snowball'
  const snowball=part(parcel,0,0,0,.094,.096,.093,0xf0faff,new T.IcosahedronGeometry(1,2))
  const button=part(parcel,0,0,0,.05,.032,.05,0x19192a,new T.CylinderGeometry(1,1,1,24))
  button.rotation.x=Math.PI/2
  const origin=new T.Vector3(),dest=new T.Vector3(),point=new T.Vector3()
  const offered=new T.Vector3(),dir=new T.Vector3(),carry=new T.Vector3()
  const cycle=4.2
  let elapsed=1.34,round=0,placed=false,weight=1
  function update(dt){
    const portrait=cam.aspect<.8
    const dist=Math.hypot(cam.position.x,cam.position.z-set.position.z)
    cam.getWorldDirection(dir)
    const close=dist<(portrait?2.35:1.91)&&cam.position.z>set.position.z+.7&&
      Math.abs(cam.position.x)<.78&&dir.z<-.79&&Math.abs(dir.y)<.54
    weight=T.MathUtils.damp(weight,close?1:0,10,dt)
    hands.visible=weight>.01
    parcel.visible=close
    if(!close){
      hands.position.y=weight-1
      child.pose(elapsed,true,false)
      return
    }
    elapsed+=dt
    if(elapsed>=cycle){elapsed-=cycle;round++;placed=false}
    const index=round-1
    const coal=index>=0&&index<snow.buttons.length
    const u=elapsed
    const take=smoothstep(u,.5,1.42),lift=smoothstep(u,1.77,2.68)
    const back=smoothstep(u,2.99,3.99)
    const offer=smoothstep(u,0,.46)-smoothstep(u,.97,1.89)
    child.offer(offer,offered)
    snowball.visible=!coal;button.visible=coal
    // Carry in view space, but land on the actual snowman's surface in world space.
    carry.set(0,portrait?-.105:-.141,-.43)
    set.worldToLocal(cam.localToWorld(carry))
    origin.lerpVectors(offered,carry,take)
    origin.y+=.14*Math.sin(take*Math.PI)
    if(coal)dest.copy(snow.buttons[index].position).multiplyScalar(snow.figure.scale.x)
    else{
      const x=.17*Math.sin(round*2.4+.6)
      dest.set(x,.67,Math.sqrt(.61**2-.18**2-x*x)).multiplyScalar(snow.figure.scale.x)
    }
    point.lerpVectors(origin,dest,lift)
    point.y+=.05*Math.sin(lift*Math.PI)
    parcel.position.copy(point)
    parcel.scale.setScalar(smoothstep(u,0,.32)*(coal?1:1-.75*smoothstep(u,2.51,2.87)))
    if(u>=2.68&&!placed){
      placed=true
      if(coal)snow.buttons[index].visible=true
      else snow.pack(dest)
      rustle(.25,.31,coal?850:2600)
    }
    parcel.visible=!placed
    cam.worldToLocal(set.localToWorld(point))
    const rest=portrait?.122:.245
    const reach=smoothstep(u,.16,.83)*(1-back)
    hands.position.y=(weight-1)*.6
    for(const [i,hand] of mittens.entries()){
      const s=i?1:-1,grip=(coal?.081:.123)+.009*Math.sin(u*16)
      hand.position.set(lerp(s*rest,point.x+s*grip,reach),
        lerp(-.308,point.y-.027,reach),lerp(-.39,point.z+.049,reach))
      hand.rotation.set(-.46+.20*lift,.34*s+.24*offer,-s*.51,'YXZ')
      hand.reach()
    }
  }
  return {
    update,
    hide(){hands.removeFromParent();parcel.visible=false},
    // Drag the snow in the mittens up to the snowman to finish a stroke early.
    canGrab(x,y){
      if(!parcel.visible||elapsed<.85||elapsed>2.68)return false
      const p=parcel.getWorldPosition(new T.Vector3()).project(cam)
      return Math.hypot(x-(p.x+1)*innerWidth/2,y-(1-p.y)*innerHeight/2)<innerHeight*.17
    },
    push(dy){
      if(!hands.visible||dy>=0||elapsed>=2.68)return false
      elapsed=Math.min(2.68,elapsed-dy*.012)
      return true
    }
  }
}

// Strike targets are camera-local projections of the head and torso, at the actual approach angle.
export function firstPersonStrike(){
  const arm=group(cam),leg=group(cam),boot=group(leg)
  arm.name='Right hook';leg.name='Kick'
  const fist=glove(arm,1)
  const trouser=part(leg,0,0,0,.122,.124,1,0x263448,oval)
  const brown=0x6b3724
  part(boot,0,.035,-.061,.108,.098,.195,brown,oval)
  part(boot,0,-.025,-.058,.112,.046,.204,0x231a20,oval)
  part(boot,0,.111,.028,.103,.138,.116,brown,oval)
  for(let i=0;i<4;i++)part(boot,0,.127+i*.014,-.128+i*.031,.131,.012,.014,cream)
  const up=new T.Vector3(0,0,1),hip=new T.Vector3(.16,-.76,.04)
  const p=new T.Vector3()
  arm.visible=leg.visible=false
  function swing(t,range){
    arm.visible=true
    const hit=smoothstep(t,.21,.49),follow=smoothstep(t,.49,.68),lower=smoothstep(t,.69,.93)
    const v=hit-lower
    fist.position.set(lerp(.42,.14,v)-.55*follow,.02+.165*v-.32*lower,lerp(-.34,-range+.27,v))
    fist.rotation.set(-.13,1.11*hit,-.48)
    fist.reach()
  }
  function kick(t,range){
    arm.visible=false
    leg.visible=true
    const wind=smoothstep(t,0,.32),extension=smoothstep(t,.31,.54)-smoothstep(t,.59,.93)
    p.set(0,.72-1.20,-range+.38)
    p.applyAxisAngle(new T.Vector3(1,0,0),-cam.rotation.x)
    boot.position.set(lerp(.24,.026,extension),lerp(-.76+.48*wind,p.y,extension),lerp(-.43,p.z+.18,extension))
    boot.rotation.set(.36+extension*.46,.15,-.18)
    const ankle=p.copy(boot.position).add(new T.Vector3(0,.045,.045))
    trouser.position.lerpVectors(hip,ankle,.5)
    trouser.scale.z=hip.distanceTo(ankle)*.64
    trouser.quaternion.setFromUnitVectors(up,ankle.sub(hip).normalize())
    leg.position.y=-smoothstep(t,.69,.97)*.69
  }
  return {swing,kick,remove(){arm.removeFromParent();leg.removeFromParent()}}
}
