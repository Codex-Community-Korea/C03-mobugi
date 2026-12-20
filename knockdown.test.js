import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {knockdown,advanceFall,tumble} from './knockdown.js'
import {impulse} from './rules.js'

test('큰 충격은 공중에서 뒤로 넘어지며 가벼운 밀림은 선 채로 버틴다',()=>{
 const lift=impulse(0,true).lift
 const fall=knockdown(lift,19)
 assert(fall)
 assert(!knockdown(impulse(999,true).lift,19))
 advanceFall(fall,0,false)
 assert.equal(fall.flat,0)
 advanceFall(fall,lift/19,false)
 assert(fall.flat>.5&&fall.clip>1.9)
 assert(!fall.landed&&!fall.rise)
})

test('실제로 착지해야 일어나며 멈춘 프레임이나 낮은 프레임 속도에도 순서가 유지된다',()=>{
 for(const dt of [1/120,1/30,.08]){
   for(const flight of [.24,.96,1.24]){
     const fall=knockdown(9.3,19)
     for(let t=0;t<flight;t+=dt)assert(!advanceFall(fall,dt,false))
     assert(!fall.landed&&!fall.rise)
     assert(!advanceFall(fall,dt,true))
     assert(fall.landed&&fall.flat===1&&fall.rise===0)
     assert(!advanceFall(fall,0,true))
     assert.equal(fall.age,0)
     let elapsed=0
     while(!advanceFall(fall,dt,true)){
       elapsed+=dt
       assert(elapsed<1.36)
       if(elapsed<.44)assert.equal(fall.rise,0)
       if(elapsed>.45)assert(fall.rise>0)
     }
     assert(elapsed+dt>=1.349&&elapsed+dt<1.36+dt)
     assert.equal(fall.flat,0)
     assert.equal(fall.rise,1)
   }
 }
})

test('기본 캐릭터도 착지하면 머리가 낮아지고 두 발을 땅에 둔 채 일어난다',()=>{
 const hero={body:new Group(),arms:[new Group(),new Group()],legs:[new Group(),new Group()]}
 for(const leg of hero.legs){hero.body.add(leg);leg.position.y=.83}
 const fall=knockdown(9.3,19)
 const head=()=>hero.body.localToWorld(new Vector3(0,1.63,0))
 advanceFall(fall,.05,true)
 tumble(hero,fall)
 assert(head().y<.3)
 for(let i=0;i<90;i++){
   advanceFall(fall,1/60,true)
   tumble(hero,fall)
   for(const leg of hero.legs)assert(leg.localToWorld(new Vector3(0,-.745,0)).y>.07)
 }
 assert(head().y>1.6)
 assert(Math.abs(hero.body.position.z)<.001)
})
