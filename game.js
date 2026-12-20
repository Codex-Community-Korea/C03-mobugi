import {makeHero} from './hero.js'
import {followCamera} from './follow.js'
import {footpaths} from './footpaths.js'
import {encounters} from './encounters.js'
import {loadCast} from './cast.js'
import {scene,cam,T,group,part,renderer,weather,obstacles,shops,halos,burst,celebrate} from './world.js'
import {person,prop,kitten} from './actors.js'
import {level,ending,endings} from './rules.js'
const $=id=>document.getElementById(id),canvas=renderer.domElement
const hero=makeHero(),follow=followCamera(cam,obstacles)
const player=hero.p,dir=new T.Vector3(),keys=new Set(),stick={x:0,z:0}
const s={cash:1000,heat:0,hits:0,cats:0,gifts:0,punches:0,chases:0,food:0,pet:0}
const crowd=['산타 알바생','회사원','관장','가수','회사원','붕어빵 사장님','회사원','거리의 이웃','관장','회사원','가수','회사원','취객','회사원','경찰','경찰','산타 대장'].map((type,i)=>person(type,i,...[[-.6,11],[3,8],[-4,7],[4,2],[-6,-2],[-7,9.7],[5,-11],[-10,10],[11,12],[12,-6],[-12,0],[-3,-12],[2,-16],[15,4],[9,2],[-11,-5],[0,-18]][i]))
loadCast([...crowd,hero]).catch(error=>console.warn("Mixamo fallback",error))
const cats=[kitten(2,13),kitten(-6,-10),kitten(6,-5)]
const items=[]
let presented=false,held=null,active=false,begun=false,time=0,t=0,toastUntil=0,vy=0,y=0,cool=0,swing=0,shake=0,grace=0,faceLock=0,final=false,night=false,escaped=0,hitStop=0,catFood=0
const duration=240
const range=(a,b=player)=>Math.hypot(a.x-b.x,a.z-b.z)
const clamp=T.MathUtils.clamp
function alarm(){
 const old=level(s.heat)
 s.heat=Math.min(8,s.heat+4);escaped=0
 if(old<3)s.chases++
}
const events=encounters({crowd,cats,s,msg,sound,range,player,stock:()=>{grace=12;s.food++},alarm})
function drop(name,x,z){
 const o=prop(name);o.position.set(x,name==='바게트'?.115:name==='빈 병'?.21:.25,z)
 if(x||z)move(o.position,0,0,.32)
 const item={o,name,p:o.position,v:new T.Vector3(),fly:false}
 items.push(item);return item
}
for(let [x,z] of [[.45,14.5],[-6,3],[4,-9],[10,10],[-8,-11]])drop('바게트',x,z).o.rotation.z=1.52
for(let [x,z] of [[-1.7,13],[4,5],[-3,3],[1,-5],[-7,-4]])drop('선물',x,z)
for(let i=0;i<16;i++)drop('빈 병',Math.sin(i*2.4)*(6+i*.7),Math.cos(i*2.4)*(6+i*.7))
for(let i of [-1,1])part(scene,-3.5+i*1.3,.61,17.6,.1,1.2,2.4,0x925633)
part(scene,-3.5,.65,18.7,2.6,1.3,.1,0x925633);part(scene,-3.5,.07,17.65,2.5,.11,2,0xad734e)
part(scene,-3.5,.18,18,1.94,.15,.77,0x973742)
cam.position.set(0,1.7,16);cam.rotation.set(.19,.22,0)
let audio,beat=0,next=0
const tune=[4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,4,2,2,4,2,null,7,null]
function sound(freq,len=.16,vol=.05,end=freq){
 if(!audio||!active)return
 const now=audio.currentTime,g=audio.createGain(),o=audio.createOscillator()
 o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+len)
 g.gain.setValueAtTime(vol,now);g.gain.exponentialRampToValueAtTime(.0001,now+len)
 o.connect(g).connect(audio.destination);o.start();o.stop(now+len)
}
function msg(text,d=1.9){$('toast').textContent=text;toastUntil=time+d}
function look(dx,dy){
 if(!active)return
 cam.rotation.y-=dx*.0027;follow.tilt(follow.pitch-dy*.0027)
}
function move(p,dx,dz,r=.36){
 p.x+=dx;p.z+=dz
 for(let a of obstacles){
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
 let cat=nearest(cats,c=>c.position,2.25)
 if(cat)return {label:catFood?'간식 주기':'고양이 쓰다듬기',cat}
 let shop=nearest(shops,a=>a,3.7)
 if(shop)return {label:shop.name+' 구매 '+shop.price+'원',shop}
 let item=nearest(items.filter(a=>!a.fly),a=>a.p,2.65)
 if(!held&&item)return {label:item.name+(item.name==='빈 병'?' 팔기 +200원':' 줍기'),item}
 return {label:held?held.name==='바게트'?'바게트 먹기':'내려놓기':'눈 뭉치기'}
}
function equip(item){
 toastUntil=0;held=item;items.splice(items.indexOf(item),1);hero.grip.add(item.o)
 item.p.set(0,item.name==='바게트'?.23:0,.035);item.o.scale.setScalar(.78);item.o.rotation.set(0,0,.08)
}
function consume(){held.o.removeFromParent();held=null}
function use(){
 let {cat,shop,item}=target()
 if(cat){
 if(catFood){catFood--;s.cats++;cat.follow=true;msg('간식을 먹은 고양이가 따라온다!')}
 else{msg('고르릉…　마켓에서 고양이 간식을 살 수 있어요');s.pet++}
 cat.jump=.45;sound(650,.33,.08,1050)
 }else if(shop){
 if(s.cash<shop.price)return msg('돈이 부족해요. 빈 병을 주워 팔아보세요.')
 if(shop.name==='선물 가게'&&held)return msg('먼저 손에 든 걸 내려놓으세요.')
 s.cash-=shop.price;msg(shop.name+'　−'+shop.price+'원')
 if(shop.name==='선물 가게')equip(drop('선물',0,0))
 else if(shop.name==='고양이 간식')catFood++
 else{s.food++;grace=6;msg('몸이 따뜻해졌다! 6초간 이동 속도 증가')}
 }else if(item){
 if(item.name==='빈 병'){items.splice(items.indexOf(item),1);item.o.removeFromParent();s.cash+=200;msg('빈 병 판매　+200원')}
 else equip(item)
 }else if(!held)equip(drop('눈덩이',0,0))
 else if(held.name==='바게트'){consume();s.food++;grace=6;msg('바삭! 6초간 이동 속도 증가')}
 else release(false)
 sound(520,.22,.055,860)
}
function talk(){
 const n=citizen()
 if(!n)return msg('가까운 사람을 바라보세요.')
 if(held?.name==='선물'){
 consume();s.gifts++;s.heat=Math.max(0,s.heat-2);n.mad=0;msg('“이걸 저한테요? 메리 크리스마스!”');sound(783);return
 }
 if(events.recall(n)&&n.cool<=0){
   n.cool=6;return msg(events.recall(n),3)
 }
 if(n.cool>0||n.guard)return msg(n.guard?'“오늘은 사고 치지 맙시다.”':'“아까 드렸잖아요!”')
 let amount=100*(1+Math.floor(Math.random()*8));n.cool=45;s.cash+=amount;msg('“따뜻한 거 사 드세요.”　+'+amount+'원')
}
function strike(n,x,z,power){
 let old=level(s.heat)
 s.hits++;s.heat=Math.min(8,s.heat+2);escaped=0
 if(old<3&&level(s.heat)>=3)s.chases++
 n.down=1.23;n.mad=7;n.v.set(x*power,0,z*power);n.angle=Math.atan2(-x,-z)
 shake=.16;hitStop=.065;sound(190,.23,.26,29)
 msg(n.type+'　'+(n.cop?'“거기 서세요!”':n.type.includes('산타')?'“저도 알바예요!”':n.type==='관장'?'“한 판 붙자고?”':'“오늘 크리스마스 이브라고요!”'))
 events.hit(n)
 for(let a of crowd)if(!a.guard&&a!==n&&range(n.p,a.p)<6)a.mad=4
}
function faceAction(x,z){
 hero.angle=hero.root.rotation.y=Math.atan2(x,z)
 faceLock=.38
}
function attack(){
 if(cool>0)return
 if(held&&held.name!=='바게트'){cool=.38;return release(true)}
 swing=.31;cool=.36;s.punches++;sound(170,.13,.07,50)
 const n=citizen()
 if(n&&range(n.p)<(held?2.55:2.13)){
 dir.subVectors(n.p,player).setY(0).normalize()
 faceAction(dir.x,dir.z)
 strike(n,dir.x,dir.z,held?15:10)
 }else{
 faceAction(-Math.sin(cam.rotation.y),-Math.cos(cam.rotation.y))
 }
}
function release(fire){
 if(!held){if(!fire)return;equip(drop('눈덩이',0,0))}
 let a=held;held=null;scene.add(a.o);items.push(a);a.o.scale.setScalar(1)
 // Aim from the hand, compensating for camera parallax and gravity.
 const yaw=cam.rotation.y
 dir.set(-Math.sin(yaw),0,-Math.cos(yaw))
 a.p.copy(player).addScaledVector(dir,.46)
 a.p.y+=keys.has('KeyC')?.98:1.42
 if(fire){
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
   a.o.removeFromParent();items.splice(items.indexOf(a),1);continue
 }
 if(a.thrown&&a.p.y<2.2){
 let n=crowd.find(n=>n.down<=0&&range(a.p,n.p)<.68)
 if(n){dir.copy(a.v).normalize();strike(n,dir.x,dir.z,12);a.v.multiplyScalar(-.16);a.thrown=false}
 }
 if(Math.max(Math.abs(a.p.x),Math.abs(a.p.z))>19||a.p.y<.24){
 a.fly=false;a.p.y=a.name==='바게트'?.115:.25;move(a.p,0,0,.3);a.o.rotation.set(0,0,a.name==='바게트'?1.56:0)
 if(a.name==='눈덩이'){a.o.removeFromParent();items.splice(items.indexOf(a),1)}
 }
 }
}
const waypoint=footpaths(obstacles)
function updateCrowd(dt){
 let threat=false
 for(let n of crowd){
 const p=n.p,d=range(p),boss=n.type==='산타 대장'
 n.cool-=dt;n.mad-=dt;n.timer-=dt;n.down-=dt
 let hunt=n.guard?(boss?level(s.heat)===5:level(s.heat)>=(n.i===14?3:4)):n.type==='관장'&&n.mad>0
 let flee=!n.guard&&!hunt&&n.mad>0,speed=hunt?(boss?6:4.2):flee?5:1.04
 if(n.down>0){
 if(n.seat)delete n.seat.path
 if(n.queue)delete n.queue.path
 n.counter=0
 if(!n.animate)n.root.rotation.y=n.angle
 move(p,n.v.x*dt,n.v.z*dt);n.v.multiplyScalar(Math.exp(-4*dt))
 if(n.animate){n.animate(dt,0,false);continue}
 n.body.rotation.x=-1.53*Math.min(1,n.down*4,(1.24-n.down)*7)
 n.body.position.y=.25*Math.sin(Math.min(1,n.down*3)*1.57)
 continue
 }
 n.body.rotation.x=0
 if(hunt||flee){
 n.angle=Math.atan2(player.x-p.x,player.z-p.z)+(flee?Math.PI:0)
 if(hunt&&d<6)threat=true
 if(hunt&&d<1.12&&y<.8){
 if(n.guard){
 const fine=Math.min(300,s.cash);s.cash-=fine;s.heat=0;player.set(0,0,16);vy=y=0
 hero.angle=hero.root.rotation.y=Math.PI
 cam.rotation.set(0,0,0);follow.tilt(-.145);follow.update(player,0,0,0,true)
 msg('벤치에서 눈을 떴다…　벌금 '+fine+'원',3)
 }else{n.mad=0;n.counter=.74;move(player,Math.sin(n.angle)*2,Math.cos(n.angle)*2);msg('“운동 좀 하셔야겠어요.”')}
 $('flash').style.opacity=.8;setTimeout(()=>$('flash').style.opacity=0,250);sound(240,.45,.12,52)
 }
 }else if(n.i===0&&time<12){speed=0;n.angle=0}
 else if(n.timer<=0){n.angle+=Math.random()*4-2;n.timer=1+Math.random()*4}
 if(!hunt&&!flee&&(n.storyWait||n.i===5)){
   speed=0
   if(d<6)n.angle=Math.atan2(player.x-p.x,player.z-p.z)
 }
 if(n.queue?.until<time)delete n.queue
 const destination=n.seat||n.queue
 if(!hunt&&!flee&&destination){
   const gap=range(destination,p)
   const target=waypoint(p,destination)
   speed=gap>.24?Math.min(2.6,gap*3):0
   n.angle=speed?Math.atan2(target.x-p.x,target.z-p.z):
     destination.performer?0:n.seat?Math.atan2(-p.x,4.2-p.z):Math.PI
 }else if(night&&!final){n.angle=Math.atan2(-p.x,-p.z);speed=Math.hypot(p.x,p.z)>5?2:0}
 if(!hunt&&!flee&&!destination&&d<2.4){speed=0;n.angle=Math.atan2(player.x-p.x,player.z-p.z)}
 if(n.animate&&((flee&&n.mad>3.48&&n.mad<=4)||n.counter>0))speed=0
 let x=p.x,z=p.z
 move(p,Math.sin(n.angle)*speed*dt,Math.cos(n.angle)*speed*dt)
 if(speed&&Math.hypot(p.x-x,p.z-z)<speed*dt*.25){
 if(destination)delete destination.path
 if(hunt||destination)move(p,Math.cos(n.angle)*speed*dt,-Math.sin(n.angle)*speed*dt)
 else n.angle+=1.75
 }
 if(d<.72&&d>.001)move(p,(p.x-player.x)*(.72-d)/d,(p.z-player.z)*(.72-d)/d)
 if(n.seat?.performer){
   const raised=range(n.seat,p)<.62&&!hunt&&!flee
   p.y=T.MathUtils.damp(p.y,raised?.255+.018*Math.sin(time*7):0,16,dt)
 }
 if(!n.animate)n.root.rotation.y=n.angle
 if(n.animate){n.animate(dt,speed,flee);continue}
 let step=Math.sin(time*(speed>2?12:6)+n.i)*Math.min(.7,speed*.31)
 n.body.position.y=Math.abs(step)*.13
 for(let j=0;j<2;j++){n.legs[j].rotation.x=j?step:-step;n.arms[j].rotation.x=flee?2.5:j?-step:step}
 }
 escaped+=dt
 if(s.heat&&!threat&&escaped>7){s.heat=Math.max(0,s.heat-2);escaped=3}
 for(let c of cats){
 let p=c.position;c.rotation.y=Math.atan2(player.x-p.x,player.z-p.z)
 c.jump=Math.max(0,(c.jump||0)-dt);p.y=Math.sin(c.jump*7)*.29
 if(c.follow&&range(p)>1.6)move(p,Math.sin(c.rotation.y)*dt*3,Math.cos(c.rotation.y)*dt*3)
 }
}
function update(dt){
 time+=dt;cool-=dt;grace-=dt;swing=Math.max(0,swing-dt);shake=Math.max(0,shake-dt)
 let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+stick.x,z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'))+stick.z
 const crouch=keys.has('KeyC'),angle=cam.rotation.y,len=Math.hypot(x,z)
 let speed=(crouch?2:keys.has('ShiftLeft')||Math.hypot(stick.x,stick.z)>1.08?7:4.5)*(grace>0?1.4:1)
 const targetFov=speed>=7&&len>.08?72:66
 if(Math.abs(cam.fov-targetFov)>.01){
   cam.fov=T.MathUtils.damp(cam.fov,targetFov,7,dt)
   cam.updateProjectionMatrix()
 }
 const oldX=player.x,oldZ=player.z
 faceLock-=dt
 if(len>.08){
 let step=dt*speed/Math.max(1,len)
 move(player,(Math.cos(angle)*x+Math.sin(angle)*z)*step,(-Math.sin(angle)*x+Math.cos(angle)*z)*step)
 if(faceLock<=0)hero.angle=angle+Math.atan2(x,z)
 }
 vy-=19*dt;y=Math.max(0,y+vy*dt)
 if(!y)vy=0
 player.y=y
 cam.rotation.z=shake*Math.sin(time*75)*.25
 physics(dt);updateCrowd(dt)
 const speedNow=Math.hypot(player.x-oldX,player.z-oldZ)/Math.max(dt,.001)
 const duck=hero.step({dt,speed:Math.min(speedNow,speed),jump:y,duck:crouch,attack:swing/.31,held})
 follow.update(player,dt,y,duck)
 if(!final)events.tick(time)
 if(time>next){
 next=time+.29;const note=tune[beat++%tune.length]
 if(note!==null&&!events.rehearsal&&(time<213||final))sound(523.25*2**(note/12),.65,.024)
 if(len>.08&&!y)sound(94,.11,.04,44)
 }
 if(time>=duration-4&&!night){night=true;halos.material.opacity=.12;msg('광장에 모여드는 사람들…',4)}
 if(time>=duration&&!final){
 events.end();burst();
 final=true;halos.material.opacity=1.25;sound(392,2,.17);sound(587,2,.09)
 msg("✦　Merry Christmas　✦",3)
 }
 if(final&&!presented&&time>=duration+2.4){presented=true;showMenu(true)}
 let minutes=Math.min(180,Math.floor(time/duration*180)),heat=level(s.heat)
 $('clock').textContent=(minutes===180?'00':21+Math.floor(minutes/60))+':'+String(minutes%60).padStart(2,'0')+'　₩'+s.cash.toLocaleString()+(catFood?'　🐟 '+catFood:'')
 $('heat').textContent=['','착한 아이','장난꾸러기','경찰 출동','추격 중','산타도 포기함'][heat]+'　'+'★'.repeat(heat)+'☆'.repeat(5-heat)
 let n=citizen(),choice=target()
 $('hint').textContent=(held&&!choice.label.includes(held.name)?held.name+'　':'')+(n?(held?.name==='선물'?'F 선물하기':'F 말 걸기')+'　':'')+(choice.label.startsWith('G')?choice.label:'E '+choice.label)
 if(matchMedia('(pointer:coarse)').matches){$('hint').textContent=$('hint').textContent.replace('E ','').replace('F ','');document.querySelector('[data-key=hit]').textContent=held?(held.name==='바게트'?'휘두르기':'투척'):'주먹'}
 if(time>toastUntil)$('toast').textContent=''
}
function showMenu(end=false){
 active=false;keys.clear();stick.x=stick.z=0
 if(document.pointerLockElement)document.exitPointerLock()
 $('menu').hidden=false;$('hud').hidden=true
 $('again').hidden=false;$('start').textContent='계속 놀기　→'
 const result=ending(s)
 let [name,line]=endings[result]
 if(result===5&&events.count()>0){
   name=events.count()===6?'여섯 명의 초대장':'우리 동네의 밤'
   line='오늘 밤 잘 곳을 묻기도 전에, 누군가 내 자리를 비워 뒀다.'
 }
 $('tag').textContent=end?'✦　12.25　·　MERRY CHRISTMAS':'✦　잠시 쉬는 중'
 $('title').className='end';$('title').textContent=end?name:'성탄 전야'
 const memory=end?events.summary():''
 $('story').textContent=(end?line+'\n'+(memory?'\n'+memory+'\n':'')+'\n':'')+'함께한 이웃 '+events.count()+' / 6　'+'주먹질 '+s.punches+'회　적중 '+s.hits+'회　경찰 출동 '+s.chases+'회\n선물 '+s.gifts+'개　고양이 쓰다듬기 '+s.pet+'회　잔액 '+s.cash+'원'
}
$('again').onclick=()=>location.reload()
$('start').onclick=()=>{
 if(final)events.resume()
 active=true;$('menu').hidden=true;$('hud').hidden=false
 hero.root.visible=true
 if(!begun){cam.rotation.set(0,0,0);follow.update(player,0,0,0,true);begun=true;msg('발밑의 바게트를 주워 보세요.',2)}
 if(matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.()?.catch(()=>msg('드래그로 시점을 움직이세요.'))
 audio??=new AudioContext();audio.resume()
}
function action(code){
 if(!active)return
 if(code==='Escape')showMenu()
 if(code==='Space'&&!y)vy=6.8
 if((code==='KeyE'||code==='KeyF')&&events.input(code))return
 if(code==='KeyE')use()
 if(code==='KeyF')talk()
 if(code==='KeyG')release(false)
 if(code==='hit')attack()
 if(code==='throw'&&cool<=0){cool=.38;release(true)}
}
onkeydown=e=>{if(active&&!e.repeat){keys.add(e.code);action(e.code)}}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{if(active)showMenu()}
document.onpointerlockchange=()=>{if(active&&!document.pointerLockElement)showMenu()}
oncontextmenu=e=>e.preventDefault()
document.onmousemove=e=>{if(document.pointerLockElement&&Math.hypot(e.movementX,e.movementY)<350)look(e.movementX,e.movementY)}
let drag
canvas.onpointerdown=e=>{
 if(!active)return
 if(!document.pointerLockElement){drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)}
 if(e.pointerType==='mouse')action(e.button===2?'throw':'hit')
}
canvas.onpointermove=e=>{
 if(drag?.id===e.pointerId&&!document.pointerLockElement){
 look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY
 }}
canvas.onlostpointercapture=()=>drag=null
for(let b of document.querySelectorAll('[data-key]'))b.onpointerdown=()=>action(b.dataset.key)
const pad=$('stick')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 let r=pad.getBoundingClientRect()
 stick.x=clamp((e.clientX-r.left-53)/32,-1.3,1.3);stick.z=clamp((e.clientY-r.top-53)/32,-1.3,1.3)
 $('thumb').style.transform='translate('+stick.x*23+'px,'+stick.z*23+'px)'
}
pad.onlostpointercapture=()=>{stick.x=stick.z=0;$('thumb').style.transform=''}
if(import.meta.env.DEV)window.addEventListener('keydown',e=>{if(active&&!final&&e.code==='F9')time=duration-5})
let last=performance.now()
function loop(now){
 let dt=Math.min(.08,(now-last)/1000);last=now;t+=dt
 weather(dt,t);celebrate(dt)
 if(active){if(hitStop>0)hitStop-=dt;else update(dt)}
 renderer.render(scene,cam);requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
