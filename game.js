import {opening} from './opening.js'
import {makeHero} from './hero.js'
import {performances} from './performances.js'
import {followCamera} from './follow.js'
import {footpaths} from './footpaths.js'
import {encounters} from './encounters.js'
import {loadCast} from './cast.js'
import {scene,cam,T,part,renderer,weather,obstacles,cars,halos,burst,celebrate} from './world.js'
import {person,prop,bedroll} from './actors.js'
import {createAura,clearView} from './aura.js'
import {platformAt} from './platforms.js'
import {renderAura} from './scoreboard.js'
import {talkThreshold,ending,endings} from './rules.js'
import {provoke,react,punchPose} from './reactions.js'
const $=id=>document.getElementById(id),canvas=renderer.domElement
const classic=new URLSearchParams(location.search).has('classic')
const hero=makeHero(!classic),follow=followCamera(cam,obstacles)
const player=hero.p,dir=new T.Vector3(),keys=new Set(),stick={x:0,z:0}
const s={cash:classic?1000:0,hits:0,punches:0,received:0}
const crowd=['산타 알바생','회사원','관장','가수','회사원','거리의 이웃','회사원','거리의 이웃','관장','회사원','가수','회사원','취객','회사원','경찰','경찰','산타 대장'].map((type,i)=>person(type,i,...[[-.6,11],[3,8],[-4,7],[4,2],[-6,-2],[-7,9.7],[5,-11],[-10,10],[11,12],[12,-6],[-12,0],[-3,-12],[2,-16],[15,4],[9,2],[-11,-5],[0,-18]][i]))
loadCast([...crowd,hero]).catch(error=>console.warn("Mixamo fallback",error))
const items=[]
let presented=false,held=null,active=false,begun=false,time=0,t=0,toastUntil=0,vy=0,y=0,cool=0,swing=0,shake=0,recoil=0,faceLock=0,final=false,night=false,hitStop=0
const duration=240
const aura=createAura(crowd,player,obstacles)
let floor=platformAt(player,cars),grounded=true
function conditions(){
 const pursuers=crowd.filter(n=>n.hunting&&n.down<=0)
 return {chase:pursuers.length>0,danger:pursuers.some(n=>range(n.p)<3.25),
   car:grounded&&floor.kind==='car',stage:grounded&&floor.kind==='stage',air:!grounded}
}
function score(type){
 if(!final&&time<duration)return aura.award(type,conditions())
}
const range=(a,b=player)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=T.MathUtils.clamp
const events=encounters({crowd,s,msg,sound,range,player,score})
const show=performances({hero,crowd,range,s,sound,msg,score,canSee:n=>n.watching})
const showKeys={KeyB:'beg',KeyJ:'dance',KeyK:'busk'}
function perform(type){
 if(!grounded||swing||keys.has('KeyC')||hero.act)return
 toastUntil=0
 show.start(type,cam.rotation.y)
}
for(let i=0;i<16;i++){
 const o=prop('빈 병'),r=6+i*.7
 o.position.set(Math.sin(i*2.4)*r,.21,Math.cos(i*2.4)*r)
 move(o.position,0,0,.32)
 items.push({o,p:o.position})
}
for(let i of [-1,1])part(scene,-3.5+i*1.3,.61,17.6,.1,1.2,2.4,0x925633)
part(scene,-3.5,.65,18.7,2.6,1.3,.1,0x925633);part(scene,-3.5,.07,17.65,2.5,.11,2,0xad734e)
part(scene,-3.5,.18,18,1.94,.15,.77,0x973742)
cam.position.set(0,1.7,16);cam.rotation.set(.19,.22,0)
let audio,strings,beat=0,next=0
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
function msg(text,d=1.9){$('toast').textContent=text;toastUntil=time+d}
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
 cam.rotation.y-=dx*.0027;follow.tilt(follow.pitch-dy*.0027)
}
function move(p,dx,dz,r=.36){
 p.x+=dx;p.z+=dz
 for(let a of obstacles){
 if(p===player&&a.height&&y>=1)continue
 let d=range(a,p)||.0001
 if(d<r+a.r){let k=(r+a.r)/d-1;p.x+=(p.x-a.x)*k;p.z+=(p.z-a.z)*k}
 }
 p.x=clamp(p.x,-19.3,19.3);p.z=clamp(p.z,-19.3,19.3)
}
function facing(p,max){
 let d=range(p)
 if(d>max)return false
 const yaw=cam.rotation.y
 return d<.92||((player.x-p.x)*Math.sin(yaw)+(player.z-p.z)*Math.cos(yaw))>d*.64
}
const nearest=(arr,get,max)=>arr.filter(a=>facing(get(a),max)).sort((a,b)=>range(get(a))-range(get(b)))[0]
const citizen=()=>nearest(crowd.filter(n=>n.down<=0),n=>n.p,2.55)
function target(){
 const item=!held&&nearest(items.filter(a=>!a.fly),a=>a.p,2.65)
 return {item,label:item?'빈 병 팔기 +200원':held?'눈덩이 내려놓기':'눈 뭉치기'}
}
function equipSnow(){
 toastUntil=0
 const o=prop('눈덩이',hero.grip)
 held={o,p:o.position,v:new T.Vector3()}
 o.position.set(0,0,.035);o.scale.setScalar(.78)
}
function use(){
 if(events.input('KeyE'))return
 const {item}=target()
 if(item){
   items.splice(items.indexOf(item),1);item.o.removeFromParent()
   s.cash+=200;score('sell');msg('빈 병 판매　+200원')
 }else if(!held)equipSnow()
 else release(false)
 sound(520,.22,.055,860)
}
function talk(){
 const n=citizen()
 if(n&&provoke(n,aura.score)){
   msg('“뭐야 이 거지는!”',2.3)
   sound(183,.22,.08,91)
   return
 }
 if(events.input('KeyF',n))return
 if(!n)return msg('가까운 사람을 바라보세요.')
 n.angle=Math.atan2(player.x-n.p.x,player.z-n.p.z)
 n.interest=Math.max(n.interest,.4)
 msg(events.recall(n)||(aura.score>=150?'“와, 그 근육! 운동 얼마나 하셨어요?”':'“메리 크리스마스!”'))
}
function strike(n,x,z,power){
 score('hit')
 s.hits++
 n.down=1.23;n.mad=7;n.v.set(x*power,0,z*power);n.angle=Math.atan2(-x,-z)
 shake=.16;hitStop=.065;sound(190,.23,.26,29)
 msg(n.type+'　'+(n.cop?'“거기 서세요!”':n.type.includes('산타')?'“저도 알바예요!”':n.type==='관장'?'“한 판 붙자고?”':'“오늘 크리스마스 이브라고요!”'))
 events.hit(n)
 for(let a of crowd)if(a!==n&&range(n.p,a.p)<6)a.mad=4
}
function faceAction(x,z){
 hero.angle=hero.root.rotation.y=Math.atan2(x,z)
 faceLock=.38
}
function attack(){
 if(cool>0)return
 if(held){cool=.38;return release(true)}
 swing=.31;cool=.36;s.punches++;sound(170,.13,.07,50)
 const n=citizen()
 if(n&&range(n.p)<2.13){
 dir.subVectors(n.p,player).setY(0).normalize()
 faceAction(dir.x,dir.z)
 strike(n,dir.x,dir.z,10)
 }else{
 score('miss')
 faceAction(-Math.sin(cam.rotation.y),-Math.cos(cam.rotation.y))
 }
}
function release(fire){
 if(!held){if(!fire)return;equipSnow()}
 let a=held;held=null;scene.add(a.o);items.push(a);a.o.scale.setScalar(1)
 // Aim from the hand, compensating for camera parallax and gravity.
 const yaw=cam.rotation.y
 dir.set(-Math.sin(yaw),0,-Math.cos(yaw))
 a.p.copy(player).addScaledVector(dir,.46)
 a.p.y+=keys.has('KeyC')?.98:1.42
 if(fire){
   score('throw')
   const candidate=events.snowTarget()||nearest(crowd.filter(n=>n.down<=0),n=>n.p,6)?.p
   const dist=candidate?range(candidate):0
   const lock=dist>.5&&dist<9&&facing(candidate,9)&&Math.abs((candidate.x-player.x)*dir.z-(candidate.z-player.z)*dir.x)<.36+dist*.15
   if(lock){
     dir.subVectors(candidate,a.p);dir.y=0
     const distance=dir.length()
     dir.normalize()
     dir.y=(1.26-a.p.y)/Math.max(distance,.55)+8.5*distance/256
   }else{
     dir.multiplyScalar(5.5).add(cam.position).sub(player)
     dir.y=0;dir.normalize()
     dir.y=Math.tan(follow.pitch)*(1+Math.max(0,cam.position.distanceTo(player)-1)/6)+(cam.position.y-a.p.y)/6+.16
   }
   faceAction(dir.x,dir.z)
   swing=.31
 }
 a.v.copy(dir).multiplyScalar(fire?16:2)
 a.fly=true;a.thrown=fire
 sound(320,.18,.04,60)
}
function physics(dt){
 for(let a of [...items]){
 if(!a.fly)continue
 a.v.y-=17*dt;a.p.addScaledVector(a.v,dt);a.o.rotation.z+=dt*7
 if(events.onSnowball(a)){
   score('aim')
   a.o.removeFromParent();items.splice(items.indexOf(a),1);continue
 }
 if(a.thrown&&a.p.y<2.2){
 let n=crowd.find(n=>n.down<=0&&range(a.p,n.p)<.68)
 if(n){dir.copy(a.v).normalize();strike(n,dir.x,dir.z,12);a.v.multiplyScalar(-.16);a.thrown=false}
 }
 if(Math.max(Math.abs(a.p.x),Math.abs(a.p.z))>19||a.p.y<.24){
 a.o.removeFromParent();items.splice(items.indexOf(a),1)
 }
 }
}
const waypoint=footpaths(obstacles)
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
function takeBlow(n){
 // One short recovery window for the whole crowd. The player can still move or jump.
 if(recoil>.08)return
 show.cancel()
 s.received++
 const push=n.act.elapsed<.5?.17:.58
 move(player,Math.sin(n.angle)*push,Math.cos(n.angle)*push)
 recoil=.22;shake=.27
 rustle(.1,.41,1250);sound(149,.2,.21,34)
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
 for(let n of crowd){
 const p=n.p,d=range(p)
 n.cool-=dt;n.mad-=dt;n.timer-=dt;n.down-=dt
 const reachable=y<.8&&d<1.34&&clearView(p,player,obstacles)
 const landed=react(n,aura.score,dt,d,reachable)
 const hunt=n.hunting,flee=!hunt&&n.mad>0
 let speed=hunt?4.2:flee?5:1.04
 if(n.down>0){
 if(n.seat)delete n.seat.path
 n.counter=0
 if(!n.animate)n.root.rotation.y=n.angle
 move(p,n.v.x*dt,n.v.z*dt);n.v.multiplyScalar(Math.exp(-4*dt))
 if(n.animate){n.animate(dt,0,false);continue}
 n.body.rotation.x=-1.53*Math.min(1,n.down*4,(1.24-n.down)*7)
 n.body.position.y=.25*Math.sin(Math.min(1,n.down*3)*1.57)
 continue
 }
 n.body.rotation.x=0
 if(hunt){
   const goal=pursue(n,d)
   n.angle=Math.atan2(goal.x-p.x,goal.z-p.z)
   if(n.act||d<.86)speed=0
   if(n.seat)delete n.seat.path
   if(landed)takeBlow(n)
 }else if(flee){
   n.angle=Math.atan2(player.x-p.x,player.z-p.z)+Math.PI
 }else if(n.i===0&&time<12){speed=0;n.angle=0}
 else if(n.timer<=0){n.angle+=Math.random()*4-2;n.timer=1+Math.random()*4}
 if(!hunt&&!flee&&n.storyWait){
   speed=0
   if(d<6)n.angle=Math.atan2(player.x-p.x,player.z-p.z)
 }
 const destination=n.seat
 if(!hunt&&!flee&&destination){
   const gap=range(destination,p)
   const target=waypoint(p,destination)
   speed=gap>.24?Math.min(2.6,gap*3):0
   n.angle=speed?Math.atan2(target.x-p.x,target.z-p.z):
     destination.performer?0:Math.atan2(-p.x,4.2-p.z)
 }else if(!hunt&&!flee&&night&&!final){n.angle=Math.atan2(-p.x,-p.z);speed=Math.hypot(p.x,p.z)>5?2:0}
 if(!hunt&&!flee&&!destination&&(n.attending||hero.act?.target===n&&clearView(p,player,obstacles))){speed=0;n.angle=Math.atan2(player.x-p.x,player.z-p.z)}
 if(n.animate&&flee&&n.mad>3.48&&n.mad<=4)speed=0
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
 if(gap<.72&&gap>.001)move(p,(p.x-player.x)*(.72-gap)/gap,(p.z-player.z)*(.72-gap)/gap)
 if(n.seat?.performer){
   const raised=range(n.seat,p)<.62&&!hunt&&!flee
   p.y=T.MathUtils.damp(p.y,raised?.255+.018*Math.sin(time*7):0,16,dt)
 }
 if(!n.animate)n.root.rotation.y=n.angle
 if(n.animate){n.animate(dt,speed,flee);lookAtPlayer(n,d);continue}
 let step=Math.sin(time*(speed>2?12:6)+n.i)*Math.min(.7,speed*.31)
 n.body.position.y=Math.abs(step)*.13
 for(let j=0;j<2;j++){n.legs[j].rotation.x=j?step:-step;n.arms[j].rotation.x=flee?2.5:j?-step:step}
 if(n.act)punchPose(n)
 }
}
let lastSupport=floor.kind
function update(dt,frame=dt){
 follow.unwind()
 const scoringTime=Math.max(0,Math.min(frame,duration-time))
 time+=frame;cool-=dt;recoil=Math.max(0,recoil-dt);swing=Math.max(0,swing-dt);shake=Math.max(0,shake-dt)
 let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stick.x,z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'))+stick.z
 const crouch=keys.has('KeyC'),angle=cam.rotation.y,len=Math.hypot(x,z)
 const speed=crouch?2:keys.has('ShiftLeft')||Math.hypot(stick.x,stick.z)>1.08?7:4.5
 const targetFov=speed>=7&&len>.08?72:66
 if(Math.abs(cam.fov-targetFov)>.01){
   cam.fov=T.MathUtils.damp(cam.fov,targetFov,7,dt)
   cam.updateProjectionMatrix()
 }
 const oldX=player.x,oldZ=player.z
 faceLock-=dt
 if(hero.act&&(len>.08||crouch))show.cancel()
 if(len>.08){
 let step=dt*speed/Math.max(1,len)
 move(player,(Math.cos(angle)*x+Math.sin(angle)*z)*step,(-Math.sin(angle)*x+Math.cos(angle)*z)*step)
 if(faceLock<=0)hero.angle=angle+Math.atan2(x,z)
 }
 const wasGrounded=grounded
 floor=platformAt(player,cars)
 if(floor.kind==='car'&&floor.height>y+.05){
   player.x=oldX;player.z=oldZ
   floor=platformAt(player,cars)
 }
 vy-=19*dt
 y=Math.max(floor.height,y+vy*dt)
 grounded=y===floor.height
 if(grounded)vy=0
 player.y=y
 if(!wasGrounded&&grounded&&floor.kind==='car'&&lastSupport!=='car')score('roof')
 if(grounded)lastSupport=floor.kind
 physics(dt);updateCrowd(dt)
 cam.rotation.z=shake*Math.sin(time*75)*.25
 $('flash').style.opacity=recoil*3
 if(!final)aura.tick(scoringTime,hero.act?.type)
 show.tick(dt)
 const speedNow=Math.hypot(player.x-oldX,player.z-oldZ)/Math.max(dt,.001)
 const duck=hero.step({dt,speed:Math.min(speedNow,speed),jump:grounded?0:y,duck:crouch,attack:swing/.31,held,aura:aura.score,recoil:recoil/.22})
 follow.update(player,dt,y,duck,false,hero.act)
 if(!final)events.tick(time)
 if(time>next){
 next=time+.29;const note=tune[beat++%tune.length]
 if(note!==null&&hero.act?.type!=='busk'&&!events.rehearsal&&(time<213||final))sound(523.25*2**(note/12),.65,.024)
 if(len>.08&&!y)sound(94,.11,.04,44)
 }
 if(time>=duration-4&&!night){night=true;halos.material.opacity=.12;msg('광장에 모여드는 사람들…',4)}
 if(time>=duration&&!final){
 aura.end();events.end();burst();
 final=true;halos.material.opacity=1.25;sound(392,2,.17);sound(587,2,.09)
 msg("✦　Merry Christmas　✦",3)
 }
 if(final&&!presented&&time>=duration+2.4){presented=true;showMenu(true)}
 const minutes=Math.min(180,Math.floor(time/duration*180))
 $('clock').textContent=(minutes===180?'00':21+Math.floor(minutes/60))+':'+String(minutes%60).padStart(2,'0')+'　₩'+s.cash.toLocaleString()
 renderAura(aura,conditions(),duration-time)
 let n=citizen(),choice=target()
 const act=hero.act
 $('hud').classList.toggle('performing',!!act)
 if(act){
   $('progress').style.width=(100*act.elapsed/act.duration)+'%'
   $('playing').textContent=act.title+(act.target?'':'　관객 '+aura.watchers+'명')+'　·　이동 시 취소'
 }
 const hint=events.label(aura.score>=talkThreshold?n:null)
 $('hint').textContent=hint||((n?'F 말 걸기　':'')+'E '+choice.label)
 if(matchMedia('(pointer:coarse)').matches){
   if(!hint)$('hint').textContent=$('hint').textContent.replace('E ','').replace('F ','')
   document.querySelector('[data-key=hit]').textContent=held?'투척':'주먹'
 }
 if(time>toastUntil)$('toast').textContent=''
}
function showMenu(end=false){
 active=false;keys.clear();stick.x=stick.z=0
 if(document.pointerLockElement)document.exitPointerLock()
 $('menu').hidden=false;$('hud').hidden=true
 if(intro){
   intro.quiet()
   $('prologue').hidden=true
   $('start').textContent='계속하기　→'
   $('guide').textContent='WASD 이동　 드래그로 둘러보기'
   $('story').textContent='아이와 눈사람을 만드는 동안 주민들이 삼삼오오 모여 이야기를 나눈다.'
   $('title').textContent='성탄 전야';$('title').className='end'
   return
 }
 $('again').hidden=false;$('start').textContent='계속 놀기　→'
 const result=ending(s,aura.score)
 let [name,line]=endings[result]
 if(result===5&&events.count()>0){
   name=events.count()===events.total?'네 명의 초대장':'우리 동네의 밤'
   line='오늘 밤 잘 곳을 묻기도 전에, 누군가 내 자리를 비워 뒀다.'
 }
 $('tag').textContent=end?'✦　12.25　·　MERRY CHRISTMAS':'✦　잠시 쉬는 중'
 $('title').className='end';$('title').textContent=end?name:'성탄 전야'
 const memory=end?events.summary():''
 $('story').textContent='AURA  '+Math.floor(aura.score).toLocaleString()+'점\n'+(end?line+'\n'+(memory?'\n'+memory+'\n':'')+'\n':'')+'함께한 이웃 '+events.count()+' / '+events.total+'　잔액 '+s.cash.toLocaleString()+'원\n주먹질 '+s.punches+'회　적중 '+s.hits+'회　피격 '+s.received+'회'
}
const pad=$('stick')
const guide=$('guide').textContent
let intro=null
function finishIntro(){
 intro=null
 keys.clear();stick.x=stick.z=0
 bedroll(player.x,player.z)
 $('touch').prepend(pad)
 $('guide').textContent=guide
 $('hud').hidden=false;hero.root.visible=true;begun=true
 follow.update(player,0,0,0,true)
 msg('4분 동안 아우라를 모아 근육을 키우세요!\n30점 미만일 땐 말 걸면 맞아요.',3)
 update(0)
 $('blackout').classList.add('wake')
 $('blackout').style.opacity=0
}
if(classic)$('menu').hidden=false
else{
 intro=opening({crowd,items,move,keys,stick,sound,rustle,getAudio:()=>audio,finish:finishIntro})
 $('prologue').append(pad)
 active=true
}
$('smash').onclick=()=>action('KeyE')
$('again').onclick=()=>location.reload()
$('start').onclick=()=>{
 if(final)events.resume()
 active=true;$('menu').hidden=true
 enableSound()
 if(intro){$('prologue').hidden=false;return}
 $('hud').hidden=false
 hero.root.visible=true
 if(!begun){cam.rotation.set(0,0,0);follow.update(player,0,0,0,true);begun=true;msg('아우라 30부터 안전하게 말 걸 수 있어요.',3)}
 if(classic&&matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.()?.catch(()=>msg('드래그로 시점을 움직이세요.'))
}
function action(code){
 if(!active)return
 if(code==='Escape')return showMenu()
 if(intro){
   if(code==='KeyE'){enableSound();intro.smash()}
   return
 }
 if(showKeys[code])return perform(showKeys[code])
 if(['Space','KeyE','KeyF','KeyG','hit','throw'].includes(code)){
   follow.unwind()
   show.cancel()
 }
 if(code==='Space'&&grounded){score('jump');vy=8.45;grounded=false}
 if(code==='KeyC'&&grounded&&!hero.act)score('crouch')
 if(code==='KeyE')use()
 if(code==='KeyF')talk()
 if(code==='KeyG')release(false)
 if(code==='hit')attack()
 if(code==='throw'&&cool<=0){cool=.38;release(true)}
}
onkeydown=e=>{if(active&&!e.repeat){if(intro)enableSound();keys.add(e.code);action(e.code)}}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{
 if(intro&&intro.exploring){keys.clear();stick.x=stick.z=0;return}
 if(active)showMenu()
}
document.onpointerlockchange=()=>{if(active&&!document.pointerLockElement)showMenu()}
oncontextmenu=e=>e.preventDefault()
document.onmousemove=e=>{if(document.pointerLockElement&&Math.hypot(e.movementX,e.movementY)<350)look(e.movementX,e.movementY)}
let drag
canvas.onpointerdown=e=>{
 if(!active)return
 if(intro)enableSound()
 if(!document.pointerLockElement){
   drag={x:e.clientX,y:e.clientY,id:e.pointerId,distance:0,canAttack:!intro,building:intro?.canGrab(e.clientX,e.clientY)}
   canvas.setPointerCapture(e.pointerId)
 }else if(e.pointerType==='mouse')action(e.button===2?'throw':'hit')
}
canvas.onpointermove=e=>{
 if(drag?.id===e.pointerId&&!document.pointerLockElement){
 drag.distance+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)
 if(drag.building)intro?.push(e.clientY-drag.y)
 else look(e.clientX-drag.x,e.clientY-drag.y)
 drag.x=e.clientX;drag.y=e.clientY
 }}
