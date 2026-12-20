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
  throw:[6,.41,'던지기'],hit:[14,.7,'한 방'],aim:[20,.78,'눈덩이 명중'],
  miss:[-5,.35,'헛주먹'],sell:[3,.17,'빈 병 판매'],
  dance:[36,.87,'재롱'],busk:[48,1,'버스킹'],beg:[-12,.54,'구걸'],
  clap:[8,.46,'박수'],theft:[23,.92,'봉투 챙기기'],return:[16,.57,'돌려주기']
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
export function createAura(crowd,player,obstacles){
  const stale=new Map()
  let total=0,now=0,watchers=0,hype=0,last=null,held=0,ended=false
  for(const [i,n] of crowd.entries()){
    n.interest=0;n.watching=false;n.attending=false;n.nearby=false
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
    hype=watchers?clamp(energy/watchers*(.65+.35*watchers/17)):0
  }
  function award(type,state){
    if(ended)return
    measure()
    const [base,surprise,label]=actions[type],fresh=remember(type)
    const context=situation(state,surprise),audience=audienceMultiplier(watchers)
    const points=base*audience*context.multiplier*fresh
    total+=points
    last={type,label,base,points,fresh,audience,context,until:now+1.85}
    excite(type,fresh)
    return last
  }
  function rate(){return 2*hype*audienceMultiplier(watchers)}
  function tick(dt,performing){
    if(ended)return
    now+=dt
    const active=crowd.filter(n=>n.watching&&n.interest>.38&&visible(n))
    const boost=performing?freshnessAt(performing)*actions[performing][1]:0
    for(const n of crowd){
      const d=distance(n.p,player),clear=visible(n)
      // A close pass catches their eye once. Standing still lets interest fade.
      if(clear&&d<2.4&&!n.nearby){
        n.interest=Math.max(n.interest,.38*n.curiosity)
        n.nearby=true
      }else if(d>3||!clear)n.nearby=false
      const neighbors=clear&&n.interest<.36?active.filter(a=>a!==n&&distance(a.p,n.p)<5.5&&clearView(a.p,n.p,obstacles)).length:0
      const attraction=boost&&clear&&d<4+boost*12?boost*(1-d/20)*.56:0
      const influence=Math.min(.54,neighbors*.23)
      n.interest=clamp(n.interest+dt*((attraction+influence)*n.curiosity-(clear?.095:.39)))
      if(clear&&n.hunting)n.interest=Math.max(n.interest,.18)
      n.attending=clear&&n.interest>=.15
    }
    measure()
    if(!watchers){held=0;return}
    held+=dt
    while(held>=1){
      held--
      total+=rate()
    }
  }
  return {tick,award,excite,freshnessAt,
    end(){ended=true;last=null},
    get perSecond(){return ended?0:rate()},
    get score(){return total},get watchers(){return watchers},get hype(){return hype},
    get multiplier(){return audienceMultiplier(watchers)},get recent(){return last?.until>now?last:null}}
}
