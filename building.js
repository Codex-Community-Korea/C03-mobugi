import {T,cam,group,part} from './world.js'
import {stitch} from './actors.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const {smoothstep,lerp}=T.MathUtils
const oval=new T.SphereGeometry(1,20,14)
const red=0xc32136,cream=0xffefd0,denim=0x293a55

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
  parcel.name='Snowman button'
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
    const done=round===snow.buttons.length
    parcel.visible=close&&!done
    if(!close||done){
      if(done)hands.visible=false
      hands.position.y=weight-1
      child.pose(elapsed,true,false)
      return
    }
    elapsed+=dt
    if(elapsed>=cycle){elapsed-=cycle;round++;placed=false;parcel.visible=false;return}
    const u=elapsed
    const take=smoothstep(u,.5,1.42),lift=smoothstep(u,1.77,2.68)
    const back=smoothstep(u,2.99,3.99)
    const offer=smoothstep(u,0,.46)-smoothstep(u,.97,1.89)
    child.offer(offer,offered)
    // Carry in view space, but land on the actual snowman's surface in world space.
    carry.set(0,portrait?-.105:-.141,-.43)
    set.worldToLocal(cam.localToWorld(carry))
    origin.lerpVectors(offered,carry,take)
    origin.y+=.14*Math.sin(take*Math.PI)
    dest.copy(snow.buttons[round].position).multiplyScalar(snow.figure.scale.x)
    point.lerpVectors(origin,dest,lift)
    point.y+=.05*Math.sin(lift*Math.PI)
    parcel.position.copy(point)
    parcel.scale.setScalar(smoothstep(u,0,.32))
    if(u>=2.68&&!placed){
      placed=true
      snow.buttons[round].visible=true
      rustle(.25,.31,850)
    }
    parcel.visible=!placed
    cam.worldToLocal(set.localToWorld(point))
    const rest=portrait?.122:.245
    const reach=smoothstep(u,.16,.83)*(1-back)
    hands.position.y=(weight-1)*.6
    for(const [i,hand] of mittens.entries()){
      const s=i?1:-1,grip=.081+.009*Math.sin(u*16)
      hand.position.set(lerp(s*rest,point.x+s*grip,reach),
        lerp(-.308,point.y-.027,reach),lerp(-.39,point.z+.049,reach))
      hand.rotation.set(-.46+.20*lift,.34*s+.24*offer,-s*.51,'YXZ')
      hand.reach()
    }
  }
  return {
    update,
    get done(){return round===snow.buttons.length},
    hide(){hands.removeFromParent();parcel.visible=false},
    // Drag up to attach the button early.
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

// The toe points down -Z. The trouser pivots inside the fleece collar.
const anklePivot=new T.Vector3(0,.155,.055)
function winterBoot(leg){
  const boot=group(leg)
  boot.name='Winter boot'
  const round=new RoundedBoxGeometry(1,1,1,2,.36)
  const rubber=0x221e27,leather=0x994521,trim=0x653022
  const patch=(x,y,z,w,h,d,color)=>part(boot,x,y,z,w,h,d,color,round)
  patch(0,-.035,-.064,.197,.045,.393,rubber)
  patch(0,-.011,-.064,.198,.019,.394,0xe0a35b)
  for(let i=-3;i<=3;i++){
    patch(0,-.056,-.064+i*.05,.196-.006*i*i,.018,.034,rubber)
  }
  patch(0,.039,-.04,.183,.095,.33,leather)
  patch(0,.038,-.182,.19,.112,.145,trim)
  for(let i=-5;i<=5;i++){
    const seam=part(boot,.013*i,.094-.00022*i*i,-.175+.00027*i*i,.009,.003,.003,0xe9b67a)
    seam.rotation.z=-i*.045
  }
  patch(0,.074,.026,.17,.154,.194,leather)
  patch(0,.129,.052,.185,.054,.162,trim)
  part(boot,...anklePivot,1,.9,1,cream,new T.TorusGeometry(.079,.02,10,32)).rotation.x=-Math.PI/2
  part(boot,...anklePivot,.067,.06,.062,denim,oval)
  part(boot,-.085,.078,-.005,.014,.025,.041,red)
  for(const z of [-.011,.001])part(boot,-.092,.078,z,.003,.015,.005,cream)

  // Follow the slope of the instep so the laces always sit above the tongue.
  const instep=group(boot)
  instep.position.set(0,.113,-.081)
  instep.rotation.x=-.41
  const eyelet=new T.CylinderGeometry(1,1,1,14)
  const rows=4
  part(instep,0,0,0,.114,.029,.202,0x51271e,round)
  for(const side of [-1,1]){
    part(instep,side*.059,-.015,0,.054,.065,.175,leather,round)
    for(let i=0;i<rows;i++){
      const x=side*.052,z=-.062+i*.038
      part(instep,x,.02,z,.013,.008,.013,0xf9b84d,eyelet)
      part(instep,x,.025,z,.008,.003,.008,trim,eyelet)
      if(i===rows-1)continue
      const path=new T.CatmullRomCurve3([
        new T.Vector3(x,.024,z),new T.Vector3(0,.032+side*.006,z+.019),new T.Vector3(-x,.024,z+.038)
      ])
      part(instep,0,0,0,1,1,1,cream,new T.TubeGeometry(path,8,.0065,8))
    }
  }
  // Bake the slope into the pieces so the whole boot draws as one mesh.
  for(const piece of [...instep.children])boot.attach(piece)
  instep.removeFromParent()
  stitch(boot)
  return boot
}

// Strike targets are camera-local projections of the head and torso, at the actual approach angle.
export function firstPersonStrike(){
  const arm=group(cam),leg=group(cam),boot=winterBoot(leg)
  arm.name='Right hook';leg.name='Kick'
  const fist=glove(arm,1)
  const trouser=part(leg,0,0,0,1,1,1,denim,new T.LatheGeometry([
    [.061,0],[.065,.06],[.074,.078],[.076,.112],[.071,.121],[.085,.14],[.087,.164],
    [.081,.18],[.094,.27],[.109,.49],[.121,1]
  ].map(([r,y])=>new T.Vector2(r,y)),28))
  const right=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),hip=new T.Vector3(.16,-.76,.04)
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
    p.applyAxisAngle(right,-cam.rotation.x)
    boot.position.set(lerp(.24,.026,extension),lerp(-.76+.48*wind,p.y,extension),lerp(-.43,p.z+.18,extension))
    boot.rotation.set(.91+extension*.4,.5,-.34-.11*extension)
    const ankle=trouser.position.copy(anklePivot).applyQuaternion(boot.quaternion).add(boot.position)
    trouser.scale.y=hip.distanceTo(ankle)
    trouser.quaternion.setFromUnitVectors(up,p.subVectors(hip,ankle).normalize())
    leg.position.y=-smoothstep(t,.69,.97)*.69
  }
  function remove(){
    arm.removeFromParent()
    leg.removeFromParent()
    leg.traverse(o=>o.geometry?.dispose())
  }
  return {swing,kick,remove}
}
