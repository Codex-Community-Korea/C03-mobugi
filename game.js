import {festivalGuests,wave} from './holiday.js'
import {christmasAlbum} from './viral/album.js'
import {stopwatch} from './viral/record.js'
import {opening} from './opening.js'
import {smalltalk} from './smalltalk.js'
import {shop} from './shop.js'
import {makeHero} from './hero.js'
import {performances} from './performances.js'
import {followCamera} from './follow.js'
import {knockdown,advanceFall} from './knockdown.js'
import {footpaths} from './footpaths.js'
import {keepOnStreet} from './layout.js'
import {encounters} from './encounters.js'
import {loadCast} from './cast.js'
import {scene,cam,T,part,renderer,weather,clearWires,obstacles,cars,halos,burst,celebrate} from './world.js'
import {resident,bedroll,companion} from './actors.js'
import {createAura,clearView} from './aura.js'
import {platformAt} from './platforms.js'
import {renderAura} from './scoreboard.js'
import {maxAura,impulse,talkThreshold} from './rules.js'
import {volunteer} from './stories.js'
import {provoke,react,punchPose,retaliate,flinchPose,duelFlinch,duelWindup} from './reactions.js'
const $=id=>document.getElementById(id),canvas=renderer.domElement
const classic=new URLSearchParams(location.search).has('classic')
const hero=makeHero(!classic),follow=followCamera(cam,obstacles)
const player=hero.p,dir=new T.Vector3(),keys=new Set(),stick={x:0,z:0}
const s={cash:classic?1000:0,hits:0,punches:0,received:0,begged:0,stolen:0}
const homes=[[1.14,16],[3,8],[-4,7],[4,2],[-6,-2],[-7,9.7],[5,-11],[-10,10],[11,12],[12,-6],[-12,0],[-3,-12],[2,-16],[15,4],[9,2],[-11,-5],[0,-18]]
const styles={2:'glacier',4:'mustard',5:'camel',10:'cranberry',11:'midnight',13:'espresso',14:'officer'}
const crowd=['산타 알바생','회사원','관장','가수','회사원','거리의 이웃','회사원','거리의 이웃','관장','회사원','가수','회사원','취객','회사원','경찰','경찰','산타 대장'].map((type,i)=>
 i===volunteer.actor?resident(volunteer.who,i,volunteer.x,volunteer.z):resident(type,i,...homes[i],styles[i]))
