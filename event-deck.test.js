import test from 'node:test'
import assert from 'node:assert/strict'
import {evening,eventClock} from './event-deck.js'

test('중간 사건만 겹치지 않게 섞는다',()=>{
 const input=['a','b','c','d']
 const cards=evening('intro',input,'final',3,()=>0)
 assert.equal(cards[0],'intro')
 assert.equal(cards.at(-1),'final')
 assert.equal(new Set(cards).size,5)
 assert.deepEqual(input,['a','b','c','d'])
})

test('완료된 사건은 한 번만 기록하고, 무시한 사건은 만료한다',()=>{
 const clock=eventClock(['a','b','c'],3,33)
 assert.equal(clock.advance(2),false)
 clock.advance(3)
 clock.resolve({line:'첫 사건'})
 clock.resolve({line:'중복'})
 clock.advance(10)
 assert.equal(clock.current,null)
 clock.advance(15)
 assert.equal(clock.current.id,'b')
 clock.advance(29)
 assert.equal(clock.current.id,'c')
 clock.advance(240)
 assert.equal(clock.current,null)
 assert.deepEqual(clock.log,[{id:'a',line:'첫 사건'}])
})

import {people,concertLine} from './stories.js'
test('도운 사람만 듀엣에 참여하고 다른 결말과 구분된다',()=>{
 const singer={id:'singer',kind:'friend'}, neighbor={id:'neighbor',kind:'friend'}
 assert.equal(new Set(Object.values(people).map(e=>e.actor)).size,4)
 assert.match(concertLine([singer,neighbor]),/두 사람/)
 assert.doesNotMatch(concertLine([singer,{...neighbor,kind:'hurt'}]),/두 사람/)
 assert.match(concertLine([{kind:'theft'}]),/아빠/)
 assert.equal(concertLine([]),'')
})

import {footpaths} from './footpaths.js'
test('듀엣 가수는 주차 차량과 트리를 우회해 무대로 간다',()=>{
 const obstacles=[{x:0,z:0,r:2.65},...[-9.24,-8,-6.76].map(x=>({x,z:14,r:1.02}))]
 const next=footpaths(obstacles)
 for(const p of [{x:-7.4,z:15.2},{x:0,z:-10}]){
   const seat={x:.55,z:4.19}
   for(let i=0;i<1400;i++){
     const v=next(p,seat)
     const d=Math.hypot(v.x-p.x,v.z-p.z)
     if(d<.03)break
     p.x+=.04*(v.x-p.x)/d;p.z+=.04*(v.z-p.z)/d
     for(const o of obstacles)assert.ok(Math.hypot(p.x-o.x,p.z-o.z)>=o.r+.3)
   }
   assert.ok(Math.hypot(p.x-seat.x,p.z-seat.z)<.04)
 }
})
