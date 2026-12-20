import {talkThreshold} from './rules.js'

// The first two extensions in the boxing clip, in seconds at the in-game speed.
const blows=[.33,.55]
export function provoke(n,aura){
  if(aura>=talkThreshold||n.down>0)return false
  // Decide at the moment of speaking. Passive audience points can arrive mid-swing.
  if(aura>=0)n.provoked=3
  n.mad=0
  return true
}

// Called once per pedestrian per simulation step. A conversation provokes one
// combination. A negative score keeps the whole crowd coming until it recovers.
export function react(n,aura,dt,distance,reachable){
  n.rest=Math.max(0,(n.rest||0)-dt)
  n.provoked=n.down>0||aura<0?0:Math.max(0,(n.provoked||0)-dt)
  const retaliating=n.type==='관장'&&n.mad>0
  n.hunting=n.down<=0&&(aura<0||n.provoked>0||retaliating)
  if(!n.hunting){
    n.act=null
    n.pursuit=null
    return false
  }
  if(!n.act&&distance<.94&&reachable&&!n.rest){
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

export function punchPose(n){
  for(let i=0;i<2;i++){
    const extension=Math.max(0,1-Math.abs(n.act.elapsed-blows[i])/.16)
    n.arms[i].rotation.x=-.83-.85*extension
  }
}
