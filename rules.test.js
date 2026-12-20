import test from 'node:test'
import assert from 'node:assert/strict'
import {ending,muscleAmount} from './rules.js'
import {provoke,react} from './reactions.js'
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
test('대화 직후 관중 점수로 30을 넘어도 시작한 공격은 마친다',()=>{
 const n=citizen()
 assert(provoke(n,29.99))
 assert.equal(run(n,30),2)
 assert(!provoke(n,30))
 assert.equal(run(n,30),0)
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
test('몸통, 팔과 다리가 굵어지며 머리와 손의 크기는 유지된다',()=>{
 const scores=[-20,0,30,100,150,600,10000].map(muscleAmount)
 assert.equal(scores[0],0)
 assert.equal(scores[1],0)
 for(let i=2;i<scores.length;i++)assert(scores[i]>scores[i-1]&&scores[i]<=1)
 assert(torso(18,135,0)[0]>24)
 assert(arm(35,142,2)[2]>5)
 assert(leg(11,66,8)[2]>10)
 assert.equal(torso(5,158,0)[0],5)
 assert(Math.abs(arm(71,142,1)[2]-1)<.01)
})
test('엔딩은 아우라, 적중 수, 잔액 순으로 결정된다',()=>{
 const s={cash:1000,hits:0}
 assert.equal(ending(s,0),5)
 s.cash=2500
 assert.equal(ending(s,30),4)
 s.hits=3
 assert.equal(ending(s,30),3)
 assert.equal(ending(s,150),2)
 assert.equal(ending(s,600),1)
 assert.equal(ending(s,-1),0)
})
