import {T,cam} from './world.js'

// Seat order is also the order of replies. Each circle keeps its own rhythm.
const circles=[
  [[0,2,11],['장갑 한 짝 못 봤어?','지금 끼고 있잖아.','아까부터 찾더라.','아, 맞다!','손 시렵다며?','내 장갑도 찾아 줘.']],
  [[3,1,12],['찐빵 먹으러 갈래?','난 슈크림!','팥이 최고지.','그럼 반반 살까?','내가 사 올게.','뜨거울 때 먹자!']],
  [[7,14,16],['벌써 몇 시야?','아직 아홉 시야.','오늘은 밤새자!']],
  [[4,5],['첫눈 때 기억나?','우리 둘 다 넘어졌지.']],
  [[6,13],['트리 앞에서 찍자.','나도 같이 찍어!']],
  [[9,10],['목도리 예쁘다!','어제 직접 떴어.']],
  [[8,15],['저기 별 보이지?','트리 꼭대기?']]
]
const {smoothstep}=T.MathUtils
const q=new T.Quaternion(),world=new T.Quaternion(),euler=new T.Euler()
const v=new T.Vector3(),axis=new T.Vector3(),desired=new T.Vector3()
const bearing=(a,b)=>Math.atan2(b.p.x-a.p.x,b.p.z-a.p.z)
function pointBone(bone,x,y,z,yaw,weight){
  bone.getWorldQuaternion(world)
  axis.set(0,1,0).applyQuaternion(world)
  desired.set(x,y,z).normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
  q.setFromUnitVectors(axis,desired).multiply(world)
  bone.parent.getWorldQuaternion(world)
  bone.quaternion.slerp(world.invert().multiply(q),weight)
}
function converse(n,other,t,voice,dt){
  const yaw=bearing(n,other)
  const sway=Math.sin(t*5+n.i),nod=Math.sin(t*8+n.i)
  const bodyYaw=yaw+.16*Math.sin(t*1.7+n.i)
  n.angle=T.MathUtils.damp(n.angle,n.angle+Math.atan2(Math.sin(bodyYaw-n.angle),Math.cos(bodyYaw-n.angle)),8,dt)
  n.animate?.(dt,0,false)
  n.root.rotation.y=n.angle
  const side=n.i%2?1:-1
  if(n.joints){
    const j=n.joints,arm=side>0?'Left':'Right'
    j.Spine.rotation.x+=.04+.05*voice*sway
    j.Head.parent.getWorldQuaternion(world)
    q.setFromEuler(euler.set(.05+nod*(voice?.045:.10),yaw,.054*sway,'YXZ'))
    j.Head.quaternion.copy(world.invert().multiply(q))
    if(voice){
      pointBone(j[arm+'Arm'],side*.25,-.84,.38+.15*sway,yaw,voice)
      pointBone(j[arm+'ForeArm'],side*(.09+.33*sway),.25+.42*nod,1,yaw,voice)
    }
  }else{
    n.body.rotation.x=.025+.032*nod
    n.arms[0].rotation.x=side<0?-voice*(1.1+.4*sway):0
    n.arms[1].rotation.x=side>0?-voice*(1.1+.4*sway):0
  }
}

// Short voiced syllables through two moving vowel formants, mixed as distant chatter.
function murmur(audio,bus,n,pan,volume){
  const now=audio.currentTime,voice=audio.createOscillator(),gain=audio.createGain()
  const stereo=audio.createStereoPanner()
  stereo.pan.value=pan
  voice.type='sawtooth'
  const pitch=103+(n.i*41)%94,tone=Math.random()
  voice.frequency.setValueAtTime(pitch*(.91+.32*tone),now)
  voice.frequency.linearRampToValueAtTime(pitch*(1.12-.27*tone),now+.17)
  for(const [low,high] of [[345,790],[1050,2100]]){
    const vowel=audio.createBiquadFilter()
    vowel.type='bandpass';vowel.Q.value=4
    vowel.frequency.value=low+(high-low)*Math.random()
    voice.connect(vowel).connect(gain)
  }
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(volume,now+.037)
  gain.gain.linearRampToValueAtTime(0,now+.18)
  gain.connect(stereo).connect(bus)
  voice.start(now);voice.stop(now+.19)
}

export function smalltalk(crowd,overlay,getAudio){
  const groups=circles.map(([ids,lines],i)=>{
    const people=ids.map(id=>crowd[id])
    for(const [k,n] of people.entries())n.angle=n.root.rotation.y=bearing(n,people[k?0:1])
    return {people,lines,period:2.24+(i*.31)%.65,start:(i*.79)%2,next:0}
  })
  const bubbles=[0,1].map(()=>{
    const el=document.createElement('span')
    el.className='smalltalk'
    overlay.append(el)
    return el
  })
  let bus
  function quiet(){
    bus?.disconnect()
    bus=null
  }
  function tick(t,dt){
    const audio=getAudio()
    if(audio&&!bus){bus=audio.createGain();bus.connect(audio.destination)}
    cam.updateMatrixWorld()
    const used=[]
    for(const g of groups){
      const {period,people,lines}=g
      const turn=Math.floor((t+g.start)/period),age=(t+g.start)%period
      const speaker=people[turn%people.length],listener=people[(turn+1)%people.length]
      const voice=smoothstep(age,0,.22)*smoothstep(period-age,.15,.46)
      for(const n of people)converse(n,n===speaker?listener:speaker,t,n===speaker?voice:0,dt)
      v.copy(speaker.p);v.y=2.03
      const distance=v.distanceTo(cam.position)
      v.project(cam)
      if(bus&&voice>.1&&t>=g.next){
        murmur(audio,bus,speaker,T.MathUtils.clamp(v.x,-.85,.85),voice*.042/(1+.12*distance*distance))
        g.next=t+.125+.09*Math.random()
      }
      // Keep the snowman's face, title and controls clear, even while looking around.
      if(!voice||used.length>=(cam.aspect<.8?1:2)||v.z>1||v.z<0||distance>6)continue
      const portrait=cam.aspect<.8
      const margin=portrait?57:83
      const anchor=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
      const x=portrait?T.MathUtils.clamp(anchor,margin,innerWidth-margin):anchor
      if(x<margin||x>innerWidth-margin||anchor<0||anchor>innerWidth||y<46||y>innerHeight*.67||
        (x<innerWidth*.30&&y<innerHeight*.16+34)||Math.abs(v.x)<(portrait?.50:.29)||
        used.some(p=>Math.abs(x-p.x)<margin*2&&Math.abs(y-p.y)<55))continue
      const el=bubbles[used.length]
      const line=lines[turn%lines.length]
      if(el.textContent!==line)el.textContent=line
      el.hidden=false
      el.style.setProperty('--tail',T.MathUtils.clamp(anchor-x,-24,24)+'px')
      el.style.opacity=voice
      el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)'
      used.push({x,y})
    }
    for(let i=used.length;i<bubbles.length;i++)bubbles[i].hidden=true
  }
  function stop(){quiet();for(const el of bubbles)el.remove()}
  return {tick,quiet,stop}
}
