import {provoke} from './reactions.js'

export const begRadius=3.2
const plea={title:'두 손 모아 구걸 중',duration:4.2,radius:begRadius}
const calm=n=>!n.hunting&&n.down<=0&&n.mad<=0&&!n.seat&&!n.chasing&&!n.provoked
const eligible=n=>calm(n)&&n.cool<=0

export function performances({hero,crowd,range,s,sound,msg,score,canSee=()=>true,aura}){
  const near=(n,r)=>range(n.p)<=r
  function start(type,yaw,helper){
    if(hero.act||type!=='beg')return
    const refused=!helper&&aura?.score===0
    const locals=crowd.filter(n=>calm(n)&&near(n,begRadius)&&canSee(n)).sort((a,b)=>range(a.p)-range(b.p))
    const target=helper||locals.find(eligible)||locals[0]
    if(!locals.includes(target))return msg('가까운 행인에게 구걸해 보세요.')
    hero.angle=Math.atan2(target.p.x-hero.p.x,target.p.z-hero.p.z)
    if(!helper&&!refused){
      if(provoke(target,aura?.score??30))return msg('“뭐야, 저리 가!”',1.9,target)
      if(target.cool>0)return msg('“아까 드렸잖아요!”',1.9,target)
    }
    target.engaged=plea.duration
    hero.act={type,...plea,yaw,target,elapsed:0}
    if(refused)hero.act.refusal='plead'
    if(helper){
      hero.act.help=true
      hero.act.title='“저 좀 도와주세요…”'
    }
  }
  function watching(n){
    const act=hero.act
    return act?.target===n&&calm(n)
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
    if(act.elapsed<duration)return
    if(act.help){
      cancel()
      return {type:'help',target}
    }
    score?.(type)
    const donated=eligible(target)&&canSee(target)
    if(donated){
      const tips=100*(1+Math.floor(Math.random()*8))
      target.cool=45
      s.cash+=tips
      s.begged+=tips
      sound(880,.34,.075,1320)
      msg('“따뜻한 거 사 드세요.”　+'+tips.toLocaleString()+'원',1.9,target)
    }else msg('다른 행인 곁에서 다시 해 보세요.')
    cancel()
    return {type,count:Number(donated)}
  }
  function cancel(){
    if(hero.act?.target)hero.act.target.engaged=0
    hero.act=null
  }
  return {start,tick,cancel,watching,
    get attacker(){return hero.act?.refusal==='attack'?hero.act.target:null}
  }
}
