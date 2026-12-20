import {provoke} from './reactions.js'

export const begRadius=3.2
const shows={
  beg:{title:'두 손 모아 구걸 중',duration:4.2,radius:begRadius},
  dance:{title:'재롱 부리는 중',duration:3.84,radius:6.5}
}
const calm=n=>!n.hunting&&n.down<=0&&n.mad<=0&&!n.seat&&!n.chasing&&!n.provoked
const eligible=n=>calm(n)&&n.cool<=0

export function performances({hero,crowd,range,s,sound,msg,score,canSee=()=>true,aura}){
  const near=(n,r)=>range(n.p)<=r
  function start(type,yaw,helper){
    const info=shows[type]
    if(hero.act||!info)return
    const refused=type==='beg'&&!helper&&aura?.score===0
    let target
    if(type==='beg'){
      const locals=crowd.filter(n=>calm(n)&&near(n,info.radius)&&canSee(n)).sort((a,b)=>range(a.p)-range(b.p))
      target=helper||locals.find(eligible)||locals[0]
      if(!locals.includes(target))return msg('가까운 행인에게 구걸해 보세요.')
      hero.angle=Math.atan2(target.p.x-hero.p.x,target.p.z-hero.p.z)
      if(!helper&&!refused){
        if(provoke(target,aura?.score??30))return msg('“뭐야, 저리 가!”')
        if(target.cool>0)return msg('“아까 드렸잖아요!”')
      }
      target.engaged=info.duration
    }else hero.angle=yaw+.25
    hero.act={type,...info,yaw,target,elapsed:0,beat:-1}
    if(refused)hero.act.refusal='plead'
    if(helper){
      hero.act.help=true
      hero.act.title='“저 좀 도와주세요…”'
    }
  }
  function watching(n){
    const act=hero.act
    return !!act&&calm(n)&&(act.target?n===act.target:near(n,act.radius))
  }
  function tick(dt){
    const act=hero.act
    if(!act)return
    const {type,duration,target}=act
    if(act.refusal==='attack'){
      // The last 1.2 seconds of the begging clip stand the player back up.
      // Stay on the knees until a hit interrupts the clip or the attacker gives up.
      act.elapsed=Math.min(act.elapsed+dt,duration-1.2)
      if(!target.provoked){
        act.refusal='rise'
        act.title='일어나는 중'
      }
      return
    }
    if(act.refusal==='rise'){
      act.elapsed+=dt
      if(act.elapsed>=duration)cancel()
      return
    }
    if(target&&(!calm(target)||(!act.help&&!act.refusal&&target.cool>0)||!near(target,act.radius+.2)))return cancel()
    act.elapsed+=dt
    if(act.refusal==='plead'&&act.elapsed>=2.1){
      act.elapsed=2.1
      if(!provoke(target,aura.score))return cancel()
      act.refusal='attack'
      act.title='“뭐야, 저리 가!”'
      return
    }
    if(act.elapsed<duration){
      const beat=Math.floor(act.elapsed/.24)
      if(type==='dance'&&beat!==act.beat){
        act.beat=beat
        sound(beat%2?940:155,.115,.042,beat%2?670:47)
      }
      return
    }
    if(act.help){
      cancel()
      return {type:'help',target}
    }
    score?.(type)
    const donors=crowd.filter(n=>watching(n)&&canSee(n)&&eligible(n))
    let tips=0
    for(const n of donors){
      tips+=100*(1+Math.floor(Math.random()*(target?8:3)))
      n.cool=target?45:16
    }
    s.cash+=tips
    if(type==='beg')s.begged+=tips
    if(tips){
      sound(880,.34,.075,1320)
      msg((target?'“따뜻한 거 사 드세요.”':donors.length+'명이 팁을 줬어요!')+'　+'+tips.toLocaleString()+'원')
    }else msg('다른 행인 곁에서 다시 해 보세요.')
    cancel()
    return {type,count:donors.length}
  }
  function cancel(){
    if(hero.act?.target)hero.act.target.engaged=0
    hero.act=null
  }
  return {start,tick,cancel,watching,
    get attacker(){return hero.act?.refusal==='attack'?hero.act.target:null}
  }
}
