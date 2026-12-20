import {MathUtils,Quaternion,Euler} from 'three'
const {smoothstep,lerp,clamp}=MathUtils
const rest=.44, stand=.91

// The simulation supplies the actual contact frame, including raised surfaces.
// Tiny shoves (less than 10 cm of lift) keep the existing standing flinch.
export function knockdown(lift,gravity){
  if(lift*lift/(2*gravity)<.1)return null
  return {airtime:2*lift/gravity,age:0,landed:false,clip:1.04,flat:0,rise:0}
}
export function advanceFall(fall,dt,contact){
  if(contact&&!fall.landed){
    fall.landed=true
    fall.age=0
  }else fall.age+=dt
  if(!fall.landed){
    const u=Math.min(1,fall.age/fall.airtime)
    fall.flat=smoothstep(u,0,.86)
    fall.clip=lerp(1.04,2.23,1-(1-u)**2.25)
    return false
  }
  fall.rise=clamp((fall.age-rest)/stand,0,1)
  fall.flat=1-smoothstep(fall.rise,0,.93)
  fall.clip=lerp(2.23,2.98,Math.min(1,fall.age/rest))
  return fall.rise>=1
}

const q=new Quaternion(),angle=new Euler(),hip=new Quaternion(),offset=new Quaternion()
const turn=(pitch,yaw,roll=0)=>q.setFromEuler(angle.set(pitch,yaw,roll,'YXZ'))

// Recover forwards from the final, supine pose of the knockout clip. The
// ankles draw in first, then the knees extend as the hips rise above the feet.
export function getUp(j,fall){
  const t=fall.rise
  // Keep the back above the pavement at the lowest frame of the impact.
  j.Hips.position.y=Math.max(j.Hips.position.y,13)
  if(!t)return
  const sit=smoothstep(t,0,.48),push=smoothstep(t,.34,.93)
  const blend=smoothstep(t,0,.26)*(1-smoothstep(t,.77,1))
  const yaw=.81*(1-smoothstep(t,.13,.87))
  const lean=-1.46*(1-sit)+.33*sit*(1-push)
  const height=.14+.095*sit+.71*push
  hip.copy(turn(lean,yaw))
  j.Hips.quaternion.slerp(hip,blend)
  j.Hips.position.y=lerp(j.Hips.position.y,height*100,blend)
  const curl=Math.sin(Math.PI*t)
  j.Spine.quaternion.slerp(turn(.24*curl,0),blend)
  j.Spine1.quaternion.slerp(turn(.14*curl,0),blend)
  j.Head.quaternion.slerp(turn(.39*curl,0),blend)
  for(const side of ['Left','Right']){
    const sign=side==='Left'?1:-1
    const thigh=j[side+'UpLeg'],shin=j[side+'Leg'],foot=j[side+'Foot']
    const a=shin.position.length()*.01,b=foot.position.length()*.01
    const forward=lerp(.79,.255+sign*.07,sit)*(1-push)+.06*Math.sin(lean)
    const down=height-.06*Math.cos(lean)-.11
    const d=clamp(Math.hypot(forward,down),Math.abs(a-b)+.001,a+b)
    const bend=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1))
    const knee=Math.acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1))
    const flex=Math.atan2(forward,down)+bend
    offset.copy(hip).invert().multiply(turn(-flex,yaw,Math.PI))
    thigh.quaternion.slerp(offset,blend)
    shin.quaternion.slerp(turn(-knee,0),blend)
    foot.quaternion.slerp(turn(1.04+knee-flex,0),blend)
    // Reach past the knees for balance and let the arms settle at the sides.
    const reach=1.46*curl
    j[side+'Arm'].quaternion.slerp(turn(reach,0,sign*1.31),blend)
    j[side+'ForeArm'].quaternion.slerp(turn(0,0,-sign*.36),blend)
  }
}

// The simple character has rigid legs and a pivot at its feet. Rotate the
// torso around the pelvis instead, keeping the heels above the ground.
export function tumble(hero,fall){
  const {body,arms,legs}=hero
  const {flat,rise,landed,age}=fall
  const sit=smoothstep(rise,0,.47),push=smoothstep(rise,.34,.94)
  const impact=landed?.07*Math.sin(Math.min(Math.PI,age*15)):0
  const pitch=landed?-1.56*(1-sit)+.48*sit*(1-push):-1.56*flat
  const hips=landed?.18+.09*sit+.56*push+impact:lerp(.83,.18,flat)
  body.rotation.x=pitch
  body.position.set(0,hips-.83*Math.cos(pitch),-.83*Math.sin(pitch))
  const kick=landed?impact*3:Math.sin(Math.PI*flat)
  const legAngle=Math.acos(clamp((hips-.085)/.745,0,1))
  for(let i=0;i<2;i++){
    legs[i].rotation.x=-legAngle-pitch-(i?.67:.27)*kick
    arms[i].rotation.x=-.25*flat-.98*kick-1.56*Math.sin(Math.PI*rise)
    arms[i].rotation.z=(i?1:-1)*(.87*flat+.38*kick)
  }
}
