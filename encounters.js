import {T,cam,scene,renderer,lightTree,obstacles} from './world.js'
import {createQuests} from './quests.js'
import {volunteer,couple,singer,santa,ring,deliveries,chapters} from './stories.js'
import {begRadius} from './performances.js'
import {charityKettle} from './kettle.js'
import {plaza} from './plaza.js'
import {presentLine} from './presents.js'
import {tipJar} from './economy.js'
import {scorePop} from './scoreboard.js'
import {clearView} from './aura.js'
import {streetGuide} from './layout.js'
import {person} from './actors.js'
import {wave} from './holiday.js'

const $=id=>document.getElementById(id)
const projection=new T.Vector3()
function write(node,text){
  if(node.textContent!==text)node.textContent=text
}
const calm=n=>!n.hunting&&n.down<=0&&!n.provoked&&n.mad<=0
const price='₩'+tipJar.toLocaleString('ko-KR')
const apologyDuration=1.8,replyDuration=1.4

export function encounters({crowd,s,msg,sound,range,aura,hero,onApology}){
  const book=createQuests(aura),player=hero.p
  const boss=crowd[santa],busker=crowd[singer],aid=crowd[volunteer.actor]
  const lovers=couple.map(i=>crowd[i])
  const {set,can,held,gift,child,pole,circle,music,switchLight}=plaza(hero,busker)
  const line=presentLine(boss,[crowd[10],crowd[11],crowd[12]],gift,range)
  const spare=person('대장',16,0,0,true)
  spare.root.visible=false
  const marker=$('waypoint'),panel=$('episode'),tag=$('buskerTag')
  const homes=crowd.map(n=>n.p.clone())
  let mode='field',age=0,bell,now=0,reveal=30,photoUntil=0,lit=false
  let hp=3,enemyHP=5,stolen=false,failure='',nextBeat=0,cameraYaw
  const arena=()=>mode==='fight'||mode==='gather'
  const field=()=>mode==='field'
  const quiet=()=>mode==='camera'||mode==='lighting'||mode==='reunion'
  const near=(p,r=2.55)=>range(p)<=r&&clearView(player,p,obstacles)
  const helper=()=>field()&&book.current?.id==='aid'&&near(aid.p,begRadius)?aid:null
  const treasure=()=>field()&&book.current&&!stolen&&near(can.position,1.49)
  const discover=()=>book.current?.id==='aid'&&now<reveal
  const delivery=()=>deliveries[book.progress]
  const visitors=new Map([
    [aid,{x:volunteer.x,z:volunteer.z,angle:0}],
    [lovers[0],{x:-3.54,z:7,angle:Math.PI/2}],
    [lovers[1],{x:-2.47,z:7,angle:-Math.PI/2}],
    [boss,{...ring,angle:Math.PI}],
    [busker,{x:0,z:4.4,angle:0}],
    ...deliveries.map(d=>[crowd[d.actor],{x:d.x,z:d.z,angle:0}])
  ])
  function clearFight(n){
    n.startled=n.mad=n.provoked=n.engaged=n.flinch=n.rest=n.down=n.counter=n.interest=0
    n.hunting=n.chasing=n.duelist=n.attending=n.watching=false
    n.act=n.seat=n.pursuit=null
    n.v.set(0,0,0)
    n.p.y=0
  }
  function restore(stay){
    for(const n of crowd){
      clearFight(n)
      if(n!==stay)n.p.copy(homes[n.i])
      const post=visitors.get(n)
      n.post=post?{...post}:null
      n.storyWait=!!post
      if(post&&n!==stay){
        n.p.set(post.x,0,post.z)
        n.angle=n.root.rotation.y=post.angle
      }
    }
  }
  function enter(value){
    mode=value
    if(arena()||quiet())line.hide()
    age=0
    $('hud').dataset.mode=mode
    $('viewfinder').hidden=mode!=='camera'
    $('duel').hidden=!arena()
    circle.visible=arena()
    held.visible=mode==='chase'
    for(const n of lovers){
      n.post.angle=mode==='camera'?-.42:n===lovers[0]?Math.PI/2:-Math.PI/2
      n.post.z=mode==='camera'?(n===lovers[0]?7.15:6.85):7
      if(mode==='camera')n.p.z=n.post.z
    }
    if(quiet()){
      for(const fx of $('scorePop').getAnimations())fx.cancel()
      cameraYaw=cam.rotation.y
      if(mode==='camera'){
        cam.rotation.set(-.09,-.41,0)
        cam.position.set(-4.78,1.43,10.98)
      }
    }else if(cameraYaw!=null){
      cam.rotation.y=cameraYaw
      cameraYaw=null
    }
  }
  function start(){
    bell=charityKettle(visitors.get(aid),sound)
    restore()
    line.start()
    scene.add(set)
    set.visible=true
    enter('field')
  }
  function reset(){
    book.reset()
    restore()
    line.start()
    lit=false
    failure=''
    lightTree(0)
    reveal=0
    enter('field')
    scene.add(set)
    set.visible=true
    hero.delivering=false
    boss.strip?.(false)
    boss.body.visible=!boss.animate
    spare.root.visible=false
    $('snapshot').hidden=true
  }
  function focus(){
    switch(book.current?.id){
      case 'aid':return aid.p
      case 'photo':return lovers[0].p
      case 'tree':return pole.position
      case 'duel':return boss.p
      case 'gifts':return crowd[delivery().actor].p
      case 'child':return child.root.position
    }
  }
  // Resolve the current mission before the optional jar or an ordinary greeting.
  function interaction(){
    if(mode==='camera')return 'shutter'
    if(mode==='reunion'){
      if(book.action==='invite'&&age>=apologyDuration+replyDuration)return 'invite'
      return
    }
    if(!field()||!book.current)return
    if(helper())return 'help'
    if(near(focus())){
      const action=book.action
      if(action==='ask'&&lovers.every(n=>calm(n)&&range(n.p,n.post)<.45))return action
      if(action==='challenge'&&calm(boss))return action
      if(action==='light'||action==='sorry')return action
      if(book.current.id==='gifts'&&calm(crowd[delivery().actor]))return action
    }
    if(treasure())return 'steal'
  }
  function advance(action){
    const q=book.current
    const result=book.interact(action)
    if(result==='complete'){
      scorePop(q.reward)
      sound(660,.44,.08,990)
      hero.delivering=book.current?.id==='gifts'
      if(q.line)msg(q.line,3.3,{aid,photo:lovers[0],duel:boss}[q.id])
    }
    return result
  }
  function photograph(){
    cam.updateMatrixWorld()
    for(const n of lovers)for(const y of [.08,1.97]){
      projection.set(n.p.x,y,n.p.z).project(cam)
      if(Math.abs(projection.x)>.84||Math.abs(projection.y)>.84||projection.z>1)
        return msg('둘 다 나오도록 화면을 드래그하세요.')
    }
    renderer.render(scene,cam)
    $('snapshot').querySelector('img').src=renderer.domElement.toDataURL('image/jpeg',.9)
    $('snapshot').hidden=false
    photoUntil=now+2.1
    sound(860,.12,.06,230)
    advance('shutter')
    enter('field')
    showAll()
  }
  function gather(){
    restore()
    hp=3;enemyHP=5
    player.set(0,0,ring.z+1.5)
    // Start diagonally across the ring so neither fighter hides the other.
    cam.rotation.y=Math.min(1.1,cam.aspect*1.38)
    boss.p.set(0,0,ring.z-.9)
    boss.angle=boss.root.rotation.y=0
    hero.angle=hero.root.rotation.y=Math.PI
    const spectators=crowd.filter(n=>n!==boss)
    spectators.forEach((n,i)=>{
      const a=(i+.5)*Math.PI*2/spectators.length
      const x=Math.sin(a),z=Math.cos(a)
      n.p.set(x*5.5,0,ring.z+z*5.5)
      n.seat={x:4.05*x,z:ring.z+4.05*z,angle:Math.atan2(-x,-z)}
    })
    enter('gather')
    msg('산타 대장　“이기면 옷은 네 거다!”',2.2,boss)
  }
  function steal(){
    enter('chase')
    busker.chasing=true
    busker.startled=.62
    busker.act=null
    msg('“내 돈통! 거기 서요!”',1.7,busker)
    sound(740,.38,.13,120)
  }
  function input(code){
    if(mode==='camera'&&code==='cancelPhoto'){
      book.cancelPhoto()
      enter('field')
      showAll()
      return true
    }
    if(code!=='KeyF'&&code!=='KeyE')return false
    const action=interaction()
    if(!action||action==='help')return false
    if(action==='steal')steal()
    else if(action==='ask'){
      advance(action)
      enter('camera')
      msg('')
      for(const n of lovers)n.angle=n.root.rotation.y=-.42
      camera()
    }else if(action==='shutter')photograph()
    else if(action==='light'){
      enter('lighting')
      msg('')
    }else if(action==='challenge'){
      advance(action)
      gather()
    }else if(action==='sorry'){
      enter('reunion')
      const p=child.root.position
      hero.angle=Math.atan2(p.x-player.x,p.z-player.z)
      // Leave room for two distinct silhouettes even if the player walked into the child.
      if(range(p)<1.1){
        player.x=p.x-1.1*Math.sin(hero.angle)
        player.z=p.z-1.1*Math.cos(hero.angle)
      }
      msg('“아까 눈사람 부숴서 미안해.”',Infinity,hero)
    }else if(action==='invite'){
      advance(action)
      msg('“우리 다시 눈사람 놀이 할까?”\n“이번엔 내가 눈사람 할게.”',3,hero)
    }else{
      const who=delivery()
      crowd[who.actor].engaged=2
      if(advance(action)==='step'){
        msg(who.name+'　“고마워요, 산타!”',1.9,crowd[who.actor])
        sound(590,.23,.06,930)
      }
    }
    return true
  }
  function strike(){
    if(mode!=='fight')return
    boss.hitSide=enemyHP%2?1:-1
    if(--enemyHP>0)return
    restore(boss)
    boss.down=1.23
    boss.v.set(-2.4*Math.sin(boss.angle),2.1,-2.4*Math.cos(boss.angle))
    boss.strip?.(true)
    advance('win')
    enter('field')
    showAll()
  }
  function hit(){
    if(mode==='fight'&&--hp===0)failure='산타에게 패배했다'
  }
  function showAll(){
    hero.root.visible=true
    for(const n of crowd)n.root.visible=true
  }
  function camera(){
    // Frame the apology from the side, keeping the child's face clear of the player.
    if(mode==='reunion'){
      const p=child.root.position
      const dx=player.x-p.x,dz=player.z-p.z,d=Math.hypot(dx,dz)
      const fit=(d+.8)/(2*cam.aspect*Math.tan(T.MathUtils.degToRad(cam.fov/2)))
      const offset=Math.max(cam.aspect<.8?4.85:3.3,fit)/d
      cam.position.set(p.x+dx*.73+dz*offset,1.52,p.z+dz*.73-dx*offset)
      cam.lookAt(p.x+dx*.5,.94,p.z+dz*.5)
      for(const n of crowd)n.root.visible=calm(n)&&range(n.p)>1.5&&clearView(p,cam.position,[{x:n.p.x,z:n.p.z,r:.94}])
      return
    }
    if(!quiet()&&!arena())return
    if(quiet()){
      hero.root.visible=false
      for(const n of crowd)n.root.visible=mode==='camera'&&lovers.includes(n)
      if(mode==='camera'){
        for(const n of lovers){
          n.angle=n.root.rotation.y=Math.atan2(cam.position.x-n.p.x,cam.position.z-n.p.z)
          if(n.animate)n.animate(0,0,false)
          wave(n,now)
        }
      }
      if(mode==='lighting'){
        cam.position.set(0,3.1,cam.aspect<.8?15:12)
        cam.lookAt(0,5.1,0)
      }
    }else{
      // Keep the front rank out of the third-person camera boom.
      for(const n of crowd)if(n.seat)n.root.visible=clearView(player,cam.position,[{x:n.p.x,z:n.p.z,r:.76}])
    }
  }
  function point(el,p,height,waypoint){
    projection.set(p.x,height,p.z).project(cam)
    const off=projection.z>1||projection.z<0||Math.abs(projection.x)>.9
    if(!waypoint&&off){el.hidden=true;return}
    const side=(p.x-cam.position.x)*Math.cos(cam.rotation.y)-(p.z-cam.position.z)*Math.sin(cam.rotation.y)
    el.style.left=(off?(side>0?90:10):50+45*projection.x)+'%'
    el.style.top=(off?50:50-48*T.MathUtils.clamp(projection.y,-.48,.49))+'%'
    el.classList.toggle('offscreen',off)
    write(el,waypoint?(off?(side>0?'▶ ':'◀ '):'◆ ')+Math.round(range(p))+'m':'♪ '+price)
    el.hidden=false
  }
  function hud(){
    const q=book.current
    const event=interaction()
    tag.hidden=marker.hidden=true
    $('talk').classList.toggle('ready',!!event&&!hero.act)
    $('talk').classList.toggle('jar',event==='steal')
    write($('talkLabel'),event==='invite'?'눈사람 놀이 제안하기':event==='shutter'?'촬영':event==='steal'?'돈통 들기':'대화')
    if(field()&&can.visible&&range(can.position)<4.8&&!hero.act&&q)point(tag,can.position,.8,false)
    panel.hidden=!q||quiet()||discover()&&mode!=='chase'
    if(panel.hidden)return
    let {who,title,goal}=q
    if(mode==='chase'){
      who='거리 가수';title='돈통을 들고 튀어!'
      goal='추격을 따돌리면 '+price+' 획득'
    }else if(arena()){
      goal=mode==='gather'?'주민들이 모이고 있어요.':'산타의 주먹을 피하고 다섯 번 맞히세요.'
      $('myHP').value=hp
      $('santaHP').value=enemyHP
    }else if(q.id==='gifts'){
      who='선물 배달　'+book.progress+' / '+deliveries.length
      const {name,place}=delivery()
      goal=(place?place+'의 ':'')+name+'에게 선물을 건네세요.'
    }
    write($('chapter'),mode==='chase'?'히든 이벤트':(book.index+1)+' / '+chapters.length)
    write($('person'),who)
    write($('eventName'),title)
    write($('request'),goal)
    if(field()&&(!event||event==='steal'))point(marker,streetGuide(player,focus()),q.id==='child'?1.44:2.35,true)
  }
  function tick(time,dt,completed){
    now=time
    age+=dt
    if(completed?.type==='help'&&completed.target===aid)advance('help')
    if(!discover()&&book.current?.id==='aid'&&field()){
      if(reveal>0&&time-dt<reveal)msg('딸랑, 딸랑… 빨간 자선냄비를 찾아보세요.')
      bell(time,range(aid.p))
    }
    if(now>=photoUntil)$('snapshot').hidden=true
    if(mode==='reunion'&&book.action==='sorry'&&age>=apologyDuration){
      advance('sorry')
      onApology(()=>msg('“알았어요.. 그러면 내 눈사람은요?”',Infinity,child))
    }else if(mode==='lighting'){
      lightTree(Math.min(1,age/1.65))
      if(age>=2.6){
        lit=true
        advance('light')
        enter('field')
        showAll()
      }
    }else if(mode==='gather'&&age>=2.3){
      boss.duelist=true
      enter('fight')
      sound(860,.54,.09,1160)
    }else if(mode==='chase'){
      const caught=busker.down<=0&&near(busker.p,.98)&&player.y<.82
      if(age>1.05&&caught)failure='마을의 쓰레기'
      else if(age>=7.5){
        clearFight(busker)
        s.cash+=tipJar
        s.stolen+=tipJar
        stolen=true
        enter('field')
        msg('따돌렸다!　+'+price,3)
        sound(690,.32,.08,1320)
      }
    }
    if(book.index<4&&!arena()&&!quiet())line.tick(dt)
    else line.hide()
    const playing=field()&&calm(busker)&&!busker.engaged&&range(busker.p,busker.post)<.35
    if(playing){
      busker.p.y=.255
      if(busker.act?.type!=='busk')busker.act={type:'busk',duration:4.8}
      busker.act.elapsed=time%4.8
      if(range(busker.p)<7&&time>nextBeat){
        nextBeat=time+.4
        const hz=[330,392,494,392,440,494,523,392][Math.floor(time/.4)%8]
        sound(hz,.39,.034*(1-range(busker.p)/7),hz,true)
      }
    }else if(busker.act?.type==='busk')busker.act=null
    if(!playing&&busker.down<=0)busker.p.y=0
    music()
    can.visible=!stolen&&field()
    gift.visible=book.current?.id==='gifts'&&field()
    if(gift.visible){
      const p=focus()
      gift.position.set(p.x,2.48+.065*Math.sin(now*4),p.z)
      gift.rotation.y=now*1.6
    }
    pole.visible=!arena()&&!quiet()
    switchLight.material.color.setHex(lit?0x76ff8e:0xffc252)
    child.root.visible=book.current?.id==='child'||!book.current
    if(child.root.visible){
      child.root.rotation.y=Math.atan2(player.x,player.z-child.root.position.z)
      child.pose(time,false,false)
    }
    if(book.index>=4){
      boss.strip?.(true)
      if(!boss.animate){
        boss.body.visible=false
        spare.root.visible=!quiet()
        spare.root.position.copy(boss.p)
        spare.root.rotation.y=boss.angle
        spare.body.rotation.copy(boss.body.rotation)
      }
    }
  }
  function hide(){
    line.hide()
    set.removeFromParent()
    held.visible=spare.root.visible=false
    if(busker.act?.type==='busk')busker.act=null
    music()
  }
  return {start,tick,hud,helper,input,reset,hide,showAll,camera,
    resume(){scene.add(set);enter('field')},
    get crowdPaused(){return quiet()},get mode(){return mode},get locked(){return quiet()||mode==='gather'},
    get failure(){return failure},get discovering(){return discover()},
    get opponent(){return mode==='fight'?boss:null},
    get current(){return book.current},get complete(){return !book.current},
    strike,hit,
    confine(){
      if(!arena())return
      const d=range(ring)
      if(d>3.12){player.x*=3.12/d;player.z=ring.z+(player.z-ring.z)*3.12/d}
    }}
}
