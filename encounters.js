import {T,scene,cam,group,part,halos} from './world.js'
import {evening,eventClock} from './event-deck.js'
import {people,concertLine} from './stories.js'

const $=id=>document.getElementById(id)
const gold=0xffca54, night=0x1b2030
const sphere=new T.SphereGeometry(1,16,12)
function makeProps(){
  const envelope=group()
  part(envelope,0,0,0,.66,.37,.075,0xffedbd)
  part(envelope,0,0,0,.14,.14,.083,0xe5323c).rotation.z=.78
  const snowman=group()
  for(const [y,r] of [[.46,.51],[1.07,.37],[1.56,.29]])part(snowman,0,y,0,r,r,r,0xfff7dd,sphere,true)
  part(snowman,0,1.37,0,.34,.14,.34,0xc6363b,new T.CylinderGeometry(1,1,1,18))
  part(snowman,0,1.84,0,.36,.06,.36,gold,new T.CylinderGeometry(1,1,1,18),true)
  part(snowman,0,1.96,0,.22,.23,.22,gold,new T.CylinderGeometry(1,1,1,18),true)
  for(const x of [-.1,.1])part(snowman,x,1.61,.263,.032,.032,.032,night,sphere)
  part(snowman,0,1.54,.35,.062,.26,.062,0xfc6422,new T.ConeGeometry(1,1,12)).rotation.x=1.57
  const tape=group()
  part(tape,0,0,0,.38,.23,.045,night)
  part(tape,0,.02,0,.33,.13,.055,0xff9c55)
  for(const x of [-.08,.08])part(tape,x,.02,0,.035,.035,.035,night,sphere)
  const stage=group()
  part(stage,0,.127,0,4.65,.25,1.65,0x432236)
  part(stage,0,.216,.84,4.65,.046,.046,gold,undefined,true)
  const light=new T.PointLight(0xffce99,16,6)
  light.position.set(0,2.92,1.23);stage.add(light)
  stage.position.set(0,0,4.4)
  for(const x of [-1.8,1.8]){
    part(stage,x,.54,0,.67,1.08,.52,night)
    for(const [y,r] of [[.38,.25],[.84,.13]])part(stage,x,y,.27,r,r,.04,0x394158,sphere)
  }
  for(const x of [-.55,.55]){
    part(stage,x,1.02,.15,.027,1.56,.027,night)
    part(stage,x,1.8,.15,.07,.069,.15,0xb6ad99,sphere)
  }
  const lamps=[]
  for(let j=0;j<15;j++)lamps.push(part(stage,(j-7)*.26,.31,.72,.058,.058,.058,j%2?gold:0xff5244,sphere,true))
  for(const p of [tape,snowman,envelope,stage])p.visible=false
  return {tape,snowman,envelope,stage,lamps}
}