festivalGuests(crowd,resident)
const friend=companion(),mannequin=makeHero(true)
mannequin.root.name='상점 마네킹'
loadCast([...crowd,hero,friend,mannequin]).catch(error=>console.warn("Mixamo fallback",error))
let presented=false,active=false,begun=false,time=0,t=0,toastUntil=0,vy=0,y=0,cool=0,swing=0,shake=0,recoil=0,faceLock=0,final=false,finishTime=0,hitStop=0
const aura=createAura(crowd,player,obstacles)
let floor=platformAt(player,cars),grounded=true
const knockback=new T.Vector3()
const gravity=19
const punchDuration=.31
let launched=false,recovery=0
function conditions(){
 const pursuers=crowd.filter(n=>n.hunting&&n.down<=0)
 return {chase:pursuers.length>0,danger:pursuers.some(n=>range(n.p)<3.25),
   car:grounded&&floor.kind==='car',roof:grounded&&floor.kind==='car'&&floor.height>1.5,
   stage:grounded&&floor.kind==='stage',air:!grounded}
}
function score(type){
 if(!final)return aura.award(type,conditions())
}
const range=(a,b=player)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=T.MathUtils.clamp
const store=shop(s,mannequin,friend,aura)
const playTime=stopwatch()
function syncPlayTime(){
 playTime.watch(active&&!document.hidden)
}
function setActive(value){
 active=value
 syncPlayTime()
}
document.addEventListener('visibilitychange',syncPlayTime)
const album=christmasAlbum({
  stats:s,bag:store.bag,
  pause(){setActive(false);releaseInput();chat.quiet();$('hud').hidden=true;friend.root.visible=false},
  resume(){setActive(true);$('hud').hidden=false}
})
const events=encounters({crowd,s,msg,sound,range,aura,hero,onApology:album.apology})
const show=performances({hero,crowd,range,s,sound,msg,score,aura,canSee:n=>clearView(n.p,player,obstacles)})
function beg(helper=events.helper()){
 if(!grounded||swing||keys.has('KeyC')||hero.act)return
 toastUntil=0
 show.start('beg',cam.rotation.y,helper)
}
for(let i of [-1,1])part(scene,-3.5+i*1.3,.61,17.6,.1,1.2,2.4,0x925633)
part(scene,-3.5,.65,18.7,2.6,1.3,.1,0x925633);part(scene,-3.5,.07,17.65,2.5,.11,2,0xad734e)
part(scene,-3.5,.18,18,1.94,.15,.77,0x973742)
cam.position.set(0,1.7,16);cam.rotation.set(.19,.22,0)
let audio,strings,chat,beat=0,next=0
const tune=[4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,4,2,2,4,2,null,7,null]
function sound(freq,len=.16,vol=.05,end=freq,pluck=false){
 if(!audio||!active)return
 const now=audio.currentTime,g=audio.createGain(),o=audio.createOscillator()
 if(pluck){
   strings??=audio.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.54,.24,.16,.12,.04,.02]))
   o.setPeriodicWave(strings)
 }
 o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+len)
 g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+len)
 o.connect(g).connect(audio.destination);o.start();o.stop(now+len)
}
const toast=$('toast'),anchor=new T.Vector3()
let speaker
function msg(text,d=1.9,actor=null){
 toast.textContent=text
 toastUntil=time+d
 speaker=actor
 toast.classList.remove('dialogue')
}
function placeDialogue(){
 if(time>toastUntil){
   if(toast.textContent)msg('')
   return
 }
 if(!speaker)return
 const root=speaker.root
 if(speaker.joints)speaker.joints.Head.getWorldPosition(anchor)
 else if(speaker.head)speaker.head.getWorldPosition(anchor)
 else anchor.copy(root.position).y+=1.63*root.scale.y
 anchor.y+=(speaker.type==='산타 대장'?.57:.41)
 anchor.project(cam)
 const visible=root.visible&&anchor.z<1&&anchor.z>0&&Math.abs(anchor.x)<1.2
 toast.classList.toggle('dialogue',visible)
 if(!visible)return
 const half=toast.offsetWidth/2,x=(1+anchor.x)*innerWidth/2
 const center=clamp(x,half+10,innerWidth-half-10)
 const bottom=clamp((1-anchor.y)*innerHeight/2,toast.offsetHeight+14,innerHeight*.72)
 toast.style.setProperty('--speech-x',Math.round(center)+'px')
 toast.style.setProperty('--speech-y',Math.round(bottom)+'px')
 toast.style.setProperty('--tail',Math.round(clamp(x-center,16-half,half-16))+'px')
}
function rustle(length,volume,cutoff){
 if(!audio||!active)return
 const buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*length),audio.sampleRate)
 const data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length)**2*volume
 const noise=audio.createBufferSource(),filter=audio.createBiquadFilter()
 noise.buffer=buffer;filter.frequency.value=cutoff
 noise.connect(filter).connect(audio.destination);noise.start()
}
function enableSound(){
 if(!audio)audio=new AudioContext()
 if(audio.state==='suspended')audio.resume()
}
function look(dx,dy){
 if(!active)return
 if(intro)return intro.look(dx,dy)
 if(events.mode==='camera'){
   cam.rotation.y=clamp(cam.rotation.y-dx*.0027,-1.4,.6)
   cam.rotation.x=clamp(cam.rotation.x-dy*.0027,-.8,.7)
   return
 }
 if(events.locked)return
 cam.rotation.y-=dx*.0027;follow.tilt(follow.pitch-dy*.0027)
}
function move(p,dx,dz,r=.36){
 p.x+=dx;p.z+=dz
 for(let a of obstacles){
 if(p===player&&a.height&&y>=1)continue
 let d=range(a,p)||.0001
 if(d<r+a.r){let k=(r+a.r)/d-1;p.x+=(p.x-a.x)*k;p.z+=(p.z-a.z)*k}
 }
 keepOnStreet(p)
}
function facing(p,max){
 let d=range(p)
 if(d>max)return false
 const yaw=cam.rotation.y
 return d<.92||((player.x-p.x)*Math.sin(yaw)+(player.z-p.z)*Math.cos(yaw))>d*.64
}
const citizen=()=>crowd.filter(n=>n.down<=0&&facing(n.p,2.55)&&clearView(n.p,player,obstacles))
 .sort((a,b)=>range(a.p)-range(b.p))[0]