canvas.onpointerup=e=>{
 if(drag?.id===e.pointerId&&drag.canAttack&&drag.distance<5&&e.pointerType==='mouse'){
   action(e.button===2?'throw':'hit')
 }
}
canvas.onlostpointercapture=()=>drag=null
for(let b of document.querySelectorAll('[data-key]'))b.onpointerdown=()=>action(b.dataset.key)
pad.onpointerdown=e=>{if(intro)enableSound();pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 let r=pad.getBoundingClientRect()
 stick.x=clamp((e.clientX-r.left-53)/32,-1.3,1.3);stick.z=clamp((e.clientY-r.top-53)/32,-1.3,1.3)
 $('thumb').style.transform='translate('+stick.x*23+'px,'+stick.z*23+'px)'
}
pad.onlostpointercapture=()=>{stick.x=stick.z=0;$('thumb').style.transform=''}
if(import.meta.env.DEV)window.addEventListener('keydown',e=>{if(active&&!intro&&!final&&e.code==='F9')time=duration-5})
let last=performance.now()
function loop(now){
 const frame=Math.max(0,(now-last)/1000),dt=Math.min(.08,frame);last=now;t+=dt
 weather(dt,t);celebrate(dt)
 if(active){if(intro)intro.tick(dt,frame);else if(hitStop>0){hitStop-=dt;update(0,frame)}else update(dt,frame)}
 renderer.render(scene,cam);requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
