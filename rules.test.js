import test from 'node:test'
import assert from 'node:assert/strict'
import {outfitAt,impulse,muscleAmount,maxAura} from './rules.js'
import {provoke,react,retaliate,flinchPose,duelFlinch,duelWindup} from './reactions.js'
import {Object3D} from 'three'
import {torso,arm,leg} from './muscles.js'

const citizen=(type='회사원')=>({i:1,down:0,mad:0,type})
function run(n,score,d=.84,seconds=2){
  let hits=0
  for(let i=0;i<seconds*60;i++)if(react(n,score,1/60,d,true))hits++
  return hits
}
test('0 이상 30 미만은 대화한 상대만 두 번 공격한다',()=>{
 for(const score of [0,1,29,29.99]){
   for(const type of ['경찰','회사원','관장','산타 대장']){
     const n=citizen(type)
     assert.equal(run(n,score),0)
     assert(provoke(n,score))
     assert.equal(run(n,score),2)
     assert(!n.hunting)
     assert.equal(run(n,score),0)
   }
 }
})
test('낮은 아우라의 선제공격은 움찔한 뒤 사거리 안에 있을 때만 반격한다',()=>{
 for(const type of ['경찰','관장','가수','회사원','산타 대장']){
   const n=citizen(type)
   retaliate(n,true)
   assert(n.flinch>0)
   assert.equal(run(n,0,.8,.28),0)
   n.flinch=0
   assert.equal(run(n,0,2,.35),0)
   assert.equal(run(n,0,.8),2)
   n.down=1
   retaliate(n,false)
   assert.equal(run(n,200),0)
   n.down=0
   assert.equal(run(n,200),2)
 }
})
test('대화 직후 30을 넘어도 시작한 공격은 마친다',()=>{
 const n=citizen()
 assert(provoke(n,29.99))
 assert.equal(run(n,30),2)
 assert(!provoke(n,30))
 assert.equal(run(n,30),0)
})
test('산타는 주먹이 닿을 때 고개와 어깨가 젖혀지고 다시 공격 자세로 돌아온다',()=>{
 const bones=['Hips','Spine','Neck','Head',...['Left','Right'].flatMap(side=>
   ['UpLeg','Leg','Foot','Arm','ForeArm'].map(part=>side+part))]
 for(const hitSide of [-1,1]){
   const n={duelist:true,hitSide,flinch:duelFlinch}
   const pose=dt=>{
     // Each frame is layered on top of the animation mixer's base pose.
     n.joints=Object.fromEntries(bones.map(name=>[name,new Object3D()]))
     flinchPose(n,dt)
     return n.joints
   }
   assert.equal(pose(duelWindup).Spine.rotation.x,0)
   const peak=pose(.05)
   assert(peak.Head.rotation.x<0&&peak.Spine.rotation.x<-.2)
   assert(peak.Spine.rotation.z*hitSide>0&&peak.Hips.position.y<0)
   const recovered=pose(.1)
   assert.equal(n.flinch,0)
   assert(recovered.Spine.rotation.x===0&&recovered.Hips.position.y===0)
 }
})
test('30부터는 정상 대화하고 음수일 때만 가만히 있어도 추격당한다',()=>{
 const n=citizen('경찰')
 assert(!provoke(n,30))
 assert.equal(run(n,30),0)
 assert.equal(run(n,-.01,8),0)
 assert(n.hunting)
 assert(run(n,-1,.8,4)>=4)
 assert.equal(run(n,0),0)
 assert(!n.hunting&&!n.act)
})
test('범위를 벗어나거나 쓰러진 상태에서는 때리지 못한다',()=>{
 const n=citizen()
 provoke(n,29)
 run(n,29,.8,.2)
 assert.equal(run(n,29,2),0)
 assert.equal(run(n,-2,.8,.2),0)
 n.down=1
 assert.equal(run(n,-2),0)
 assert(!n.hunting&&!n.act)
})
test('전신 크기와 별도로 몸통, 팔과 다리에 근육이 붙는다',()=>{
 const scores=[-20,0,30,100,150,600,999].map(muscleAmount)
 assert.equal(scores[0],0)
 assert.equal(scores[1],0)
 for(let i=2;i<scores.length;i++)assert(scores[i]>scores[i-1]&&scores[i]<=1)
 assert(torso(18,135,0)[0]>24)
 assert(arm(35,142,2)[2]>5)
 assert(leg(11,66,8)[2]>10)
 assert.equal(torso(5,158,0)[0],5)
 assert(Math.abs(arm(71,142,1)[2]-1)<.01)
})
test('아우라 단계에 맞춰 의상이 바뀌며 999에서만 무지개가 된다',()=>{
 assert.deepEqual([-1,0,29.99,30,199,200,450,750,998.9,999,1200].map(outfitAt),[0,0,0,1,1,2,3,4,4,5,5])
 assert.equal(muscleAmount(1250),muscleAmount(maxAura))
})
test('아우라가 높아지면 타격은 강해지고 피격 시 덜 날아간다',()=>{
 for(let i=1;i<=maxAura;i++){
   for(const axis of ['speed','lift']){
     assert(impulse(i)[axis]>impulse(i-1)[axis])
     assert(impulse(i,true)[axis]<impulse(i-1,true)[axis])
   }
 }
 assert.equal(impulse(0).lift,0)
 assert.equal(impulse(999,true).lift,0)
 assert(impulse(999).lift>9&&impulse(0,true).lift>9)
})
