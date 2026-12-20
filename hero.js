import {T,part,group} from './world.js'
import {person} from './actors.js'
import {muscleAmount} from './rules.js'
import {addMuscleTarget} from './muscles.js'
import {makeStage} from './stage.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// The same pack is worn by the articulated and procedural versions.
function makePack(){
  const pack=group(),canvas=0x915436,leather=0x452923,brass=0xf9bf61
  const rounded=new RoundedBoxGeometry(1,1,1,2,.16)
  const patch=(x,y,z,w,h,d,c)=>part(pack,x,y,z,w,h,d,c,rounded)
  patch(0,0,0,.35,.42,.175,canvas)
  patch(0,.106,-.074,.374,.182,.088,0xbb7447)
  patch(0,-.116,-.094,.27,.16,.075,0x76402a)
  patch(0,-.10,-.134,.122,.067,.006,0xe4b982)
  patch(0,-.10,-.139,.078,.01,.005,leather)
  const roll=new T.CylinderGeometry(.073,.073,.456,18)
  part(pack,0,.249,0,1,1,1,0x496c60,roll).rotation.z=Math.PI/2
  for(const s of [-1,1]){
    patch(s*.114,0,-.109,.031,.414,.025,leather)
    patch(s*.114,.021,-.124,.043,.048,.015,brass)
    patch(s*.114,.024,-.135,.028,.023,.008,leather)
    part(pack,s*.114,.249,0,1,.08,1,leather,roll).rotation.z=Math.PI/2
    patch(s*.152,.10,.123,.04,.323,.155,leather).rotation.x=.37
  }
  return pack
}

// The fallback body is assembled in metres with separate pivots for each limb.
function fitBody({body,arms,legs,underwear}){
  const mesh=body.children.find(o=>o.isMesh),geometry=mesh.geometry
  const pos=geometry.attributes.position,positions=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const taper=T.MathUtils.smoothstep(y,.99,1.38)*(1-T.MathUtils.smoothstep(y,1.43,1.5))
    positions.push(x*(1+.42*taper),y,z*(1+.32*taper))
  }
  addMuscleTarget(geometry,positions)
  mesh.updateMorphTargets()
  const shoulders=arms.map(arm=>arm.position.x)
  const definition=group(body)
  if(underwear){
    const oval=new T.SphereGeometry(.5,16,12)
    for(const s of [-1,1]){
      part(definition,s*.132,1.31,.148,.299,.174,.144,0xf1b894,oval)
      part(definition,s*.155,1.30,-.13,.247,.312,.168,0xf1b894,oval).rotation.z=-s*.43
      for(let j=0;j<3;j++)part(definition,s*.058,1.03+j*.077,.142,.116,.087,.071,0xf1b894,oval)
    }
  }
  return amount=>{
    mesh.morphTargetInfluences[0]=amount
    definition.visible=amount>.01
    definition.scale.z=.57+.43*amount
    for(let i=0;i<2;i++){
      arms[i].position.x=shoulders[i]*(1+.48*amount)
      arms[i].scale.set(1+.64*amount,1,1+.6*amount)
      legs[i].scale.set(1+.19*amount,1,1+.29*amount)
    }
  }
}

export function makeHero(underwear=false){
  const hero=person('주인공',18,0,16,underwear)
  const {root,body,arms,legs}=hero
  hero.isPlayer=true
  root.name='Player'
  root.rotation.y=hero.angle=Math.PI
  root.visible=false
  const pack=underwear?null:makePack(),grip=group(root)
  if(pack){body.add(pack);pack.position.set(0,1.1,-.24)}
  let stride=0,crouch=0,muscle=0,fit=fitBody(hero)
  hero.grip=grip
  const pose=makeStage(hero)
  hero.equipRig=(joints,rig)=>{
    const shapes=rig.children.filter(o=>o.morphTargetInfluences?.length)
    const {LeftShoulder:left,RightShoulder:right}=joints
    const xLeft=left.position.x,xRight=right.position.x
    fit=amount=>{
      for(const mesh of shapes)mesh.morphTargetInfluences[0]=amount
      left.position.x=xLeft+8*amount
      right.position.x=xRight-8*amount
    }
    if(!pack)return
    joints.Spine2.add(pack)
    pack.scale.setScalar(100)
    pack.position.set(0,-9,-18)
  }
  const wrist=new T.Vector3()
  hero.step=({dt,speed,jump,duck,attack,held,aura,recoil})=>{
    muscle=T.MathUtils.damp(muscle,muscleAmount(aura),5,dt)
    fit(muscle)
    crouch=T.MathUtils.damp(crouch,Number(duck),15,dt)
    const airborne=Math.min(1,jump*3)
    const extension=Math.sin(attack*Math.PI)
    if(hero.animate){
      hero.counter=attack>0?attack/3:0
      hero.animate(dt,speed,false)
      const j=hero.joints
      j.Hips.position.y-=32*crouch
      j.Spine.rotation.x+=.36*crouch-.35*recoil
      j.Head.rotation.x-=.24*recoil
      for(const side of ['Left','Right']){
        j[side+'UpLeg'].rotation.x+=.87*crouch+.48*airborne
        j[side+'Leg'].rotation.x-=1.57*crouch+.76*airborne
        j[side+'Foot'].rotation.x+=.70*crouch
      }
      j.RightHand.getWorldPosition(wrist)
    }else{
      root.rotation.y=hero.angle
      stride+=dt*speed*2.65
      const step=speed?Math.sin(stride)*.48:0
      body.scale.y=1-crouch*.28
      body.position.y=Math.abs(step)*.09
      for(let i=0;i<2;i++){
        legs[i].rotation.x=(i?step:-step)-airborne*.38
        arms[i].rotation.x=i?-step:step-1.38*extension
      }
      wrist.set(0,-.62,0)
      arms[0].localToWorld(wrist)
    }
    pose()
    if(!hero.animate)body.rotation.x-=.16*recoil
    if(held&&!hero.act){
      root.worldToLocal(wrist)
      grip.position.copy(wrist)
      grip.position.x-=.10
    }
    return crouch
  }
  return hero
}
