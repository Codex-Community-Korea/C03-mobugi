import {maxAura} from './rules.js'
import {wallFraction} from './layout.js'

const thresholds=[[0,.5],[1,1],[3,1.5],[5,2],[8,3],[12,5],[15,8],[17,15]]
export function audienceMultiplier(count){
  for(let i=1;i<thresholds.length;i++){
    const [a,m]=thresholds[i-1],[b,n]=thresholds[i]
    if(count<=b)return m+(n-m)*(Math.max(0,count)-a)/(b-a)
  }
  return 15
}

// Signed base points, surprise (0–1), display name. Inputs only score when the action succeeds.
export const actions={
  jump:[4,.22,'점프'],roof:[26,.83,'차 위 착지'],crouch:[2,.12,'웅크리기'],
  hit:[14,.7,'한 방'],miss:[-5,.35,'헛주먹'],
  beg:[-12,.54,'구걸'],
  clap:[8,.46,'박수']
}
const conditions=[['chase','추격',.75],['stage','무대',.5],['car','차 위',.8],['danger','위기',.6],['air','공중',.4]]
export function situation(state,surprise=1){
  let multiplier=1
  const labels=[]
  for(const [key,label,bonus] of conditions)if(state[key]){
    multiplier*=1+bonus*surprise
    labels.push(label)
  }
  return {multiplier,labels}
}
const freshness=[1,.5,.2,0]
const clamp=x=>Math.min(1,Math.max(0,x))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Sight from eye to upper body. Cars occlude a low target but can be seen over from above.
export function clearView(a,b,obstacles){
  const x=b.x-a.x,z=b.z-a.z,len=x*x+z*z
  if(len<1e-6)return true
  if(wallFraction(a,x,z)<1)return false
  for(const o of obstacles){
    const t=clamp(((o.x-a.x)*x+(o.z-a.z)*z)/len)
    if((a.x+t*x-o.x)**2+(a.z+t*z-o.z)**2>=o.r**2)continue
    if((a.y||0)+1.58+t*((b.y||0)-(a.y||0)-.35)<(o.height??Infinity))return false
  }
  return true
}
function facing(n,p){
  const x=p.x-n.p.x,z=p.z-n.p.z,yaw=n.gaze??n.root.rotation.y
  return (x*Math.sin(yaw)+z*Math.cos(yaw))/Math.max(.01,Math.hypot(x,z))
}
export function createAura(crowd,player,obstacles,{freeScoring=false}={}){
  const stale=new Map()
  // A larger crowd should not skip most of the wardrobe on the first song.
  const multiplier=()=>audienceMultiplier(watchers?Math.max(1,watchers*17/Math.max(17,crowd.length)):0)
  let total=0,now=0,watchers=0,hype=0,last=null,held=0,ended=false
  for(const [i,n] of crowd.entries()){
    n.interest=0;n.watching=false;n.attending=false;n.engaged=0
    n.curiosity=.84+((i*7)%17)*.02
  }
  function freshnessAt(type){
    const record=stale.get(type)
    if(!record)return 1
    // One repetition fades every eight seconds out of the spotlight.
    const recovered=Math.floor(Math.max(0,now-record.time)/8)+record.variety
    return freshness[Math.max(0,record.repeats-recovered)]
  }
  function remember(type){
    const fresh=freshnessAt(type)
    for(const [other,r] of stale)if(other!==type&&fresh>0)r.variety=Math.min(3,r.variety+1)
    stale.set(type,{time:now,repeats:Math.min(3,freshness.indexOf(fresh)+1),variety:0})
    return fresh
  }
  function visible(n){
    return n.down<=0&&distance(n.p,player)<=16&&clearView(n.p,player,obstacles)
  }
  function excite(type,fresh=freshnessAt(type)){
    if(!freeScoring||!actions[type])return
    const intensity=actions[type][1]*fresh
    if(!intensity)return
    for(const n of crowd){
      const d=distance(n.p,player)
      if(d>4+intensity*12||!visible(n))continue
      // Nearby noise can make someone turn. They count only after looking.
      const notice=facing(n,player)>.2?1:.64
      n.interest=clamp(n.interest+intensity*n.curiosity*notice*(1.35-d*.041))
    }
  }
  function measure(){
    watchers=0
    let energy=0
    for(const n of crowd){
      n.watching=n.interest>=.15&&facing(n,player)>.82&&visible(n)
      if(n.watching){watchers++;energy+=n.interest}
    }
    hype=watchers?clamp(energy/watchers*(.65+.35*watchers/Math.max(17,crowd.length))):0
  }
  // All sources, including passive points and one-off quest rewards, share the cap.
  function add(points){
    if(ended)return 0
    const remaining=maxAura-total
    // Set the endpoint exactly, even when the starting score is a negative fraction.
    total=points>=remaining?maxAura:total+points
    return Math.min(points,remaining)
  }
  function award(type,state){
    if(ended||!actions[type])return
    measure()
    const [base,surprise,label]=actions[type],fresh=remember(type)
    const context=situation(state,surprise),audience=multiplier()
    // The story still needs spectators and tips. Only classic mode pays for free play.
    const points=freeScoring?add(base*audience*context.multiplier*fresh):0
    last={type,label,base,points,fresh,audience,context,until:now+1.85}
    excite(type,fresh)
    return last
  }
  function rate(){return freeScoring?2*hype*multiplier():0}
  function tick(dt,performing){
    if(ended&&freeScoring)return
    now+=dt
    const active=crowd.filter(n=>n.watching&&n.interest>.38&&visible(n))
    const boost=actions[performing]?freshnessAt(performing)*actions[performing][1]:0
    for(const n of crowd){
      const d=distance(n.p,player),clear=visible(n)
      n.engaged=Math.max(0,n.engaged-dt)
      if(!freeScoring){
        n.attending=clear&&n.engaged>0
        n.interest=n.attending?1:0
        continue
      }
      const neighbors=clear&&n.interest<.36?active.filter(a=>a!==n&&distance(a.p,n.p)<5.5&&clearView(a.p,n.p,obstacles)).length:0
      const attraction=boost&&clear&&d<4+boost*12?boost*(1-d/20)*.56:0
      const influence=Math.min(.54,neighbors*.23)
      n.interest=clamp(n.interest+dt*((attraction+influence)*n.curiosity-(clear?.095:.39)))
      if(clear&&n.hunting)n.interest=Math.max(n.interest,.18)
      n.attending=clear&&n.engaged>0
    }
    measure()
    if(!freeScoring||!watchers){held=0;return}
    held+=dt
    const seconds=Math.floor(held)
    held-=seconds
    add(seconds*rate())
  }
  return {tick,award,excite,freshnessAt,reward:add,freeScoring,
    reset(){
      total=held=hype=watchers=0
      stale.clear()
      last=null
      ended=false
      for(const n of crowd){n.engaged=n.interest=0;n.watching=n.attending=false}
    },
    end(){ended=true;last=null},
    get perSecond(){return ended?0:rate()},
    get score(){return total},get watchers(){return watchers},get hype(){return hype},
    get multiplier(){return multiplier()},get recent(){return last?.until>now?last:null}}
}
