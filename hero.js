import {T,part,group} from './world.js'
import {person} from './actors.js'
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

export function makeHero(){
  const hero=person('주인공',18,0,16)
  const {root,body,arms,legs}=hero
  hero.isPlayer=true
  root.name='Player'
  root.rotation.y=hero.angle=Math.PI
  root.visible=false
  const pack=makePack(),grip=group(root)
  body.add(pack);pack.position.set(0,1.1,-.24)
  let stride=0,crouch=0
  hero.grip=grip
  hero.equipRig=joints=>{
    joints.Spine2.add(pack)
    pack.scale.setScalar(100)
    pack.position.set(0,-9,-18)
    hero.joints=joints
  }
  const wrist=new T.Vector3()
  hero.step=({dt,speed,jump,duck,attack,held})=>{
    crouch=T.MathUtils.damp(crouch,Number(duck),15,dt)
    const airborne=Math.min(1,jump*3)
    const extension=Math.sin(attack*Math.PI)
    if(hero.animate){
      hero.counter=attack>0?attack/3:0
      hero.animate(dt,speed,false)
      const j=hero.joints
      j.Hips.position.y-=32*crouch
      j.Spine.rotation.x+=.36*crouch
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
    if(held){
      root.worldToLocal(wrist)
      grip.position.copy(wrist)
      grip.position.x-=.10
      grip.rotation.x=held.name==='바게트'?.65+extension:0
    }
    return crouch
  }
  return hero
}