function talk(){
 if(hero.act)return
 const aid=events.helper()
 if(aid)return beg(aid)
 if(events.input('KeyF'))return
 const n=citizen()
 if(!n)return msg('가까운 사람을 바라보세요.')
 n.engaged=1.9
 if(provoke(n,aura.score)){
   msg('“뭐야 이 거지는!”',2.3,n)
   sound(183,.22,.08,91)
   return
 }
 msg(aura.score>=150?'“와, 그 옷 어디서 구하셨어요?”':'“메리 크리스마스!”',1.9,n)
}
function strike(n,x,z){
 const force=impulse(aura.score)
 score('hit')
 s.hits++
 n.angle=Math.atan2(-x,-z)
 hitStop=.055
 if(n===events.opponent){
   sound(190,.2,.19,38)
   shake=.12
   events.strike()
   return
 }
 const weak=aura.score<talkThreshold
 retaliate(n,weak)
 if(weak){
   move(n.p,x*.1,z*.1)
   sound(142,.11,.07,80)
   return msg('“방금 저 치셨어요?”')
 }
 n.down=1.23
 n.v.set(x*force.speed,force.lift,z*force.speed)
 shake=.11+.017*force.lift;hitStop=.045+.007*force.lift;sound(190,.23,.26,29)
 msg(n.type+'　'+(n.cop?'“거기 서세요!”':n.type.includes('산타')?'“저도 알바예요!”':n.type==='관장'?'“한 판 붙자고?”':'“오늘 크리스마스 이브라고요!”'))
}
function faceAction(x,z){
 hero.angle=hero.root.rotation.y=Math.atan2(x,z)
 faceLock=.38
}
function attack(){
 if(cool>0)return
 swing=punchDuration;cool=.36;s.punches++;sound(170,.13,.07,50)
 hero.duelPunch=0
 const n=events.opponent||citizen()
 if(n&&range(n.p)<2.13){
 dir.subVectors(n.p,player).setY(0)
 if(dir.lengthSq()<.0001)dir.set(-Math.sin(cam.rotation.y),0,-Math.cos(cam.rotation.y))
 dir.normalize()
 faceAction(dir.x,dir.z)
 if(n===events.opponent){
   // Reserve the hit now, then play the impact when the fist reaches Santa.
   hero.duelPunch=range(n.p)
   n.flinch=duelFlinch
 }else strike(n,dir.x,dir.z)
 }else{
 score('miss')
 faceAction(-Math.sin(cam.rotation.y),-Math.cos(cam.rotation.y))
 }
}
let waypoint
const gaze=new T.Quaternion(),parentQ=new T.Quaternion(),gazeDir=new T.Vector3()
function lookAtPlayer(n,d){
 const head=n.joints.Head
 const yaw=Math.atan2(player.x-n.p.x,player.z-n.p.z)
 // Respect body rotation during a turn. Only count the direction the rendered head reaches.
 if((n.attending||n.hunting)&&Math.cos(yaw-n.root.rotation.y)>.56){
   const pitch=clamp(Math.atan2(n.p.y+.32-player.y,d),-.64,.64)
   gaze.setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'))
   head.parent.getWorldQuaternion(parentQ)
   head.quaternion.copy(parentQ.invert().multiply(gaze))
 }
 head.getWorldQuaternion(gaze)
 gazeDir.set(0,0,1).applyQuaternion(gaze)
 n.gaze=Math.atan2(gazeDir.x,gazeDir.z)
}
function launch(x,z){
 show.cancel()
 const force=impulse(aura.score,true)
 hero.fall=knockdown(force.lift,gravity)
 if(hero.fall){
   swing=faceLock=0
   hero.angle=Math.atan2(-x,-z)
 }
 knockback.set(x*force.speed,0,z*force.speed)
 vy=force.lift
 grounded=false;launched=true
 recoil=.36;shake=.27
 rustle(.1,.41,1250);sound(149,.2,.21,34)
}
function takeBlow(n){
 if(launched||recovery>0)return
 s.received++
 events.hit()
 launch(Math.sin(n.angle),Math.cos(n.angle))
}
function pursue(n,d){
 const p=n.p
 if(d<1.5||clearView(p,player,obstacles)){
   n.pursuit=null
   return player
 }
 // Keep each route private and refresh it when the player moves.
 if(!n.pursuit||range(n.pursuit)>1)n.pursuit={x:player.x,z:player.z}
 return waypoint(p,n.pursuit)
}
function updateCrowd(dt){
 const partner=(hero.act?.help||hero.act?.refusal)&&hero.act.target
 const jarChase=events.mode==='chase'
 for(let n of crowd){
 const p=n.p,d=range(p)
 n.cool-=dt;n.mad-=dt;n.timer-=dt;n.down-=dt
 const reachable=y<.8&&d<1.34&&clearView(p,player,obstacles)
 const landed=react(n,aura.score,dt,d,reachable,jarChase)
 const hunt=n.hunting
 let speed=n.chasing?4.05:hunt?4.2:1.04
 if(n.down>0){
 if(n.seat)delete n.seat.path
 n.counter=0
 if(!n.animate)n.root.rotation.y=n.angle
 // The fall animation plays on top of a ballistic arc. Brake on landing.
 move(p,n.v.x*dt,n.v.z*dt)
 p.y=Math.max(0,p.y+n.v.y*dt-10*dt*dt)
 if(dt>0)n.v.y=p.y>0?n.v.y-20*dt:0
 const brake=Math.exp(-(p.y>0?.52:6)*dt)
 n.v.x*=brake;n.v.z*=brake
 if(n.animate){n.animate(dt,0,false);continue}
 n.body.rotation.x=-1.53*Math.min(1,n.down*4,(1.24-n.down)*7)
 n.body.position.y=.25*Math.sin(Math.min(1,n.down*3)*1.57)
 continue
 }
 n.body.rotation.x=0
 if(hunt){
   const goal=pursue(n,d)
   n.angle=Math.atan2(goal.x-p.x,goal.z-p.z)
   if(n.startled>0)n.startled-=dt
   if(n.act||n.flinch>0||n.startled>0||d<.86)speed=0
   if(n.seat)delete n.seat.path
   if(landed)takeBlow(n)
 }else if(n.engaged>0||hero.act?.target===n){
   speed=0
   n.angle=Math.atan2(player.x-p.x,player.z-p.z)
 }else if(n.seat||n.post){
   const destination=n.seat||n.post
   const gap=range(destination,p)
   speed=gap>.13?Math.min(2.6,gap*5):0
   if(speed){
     const target=waypoint(p,destination)
     n.angle=Math.atan2(target.x-p.x,target.z-p.z)
   }else n.angle=destination.angle
 }else if(n.friend){
   const gap=range(n.friend.p,p)
   n.angle=Math.atan2(n.friend.p.x-p.x,n.friend.p.z-p.z)
   speed=gap>1.7?1.05:0
 }else if(n.chatting)speed=0
 else if(n.i===0&&events.discovering){speed=0;n.angle=-Math.PI/2}
 else if(n.timer<=0){n.angle+=Math.random()*4-2;n.timer=1+Math.random()*4}
 const destination=n.seat||n.post
 // Let other walkers step out of the shot as the camera frames the pair.
 if(partner&&n!==partner&&!hunt&&!n.chatting&&!n.friend&&!destination&&!n.storyWait&&d<5){
   const eye=cam.position
   const dx=partner.p.x-eye.x,dz=partner.p.z-eye.z
   const t=clamp(((p.x-eye.x)*dx+(p.z-eye.z)*dz)/(dx*dx+dz*dz||1),0,1)
   const x=p.x-eye.x-dx*t,z=p.z-eye.z-dz*t
   if(Math.hypot(x,z)<.83){
     n.angle=Math.atan2(x,z)
     speed=1.9
   }
 }
 let x=p.x,z=p.z
 move(p,Math.sin(n.angle)*speed*dt,Math.cos(n.angle)*speed*dt)
 if(speed&&Math.hypot(p.x-x,p.z-z)<speed*dt*.25){
 if(n.pursuit)delete n.pursuit.path
 if(destination)delete destination.path
 if(hunt||destination)move(p,Math.cos(n.angle)*speed*dt,-Math.sin(n.angle)*speed*dt)
 else n.angle+=1.75
 }
 if(hunt&&d<4){
   for(const other of crowd){
     if(other===n||other.down>0)continue
     const gap=range(other.p,p)
     if(gap<.57&&gap>.001){
       const k=(.57-gap)*.55/gap
       move(p,(p.x-other.p.x)*k,(p.z-other.p.z)*k)
     }
   }
 }
 const gap=range(p)
 const space=.72
 if(!destination&&gap<space&&gap>.001)move(p,(p.x-player.x)*(space-gap)/gap,(p.z-player.z)*(space-gap)/gap)
 if(!n.animate)n.root.rotation.y=n.angle
 const festive=!speed&&!hunt&&n.seat
 if(n.animate){
   n.animate(dt,speed,false)
   lookAtPlayer(n,d)
 }else{
   const step=Math.sin(time*(speed>2?12:6)+n.i)*Math.min(.7,speed*.31)
   n.body.position.y=Math.abs(step)*.13
   n.body.rotation.z=0
   for(let j=0;j<2;j++){
     n.legs[j].rotation.x=j?step:-step
     n.arms[j].rotation.set(j?-step:step,0,0)
   }
   if(n.act?.type==='combo')punchPose(n,n===partner)
 }
 if(festive)wave(n,time)
 if(n.flinch>0)flinchPose(n,dt)
 }
}
let lastSupport=floor.kind
function update(dt,frame=dt){
 follow.unwind()
 const contact=punchDuration-duelWindup
 const windingUp=hero.duelPunch&&swing>contact
 recovery=Math.max(0,recovery-dt)
 time+=frame;cool-=dt;recoil=Math.max(0,recoil-dt);swing=Math.max(0,swing-dt);shake=Math.max(0,shake-dt)
 if(windingUp&&swing<=contact&&events.opponent)strike(events.opponent,Math.sin(hero.angle),Math.cos(hero.angle))
 let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stick.x,z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'))+stick.z
 const locked=events.locked||final&&!presented
 if(locked)x=z=0
 const crouch=!locked&&keys.has('KeyC'),angle=cam.rotation.y,len=Math.hypot(x,z)
 const speed=crouch?2:keys.has('ShiftLeft')||Math.hypot(stick.x,stick.z)>1.08?7:4.5
 const targetFov=launched&&!grounded?79:speed>=7&&len>.08&&!launched?72:66
 if(Math.abs(cam.fov-targetFov)>.01){
   cam.fov=T.MathUtils.damp(cam.fov,targetFov,7,dt)
   cam.updateProjectionMatrix()
 }
 const oldX=player.x,oldZ=player.z
 faceLock-=dt
 if(hero.act&&(len>.08||crouch))show.cancel()
 if(launched){
   move(player,knockback.x*dt,knockback.z*dt)
   knockback.multiplyScalar(Math.exp(-.85*dt))
 }else if(len>.08){
 let step=dt*speed/Math.max(1,len)
 move(player,(Math.cos(angle)*x+Math.sin(angle)*z)*step,(-Math.sin(angle)*x+Math.cos(angle)*z)*step)
 if(faceLock<=0)hero.angle=angle+Math.atan2(x,z)
 }
 events.confine()
 const wasGrounded=grounded
 floor=platformAt(player,cars)
 if(floor.kind==='car'&&floor.height>y+.05){
   player.x=oldX;player.z=oldZ
   floor=platformAt(player,cars)
 }
 y=Math.max(floor.height,y+vy*dt-.5*gravity*dt*dt)
 vy-=gravity*dt
 // A hit-stop frame has dt=0: the upward impulse hasn't left the ground yet.
 grounded=y===floor.height&&vy<=0
 if(grounded)vy=0
 player.y=y
 hero.shade.position.y=.023-(y-floor.height)/hero.root.scale.y
 if(launched){
   if(grounded&&!hero.fall?.landed){
     knockback.set(0,0,0)
     shake=hero.fall?.23:.14
     sound(113,.2,.12,38)
     if(hero.fall)rustle(.24,.33,800)
   }
   const up=hero.fall?advanceFall(hero.fall,dt,grounded):grounded
   if(up){
     hero.fall=null
     launched=false
     // Protection starts when controls return, so the crowd cannot pin the player.
     recovery=.65
   }
 }else if(!wasGrounded&&grounded&&floor.kind==='car'&&lastSupport!=='car')score('roof')
 if(grounded)lastSupport=floor.kind
 // Suspend even a punch already in progress during a protected scene.
 if(!events.crowdPaused)updateCrowd(dt)
 cam.rotation.z=shake*Math.sin(time*75)*.25
 $('flash').style.opacity=recoil*3
 aura.tick(frame,hero.act?.type)
 const completed=show.tick(dt)
 events.tick(time,dt,completed)
 if(events.failure)return defeat(events.failure)
 hero.outfit=store.bag.outfit
 const speedNow=launched?0:Math.hypot(player.x-oldX,player.z-oldZ)/Math.max(dt,.001)
 const duck=hero.step({dt,speed:Math.min(speedNow,speed),jump:grounded?0:y,duck:crouch,attack:swing/punchDuration,aura:aura.score,recoil:recoil/.36})
 if(events.mode!=='camera')follow.update(player,dt,y,duck,false,hero.act,false,hero.fall?.flat)
 events.camera()
 if(store.bag.companion&&['field','chase'].includes(events.mode)&&(!final||presented)){
   if(!friend.root.visible){
     friend.p.copy(player)
     move(friend.p,-1.1,1.2)
     friend.root.visible=true
   }
   friend.follow(player,dt,range,move,waypoint,clearView(friend.p,player,obstacles))
 }else friend.root.visible=false
 cam.updateMatrixWorld()
 events.hud()
 placeDialogue()
 chat.tick(time,dt,events.mode!=='field'||final&&!presented)
 clearWires(player)
 if(time>next){
 next=time+.29;const note=tune[beat++%tune.length]
 if(note!==null)sound(523.25*2**(note/12),.65,.024)
 if(len>.08&&!y&&!launched)sound(94,.11,.04,44)
 }
 if(!final&&events.complete){
   final=true;finishTime=time
   $('hud').classList.add('finale')
   aura.end();burst()
   halos.material.opacity=1.25;sound(392,2,.17);sound(587,2,.09)
 }
 if(final&&!presented){
   if(time>=finishTime+3)beginEnding()
 }
 renderAura(aura.score)
 const wallet='₩'+s.cash.toLocaleString('ko-KR')
 if($('wallet').textContent!==wallet)$('wallet').textContent=wallet
 $('openShop').disabled=events.mode!=='field'||launched||!!hero.act||final&&!presented
 const act=hero.act
 $('hud').classList.toggle('knocked',!!hero.fall)
 $('hud').classList.toggle('performing',!!act)
 if(act){
   $('progress').style.width=(100*act.elapsed/act.duration)+'%'
   $('playing').textContent=show.attacker?act.title:act.title+'　·　이동 시 취소'
 }
}
function releaseInput(){
 keys.clear();stick.x=stick.z=0;drag=null
 $('thumb').style.transform=''
 if(document.pointerLockElement)document.exitPointerLock()
}
function showMenu(){
 setActive(false)
 releaseInput()
 chat?.quiet()
 $('menu').hidden=false;$('hud').hidden=true
 $('menu').dataset.mode=intro?'intro':'pause'
 $('again').hidden=$('results').hidden=!!intro
 $('startLabel').textContent=presented?'계속 놀기':'계속하기'
 $('tag').textContent='잠시 쉬는 중'
 if(intro){
   intro.quiet()
   $('prologue').hidden=true
   $('narrative').textContent=final?'아이와 눈사람을 만들었던 자리에 다시 섰다.':events.failure||'아이와 눈사람을 만드는 동안 사람들이 모여 이야기를 나눈다.'
   return
 }
 $('narrative').textContent=events.discovering?'거리에서 눈을 떴다.':events.current?'진행 중　'+events.current.title:'모든 퀘스트 완료'
 $('finalScore').textContent='아우라 '+Math.floor(aura.score)+' / '+maxAura
 $('balance').textContent='잔액 '+s.cash.toLocaleString()+'원'
 $('fight').textContent='주먹질 '+s.punches+'회　적중 '+s.hits+'회　피격 '+s.received+'회'
}
const pad=$('stick')
$('openShop').onclick=()=>{
 if(!active||intro||hero.act||events.mode!=='field'||$('openShop').disabled)return
 setActive(false)
 releaseInput()
 chat.quiet()
 $('hud').hidden=true
 store.open()
}
$('closeShop').onclick=()=>{
 if(!store.visible)return
 store.close()
 setActive(true)
 $('hud').hidden=false
}
let intro=null
const sceneInputs={crowd,move,keys,stick,sound,rustle,getAudio:()=>audio}
function defeat(reason){
 events.hide()
 events.showAll()
 releaseInput()
 chat.quiet()
 hero.root.visible=friend.root.visible=false
 hero.act=hero.fall=null
 $('hud').hidden=true
 $('blackout').classList.remove('wake')
 $('defeat').textContent=reason
 $('defeat').hidden=false
 const kettle=scene.getObjectByName('구세군 자선냄비')
 kettle.visible=false
 intro=opening({...sceneInputs,defeat:true,blow:()=>s.received++,finish(){
   intro=null
   releaseInput()
   events.reset()
   store.bag.select('auto')
   player.set(0,0,16)
   hero.root.visible=kettle.visible=true
   hero.angle=hero.root.rotation.y=Math.PI
   y=vy=recoil=shake=hitStop=faceLock=recovery=cool=swing=0
   grounded=true;launched=false
   cam.rotation.set(0,0,0)
   follow.update(player,0,0,0,true)
   $('defeat').hidden=true
   $('hud').hidden=false
   $('blackout').classList.add('wake')
   $('blackout').style.opacity=0
   msg(reason+'　·　아우라 0\n구세군에게 다시 도움을 청하세요.',4)
   update(0)
 }})
}
function beginEnding(){
 events.hide()
 friend.root.visible=false
 const home=player.clone(),yaw=cam.rotation.y
 for(const {root} of crowd)root.visible=true
 keys.clear();stick.x=stick.z=0;drag=null
 chat.quiet()
 $('hud').hidden=true
 $('hud').classList.remove('finale')
 hero.root.visible=false
 if(document.pointerLockElement)document.exitPointerLock()
 const kettle=scene.getObjectByName('구세군 자선냄비')
 if(kettle)kettle.visible=false
 intro=opening({...sceneInputs,encore:hero,onTransform:playTime.finish,finish(photo){
   setActive(false);presented=true;intro=null
   keys.clear()
   if(kettle)kettle.visible=true
   player.copy(home)
   hero.root.visible=true
   cam.rotation.y=yaw
   follow.update(player,0,0,0,true)
   $('photo').src=$('savePhoto').href=photo
   album.finish($('photo'),playTime.seconds)
   $('keepsake').hidden=false
   $('keepsake').focus({preventScroll:true})
 }})
}
function beginQuests(){
 begun=true
 chat=smalltalk(crowd,$('hud'),()=>audio,true)
 hero.root.visible=true
 cam.rotation.set(0,0,0)
 follow.update(player,0,0,0,true)
 events.start()
 waypoint=footpaths(obstacles)
 msg(classic?'아우라가 오르면 옷이 바뀌고 주먹이 강해져요.':
   '눈을 뜨니 길바닥이다. 주머니는커녕 바지도 없다.\n아우라 +'+talkThreshold+' 전엔 행인에게 말을 걸면 맞는다.',4)
 update(0)
}
function finishIntro(){
 intro=null
 keys.clear();stick.x=stick.z=0
 bedroll(player.x,player.z)
 $('touch').prepend(pad)
 $('hud').hidden=false
 beginQuests()
 $('blackout').classList.add('wake')
 $('blackout').style.opacity=0
}
if(classic)$('menu').hidden=false
else{
 intro=opening({...sceneInputs,album,blow:()=>s.received++,finish:finishIntro})
 $('prologue').append(pad)
 setActive(true)
}
$('shutter').onclick=()=>action('KeyF')
$('cancelPhoto').onclick=()=>action('cancelPhoto')
$('smash').onclick=()=>action('KeyE')
$('again').onclick=()=>location.reload()
$('restart').onclick=$('again').onclick
$('return').onclick=()=>{
 $('keepsake').hidden=true
 album.close()
 events.resume()
 $('start').click()
}
$('start').onclick=()=>{
 setActive(true);$('menu').hidden=true
 enableSound()
 if(intro){$('prologue').hidden=false;return}
 $('hud').hidden=false
 hero.root.visible=true
 if(!begun)beginQuests()

}
function action(code){
 if(!active)return
 if(code==='Escape'&&!intro&&events.mode==='camera')return events.input('cancelPhoto')
 if(code==='Escape')return showMenu()
 if(intro){
   if(code==='KeyE'){enableSound();intro.smash()}
   return
 }
 if(final&&!presented)return
 if(launched)return
 if(events.locked){events.input(code);return}
 if(events.mode==='fight'&&!['hit','Space'].includes(code))return
 if(events.mode==='chase'&&code!=='Space')return
 if(code==='KeyO')return $('openShop').click()
 if(code==='KeyB')return beg()
 if(code==='KeyF'||code==='KeyE')return talk()
 if(['Space','hit'].includes(code)){
   follow.unwind()
   show.cancel()
 }
 if(code==='Space'&&grounded){score('jump');vy=8.45;grounded=false}
 if(code==='KeyC'&&grounded&&!hero.act)score('crouch')
 if(code==='hit')attack()
}
onkeydown=e=>{
 if(e.repeat)return
 if(store.visible){
   if(['Escape','KeyO'].includes(e.code))$('closeShop').click()
   return
 }
 if(!active){
   if(e.code==='Escape'&&!$('menu').hidden)$('start').click()
   return
 }
 if(['Space','KeyF','KeyE'].includes(e.code))e.preventDefault()
 if(intro)enableSound()
 keys.add(e.code);action(e.code)
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{
 if(intro&&intro.exploring){keys.clear();stick.x=stick.z=0;return}
 if(active)showMenu()
}
document.onpointerlockchange=()=>{if(active&&!intro&&!document.pointerLockElement)showMenu()}
oncontextmenu=e=>e.preventDefault()
// Keep both taps for gameplay, suppress only the browser's double-click gesture.
document.addEventListener('dblclick',e=>e.preventDefault())
// Older touch browsers can still zoom on a second tap. These surfaces
// already handle input on pointerdown, so they need no synthetic click.
let lastTap
function gameTap(e){
 // A conversation can open a form under the finger before this tap ends.
 if(!active&&e.cancelable){e.preventDefault();lastTap=null;return}
 if(e.touches.length||e.changedTouches.length!==1){lastTap=null;return}
 const {clientX:x,clientY:y}=e.changedTouches[0]
 if(lastTap&&e.timeStamp-lastTap.time<320&&Math.hypot(x-lastTap.x,y-lastTap.y)<32&&e.cancelable)e.preventDefault()
 lastTap={x,y,time:e.timeStamp}
}
for(const surface of [canvas,$('touch')])surface.addEventListener('touchend',gameTap,{passive:false})
document.onmousemove=e=>{if(document.pointerLockElement&&Math.hypot(e.movementX,e.movementY)<350)look(e.movementX,e.movementY)}
let drag
canvas.onpointerdown=e=>{
 if(!active)return
 if(intro)enableSound()
 if(!document.pointerLockElement){
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,distance:0,canAttack:!intro&&e.button===0,building:intro?.canGrab?.(e.clientX,e.clientY)}
   canvas.setPointerCapture(e.pointerId)
 }else if(e.pointerType==='mouse'&&e.button===0)action('hit')
}
canvas.onpointermove=e=>{
 if(drag?.id===e.pointerId&&!document.pointerLockElement){
 drag.distance+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)
 if(drag.building)intro?.push?.(e.clientY-drag.y)
 else look(e.clientX-drag.x,e.clientY-drag.y)
 drag.x=e.clientX;drag.y=e.clientY
 }}
