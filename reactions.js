import {talkThreshold} from './rules.js'
import {MathUtils} from 'three'

const blows=[.33,.55]
export const duelWindup=.10,duelFlinch=.22
export function provoke(n,aura){
  if(aura>=talkThreshold||n.down>0)return false
  n.provoked=3
  n.mad=0
  return true
}
export function retaliate(n,weak){
  if(n.act?.type==='busk')n.act=null
  n.mad=8
  n.provoked=0
  if(weak){
    // Repeated jabs must not keep restarting the counterattack.
    if(!n.act&&!n.flinch)n.flinch=.28
  }else n.act=null
}
export function react(n,aura,dt,distance,reachable,jarChase=false){
  n.rest=Math.max(0,(n.rest||0)-dt)
  n.provoked=n.down>0||aura<0?0:Math.max(0,(n.provoked||0)-dt)
  const hostile=aura<0||n.provoked>0||n.mad>0||!!n.duelist
  n.hunting=n.down<=0&&(jarChase?!!n.chasing:hostile)
  if(!n.hunting){
    if(n.act?.type==='combo')n.act=null
    n.pursuit=null
    return false
  }
  if(n.act?.type==='busk')n.act=null
  if(n.chasing||n.flinch>0)return false
  if(!n.act&&distance<1.06&&reachable&&!n.rest){
    n.act={type:'combo',duration:1.76,elapsed:0}
  }
  if(!n.act)return false
  const previous=n.act.elapsed
  n.act.elapsed+=dt
  if(n.act.elapsed>=.94){
    n.act=null
    n.provoked=n.mad=0
    n.rest=.7+n.i%4*.12
    return false
  }
  return reachable&&distance<1.34&&blows.some(t=>previous<t&&n.act.elapsed>=t)
}

export function punchPose(n,kneeling=false){
  for(let i=0;i<2;i++){
    const extension=Math.max(0,1-Math.abs(n.act.elapsed-blows[i])/.16)
    n.arms[i].rotation.x=-.83-(kneeling?.45:.85)*extension
    n.arms[i].rotation.z=kneeling?(i?-1:1)*.46*extension:0
  }
}

export function flinchPose(n,dt){
  n.flinch=Math.max(0,n.flinch-dt)
  const j=n.joints
  if(!n.duelist){
    const torso=j?.Spine||n.body
    torso.rotation.x-=.14*Math.sin(Math.PI*n.flinch/.28)
    return
  }
  // The punch pauses during hit stun. Recoil over that pose, then resume it.
  const t=duelFlinch-n.flinch
  if(t<=duelWindup||!n.hitSide)return
  const pulse=peak=>MathUtils.smoothstep(t,duelWindup,peak)*(1-MathUtils.smoothstep(t,peak,duelFlinch))
  const snap=pulse(.151),brace=pulse(.17),turn=n.hitSide*snap
  if(j){
    j.Spine.rotateX(-.50*snap+.15*brace)
    j.Spine.rotateZ(.27*turn)
    j.Spine.rotateY(.40*turn)
    j.Neck.rotateX(-.19*snap)
    j.Head.rotateY(-.40*turn)
    j.Head.rotateX(-.24*snap+.17*brace)
    j.Hips.position.y-=3*brace
    for(const side of ['Left','Right']){
      const sign=side==='Left'?1:-1
      j[side+'UpLeg'].rotation.x+=.066*brace
      j[side+'Leg'].rotation.x-=.132*brace
      j[side+'Foot'].rotation.x+=.066*brace
      j[side+'Arm'].rotation.x+=.47*brace
      j[side+'ForeArm'].rotation.z-=sign*.66*brace
    }
  }else{
    n.body.rotation.x=-.34*snap+.10*brace
    n.body.rotation.z=.16*turn
    n.body.position.y-=.83*(1-Math.cos(n.body.rotation.x)*Math.cos(n.body.rotation.z))*2
    for(let i=0;i<2;i++){
      const sign=i?1:-1
      n.legs[i].rotation.x=-2*n.body.rotation.x+sign*.13*brace
      n.legs[i].rotation.z=-2*n.body.rotation.z
      n.arms[i].rotation.x-=.72*brace
      n.arms[i].rotation.z+=sign*.81*snap
    }
  }
}
