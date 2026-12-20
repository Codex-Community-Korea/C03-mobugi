const shows={
  beg:{title:'두 손 모아 구걸 중',duration:4.2,radius:3.2},
  dance:{title:'재롱 부리는 중',duration:3.84,radius:6.5},
  busk:{title:'기타 버스킹',duration:4.8,radius:9}
}
const chords=[[48,55,64],[43,55,59],[45,52,60],[41,53,57],[43,50,59],[48,55,64]]
const melody=[76,79,84,79, 83,79,74,71, 72,76,81,79, 77,81,84,81, 79,74,77,83, 84,79,76,72]
const hz=note=>440*2**((note-69)/12)
const calm=n=>!n.hunting&&n.down<=0&&n.mad<=0&&!n.seat
const eligible=n=>calm(n)&&n.cool<=0

export function performances({hero,crowd,range,s,sound,msg,score,canSee=()=>true}){
  const near=(n,r)=>range(n.p)<=r
  function start(type,yaw,target){
    if(hero.act)return
    const info=shows[type]
    if(type==='beg'){
      const locals=crowd.filter(n=>calm(n)&&near(n,info.radius)).sort((a,b)=>range(a.p)-range(b.p))
      target??=locals.find(eligible)||locals[0]
      if(!target||!calm(target))return msg('차분한 행인 곁에서 구걸해 보세요.')
      if(target.cool>0)return msg('“아까 드렸잖아요!”')
      hero.angle=Math.atan2(target.p.x-hero.p.x,target.p.z-hero.p.z)
    }else hero.angle=yaw+.25
    hero.act={type,...info,target,elapsed:0,beat:-1}
  }
  function watching(n){
    const act=hero.act
    return !!act&&calm(n)&&(act.target?n===act.target:near(n,act.radius))
  }
  function tick(dt){
    const act=hero.act
    if(!act)return
    const {type,duration,target}=act
    if(target&&(!eligible(target)||!near(target,act.radius+.2)))return cancel()
    act.elapsed+=dt
    const audience=crowd.filter(n=>watching(n)&&canSee(n))
    act.count=audience.length
    if(act.elapsed<duration){
      const beat=Math.floor(act.elapsed/(type==='dance'?.24:.2))
      if(beat!==act.beat){
        act.beat=beat
        if(type==='busk'){
          if(beat%4===0)for(const pitch of chords[beat/4])sound(hz(pitch),.88,.048,undefined,true)
          sound(hz(melody[beat]),.41,.068,undefined,true)
          sound(hz(melody[beat]+12),.12,.015)
        }else if(type==='dance'){
          sound(beat%2?940:155,.115,.042,beat%2?670:47)
        }
      }
      return
    }
    score?.(type)
    const donors=audience.filter(eligible)
    let tips=0
    for(const n of donors){
      tips+=100*(1+Math.floor(Math.random()*(target?8:type==='busk'?5:3)))
      n.cool=target?45:16
    }
    s.cash+=tips
    if(tips){
      sound(880,.34,.075,1320)
      msg((target?'“따뜻한 거 사 드세요.”':donors.length+'명이 팁을 줬어요!')+'　+'+tips.toLocaleString()+'원')
    }else msg(audience.length?'“앵콜!”　다른 관객도 찾아보세요.':'사람이 많은 곳에서 다시 해 보세요.')
    cancel()
  }
  function cancel(){hero.act=null}
  return {start,tick,cancel,watching}
}