canvas.onpointerup=e=>{
 if(drag?.id===e.pointerId&&drag.canAttack&&drag.distance<5&&e.pointerType==='mouse'){
   action('hit')
 }
}
canvas.onlostpointercapture=()=>drag=null
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();action(b.dataset.key)}
 // A touch can also emit a zero-detail click. Only replay keyboard/AT clicks.
 b.onclick=e=>{if(e.detail===0&&!e.pointerType)action(b.dataset.key)}
}
pad.onpointerdown=e=>{if(intro)enableSound();pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 let r=pad.getBoundingClientRect()
 stick.x=clamp((e.clientX-r.left-r.width/2)/(r.width*.30),-1.3,1.3);stick.z=clamp((e.clientY-r.top-r.height/2)/(r.height*.30),-1.3,1.3)
 $('thumb').style.transform='translate('+stick.x*r.width*.22+'px,'+stick.z*r.height*.22+'px)'
}
pad.onlostpointercapture=()=>{stick.x=stick.z=0;$('thumb').style.transform=''}
let last=performance.now()
function loop(now){
 const frame=Math.max(0,(now-last)/1000),dt=Math.min(.08,frame);last=now;t+=dt
 weather(dt,t);celebrate(dt)
 if(active){
   if(intro)intro.tick(dt,frame)
   else if(hitStop>0){hitStop-=dt;update(0,frame)}
   else update(dt,frame)
 }
 if(store.visible){
   renderer.setClearColor(0x112e34)
   renderer.clear()
   store.render()
 }else renderer.render(scene,cam)
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