export function encounters({crowd,cats,s,msg,sound,range,player,stock,alarm}){
  const plan=evening('santa',['worker','cop','neighbor','baker'],'singer',4)
  const clock=eventClock(plan,3,213)
  const {tape,snowman,envelope,stage,lamps}=makeProps()
  const projection=new T.Vector3()
  const marker=$('waypoint'),panel=$('episode'),beat=$('beat')
  const customer=[6,9,11],beacons=[[0,8],[-6,-2],[7,-3],[1,-9]]
  const friendly=()=>clock.log.filter(e=>e.kind==='friend')
  const remembered=new Map()
  const actor=()=>crowd[people[clock.current.id].actor]
  const near=p=>range(p)<2.65
  let now=0,show=false,beatNumber=-1,tone=-1
  const touch=matchMedia('(pointer:coarse)').matches
  const use=touch?'사용':'E',talk=touch?'대화':'F'
  function hide(){
    panel.hidden=marker.hidden=beat.hidden=true
    tape.visible=snowman.visible=envelope.visible=false
    for(const n of crowd)n.storyWait=false
  }
  function finish(kind,line,again,amount=0){
    const {id}=clock.current,person=people[id]
    const record={kind,again:again||person.again}
    remembered.set(actor(),record)
    clock.resolve(record)
    hide()
    s.cash+=amount
    sound(kind==='friend'?660:190,.44,.08,kind==='friend'?990:80)
    msg((line||person.success)+(amount?'　+'+amount+'원':''),3.6)
  }
  function focus(){
    const e=clock.current
    if(!e.stage)return actor().p
    switch(e.id){
      case 'santa':return crowd[14].p
      case 'baker':return crowd[customer[e.progress]].p
      case 'worker':return envelope.position
      case 'cop':return snowman.position
      case 'neighbor':return cats[e.cat].position
      default:return actor().p
    }
  }
  function begin(){
    const e=clock.current
    e.stage=1;e.progress=0;e.started=now
    const n=actor()
    if(e.id==='worker'){
      envelope.visible=true
      envelope.position.set(Math.random()<.5?-3.5:3.5,.6,12.2)
    }
    if(e.id==='neighbor'){
      e.cat=Math.floor(Math.random()*cats.length)
      tape.visible=true
    }
    if(e.id==='cop'){
      e.targets=beacons.map(([x,z])=>({x,z})).sort((a,b)=>range(a)-range(b))
      snowman.visible=true
      snowman.position.set(e.targets[0].x,0,e.targets[0].z)
    }
    if(e.id==='singer')n.storyWait=true
    sound(580,.19,.07,870)
    msg(e.id==='singer'&&remembered.get(crowd[7])?.kind==='friend'?'“설마 저분… 엄마가 맨날 듣던 그분이에요?”':people[e.id].goal,2.6)
  }
  function label(){
    const e=clock.current
    if(!e||!near(focus()))return ''
    if(!e.stage)return actor().down>0?'':talk+'  '+people[e.id].ask
    switch(e.id){
      case 'santa':return talk+'  민수의 선물 전달'
      case 'worker':return use+'  돌려주기　'+talk+'  1,500원 챙기기'
      case 'neighbor':return use+'  테이프 돌려받기'
      case 'singer':return use+'  박수'
      default:return ''
    }
  }
  // Only consume an input if the matching contextual action is on screen.
  function input(code){
    const e=clock.current
    if(!label())return false
    if(!e.stage){
      if(code!=='KeyF')return false
      begin();return true
    }
    if(e.id==='worker'){
      if(code==='KeyF'){
        alarm()
        finish('theft','지갑 속 사진 한 장이 눈 위에 떨어졌다. 수배 상승','“그 봉투… 어디서 났어요?”',1500)
      }else finish('friend',null,null,300)
      return true
    }
    if(e.id==='santa'&&code==='KeyF'){
      s.gifts++;s.heat=Math.max(0,s.heat-2)
      finish('friend',null,null,400);return true
    }
    if(e.id==='neighbor'&&code==='KeyE'){
      cats[e.cat].follow=true
      finish('friend');return true
    }
    if(e.id==='singer'&&code==='KeyE'){
      const count=(now-e.started)/1.25
      if(Math.abs(count%1-.5)<.21&&beatNumber!==Math.floor(count)){
        beatNumber=Math.floor(count);e.progress++;sound(590+120*e.progress,.21,.08)
        if(e.progress===3)finish('friend')
      }else sound(140,.07,.04)
      return true
    }
    return false
  }
  function hit(n){
    if(clock.current&&n===actor()){
      finish('hurt',people[clock.current.id].hurt,'“또 왔어요? 이번엔 얘기로 해요.”')
    }else if(remembered.has(n)){
      remembered.set(n,{kind:'hurt',again:'“아까는 고마웠는데… 왜 그래요?”'})
    }
  }
  function onSnowball(a){
    const e=clock.current
    if(!snowman.visible||!a.thrown||a.name!=='눈덩이'||range(a.p,snowman.position)>.72||a.p.y>2.14||a.p.y<0)return false
    sound(950,.29,.07,270)
    if(++e.progress===2){
      s.heat=Math.max(0,s.heat-2);finish('friend')
    }else{
      const next=e.targets[1]
      snowman.position.set(next.x,0,next.z)
      msg('“오, 잘하는데요? 한 번 더!”')
    }
    return true
  }
  function point(p,height){
    projection.set(p.x,height,p.z).project(cam)
    const dx=p.x-cam.position.x,dz=p.z-cam.position.z
    const angle=Math.atan2(-dx,-dz)-cam.rotation.y
    const behind=projection.z>1||projection.z< -1
    const off=behind||Math.abs(projection.x)>.9
    const side=-Math.sin(angle)>=0?1:-1
    const x=off?side*.84:projection.x,y=off?0:T.MathUtils.clamp(projection.y,-.48,.53)
    marker.style.left=(50+45*x)+'%'
    marker.style.top=(50-48*y)+'%'
    marker.textContent=(off?(side===1?'▶ ':'◀ '):'◆ ')+Math.round(range(p))+'m'
    marker.hidden=near(p)&&!off&&!!label()
  }
  function tick(time){
    now=time
    if(clock.advance(time)){
      hide()
      if(clock.current){
        sound(784,.36,.05)
        const e=clock.current
        $('person').textContent=people[e.id].who
        $('eventName').textContent=people[e.id].title
      }
    }
    const e=clock.current
    if(!e)return concert(time)
    const data=people[e.id],p=focus(),n=actor()
    n.storyWait=!e.stage||e.id==='singer'
    if(n.storyWait&&range(n.p)<7)n.angle=Math.atan2(player.x-n.p.x,player.z-n.p.z)
    panel.hidden=false
    $('remaining').textContent=Math.ceil(e.until-time)+'초'
    let line=e.stage?data.goal:'“'+data.intro+'”'
    if(e.stage){
      if(e.id==='worker'){
        envelope.rotation.y=Math.atan2(cam.position.x-p.x,cam.position.z-p.z)
        envelope.position.y=.61+Math.sin(time*3)*.11
      }
      if(e.id==='cop'){
        snowman.rotation.y=Math.atan2(cam.position.x-p.x,cam.position.z-p.z)
        line=(touch?'던지기':'빈손 우클릭')+' · 눈사람 맞히기 '+e.progress+'/2'
      }
      if(e.id==='baker'){
        if(range(p)<1.85){
          crowd[customer[e.progress]].queue={x:-9+e.progress,z:9.62,until:time+16}
          sound(520+e.progress*140,.22,.06)
          if(++e.progress===3){
            stock();finish('friend',null,null,500);return
          }
          msg('“어? 아직 가게 열었어요?”')
        }
        line=data.goal+' '+e.progress+'/3'
      }
      if(e.id==='neighbor'){
        tape.position.set(p.x,p.y+.95,p.z)
        tape.rotation.y=Math.atan2(cam.position.x-p.x,cam.position.z-p.z)
      }
      if(e.id==='singer'){
        beat.hidden=false
        const f=((time-e.started)/1.25)%1
        $('pulse').style.left=f*100+'%'
        line=data.goal+' '+e.progress+'/3'
      }
    }
    $('request').textContent=line
    point(focus(),e.stage&&e.id==='worker'?1.13:e.stage&&e.id==='neighbor'?1.35:2.38)
  }
  function concert(time){
    if(time<213||time>=240)return
    if(!show){
      stage.visible=show=true
      const friends=friendly()
      const duet=friends.some(e=>e.id==='neighbor')
      const band=[crowd[3],...(duet?[crowd[7]]:[]),...friends.filter(e=>!['neighbor','singer'].includes(e.id)).map(e=>crowd[people[e.id].actor])]
      let guest=0
      for(const n of band){
        if(n.i===3||n.i===7){
          n.seat={x:n.i===3?-.55:.55,z:4.19,performer:true}
        }else{
          const side=guest%2===0?-1:1
          n.seat={x:side*(2.74+Math.floor(guest/2)*.97),z:6.6+Math.floor(guest/2)*.52}
          guest++
        }
      }
      $('person').textContent='중앙 트리 앞'
      $('eventName').textContent=duet?'20년 만의 듀엣':'수아의 첫 무대'
      $('request').textContent=friends.length?friends.map(e=>people[e.id].credit).join(' · '):'“관객 한 명만 있어도 노래할게요.”'
      msg('마이크가 켜졌다. “하나, 둘… 들리세요?”',3)
    }
    panel.hidden=false
    $('remaining').textContent=Math.ceil(240-time)+'초'
    if(range(stage.position)>6)point(stage.position,2.8)
    else marker.hidden=true
    const i=Math.floor((time-213)/.45)
    lamps.forEach((lamp,j)=>lamp.scale.setScalar(.07+.03*Math.cos(j+i)))
    if(i!==tone&&time<236){
      tone=i
      const note=[0,4,7,11,9,7,4,2,0,2,4,7,4,2,0,-5][i%16]
      sound(392*2**(note/12),.8,.045)
      if(crowd[7].seat)sound(196*2**(note/12),.95,.05)
      if(crowd[0].seat&&i%4===0)sound(1568,.84,.025)
      if(crowd[14].seat&&i%8===4)sound(1046,.3,.022)
      halos.material.opacity=.58+.1*(i%2)
    }
  }
  function end(){hide()}
  function resume(){
    stage.visible=false
    for(const n of crowd){delete n.seat;n.root.position.y=0}
  }
  return {tick,resume,hit,label,input,onSnowball,end,
    snowTarget:()=>snowman.visible?snowman.position:null,
    recall:n=>remembered.get(n)?.again,
    get rehearsal(){return clock.current?.id==='singer'&&clock.current.stage===1},
    summary:()=>concertLine(clock.log),
    count:()=>friendly().length}
}
