import {T} from './world.js'
import {pointBone} from './smalltalk.js'
import {ring} from './stories.js'

const {smoothstep,lerp}=T.MathUtils
const hand=new T.Vector3(),from=new T.Vector3(),to=new T.Vector3()
const facing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const available=n=>!n.hunting&&!n.engaged&&!n.provoked&&n.down<=0&&n.mad<=0&&!n.act

// Aim both arms at the parcel after the walk/idle mixer has posed the body.
// The wrist midpoint follows the character's height and the current idle sway.
function offer(n,weight,reach,center){
  center.set(0,0,0)
  const j=n.joints
  if(j){
    const yaw=n.root.rotation.y
    j.Spine.rotation.x+=.11*weight*reach
    j.Head.rotation.x+=.18*weight
    for(const [side,sign] of [['Left',1],['Right',-1]]){
      pointBone(j[side+'Arm'],sign*.06,-1,.39+reach*.72,yaw,weight)
      pointBone(j[side+'ForeArm'],-sign*.31,.20-reach*.31,1,yaw,weight)
      pointBone(j[side+'Hand'],-sign*.35,.16,1,yaw,weight)
      center.add(j[side+'HandMiddle1'].getWorldPosition(hand))
    }
  }else{
    for(const arm of n.arms){
      arm.rotation.x=-weight*(.79+.4*reach)
      arm.rotation.z=-Math.sign(arm.position.x)*weight*.31
      center.add(arm.localToWorld(hand.set(0,-.607,.076)))
    }
  }
  center.multiplyScalar(.5)
  center.y+=.073
}

// Three unassigned walkers take turns at Santa's side, leaving the middle of
// the ring open to the player. Their posts use the normal crowd pathfinder.
export function presentLine(boss,people,gift,range){
  const parcel=gift.clone()
  parcel.name='Santa handoff'
  parcel.visible=false
  gift.parent.add(parcel)
  const spots=[[-1.1,.64],[-2.62,.19],[-1.75,-1.41]].map(([x,z])=>({x:ring.x+x,z:ring.z+z}))
  const front=spots[0]
  let first=0,elapsed=0
  function arrange(spawn){
    people.forEach((n,i)=>{
      const spot=spots[(i-first+people.length)%people.length]
      n.post={...spot,angle:facing(spot,ring)}
      n.storyWait=true
      if(spawn){
        n.p.set(spot.x,0,spot.z)
        n.angle=n.root.rotation.y=n.post.angle
      }
    })
    boss.post.angle=facing(ring,front)
    if(spawn)boss.angle=boss.root.rotation.y=boss.post.angle
  }
  function start(){
    first=elapsed=0
    arrange(true)
  }
  function tick(dt){
    const guest=people[first]
    parcel.visible=false
    if(!available(boss)||range(boss.p,ring)>.2||!available(guest)||range(guest.p,front)>.2){
      elapsed=0
      return
    }
    elapsed+=dt
    const t=elapsed
    if(t>=3.8){
      first=(first+1)%people.length
      elapsed=0
      arrange(false)
      return
    }
    const extend=smoothstep(t,.78,1.67)
    const transfer=smoothstep(t,1.38,1.98)
    const receive=smoothstep(t,1.92,2.64)
    const lift=smoothstep(t,.04,.57),leave=1-smoothstep(t,3.13,3.78)
    offer(boss,lift*(1-smoothstep(t,1.95,2.73)),extend,from)
    offer(guest,smoothstep(t,.86,1.43)*leave,1-receive,to)
    parcel.position.lerpVectors(from,to,transfer)
    parcel.position.y+=.055*receive
    parcel.rotation.y=boss.post.angle+lerp(-.15,.15,transfer)
    parcel.scale.setScalar(.68*lift*leave)
    parcel.visible=t>.04
    parcel.userData.recipient=guest.i
  }
  return {start,tick,hide(){parcel.visible=false}}
}
