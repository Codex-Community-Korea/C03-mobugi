import test from 'node:test'
import assert from 'node:assert/strict'
import {performances} from './performances.js'

function setup(){
  const hero={p:{x:0,z:0}},s={cash:1000},notes=[]
  const crowd=[2,5,8,12].map(z=>({p:{x:0,z},cool:0,down:0,mad:0}))
  const show=performances({hero,s,crowd,range:p=>p.z,sound:f=>notes.push(f),msg:()=>{}})
  return {hero,s,crowd,show,notes}
}

test('구걸을 끝내야 한 사람에게 돈을 받으며 중복 지급되지 않는다',()=>{
  const {show,s,crowd,hero}=setup()
  show.start('beg',0)
  show.tick(4)
  assert.equal(s.cash,1000)
  show.tick(.21)
  assert(s.cash>=1100&&s.cash<=1800)
  assert.equal(crowd[0].cool,45)
  show.start('beg',0)
  assert.equal(hero.act,null)
})

test('춤과 버스킹의 관객 범위 및 공연 취소',()=>{
  const {show,s,crowd,notes}=setup()
  show.start('dance',0)
  assert.deepEqual(crowd.map(show.watching),[true,true,false,false])
  show.tick(1)
  show.cancel()
  show.tick(5)
  assert.equal(s.cash,1000)
  show.start('busk',0)
  assert.deepEqual(crowd.map(show.watching),[true,true,true,false])
  for(let i=0;i<100;i++)show.tick(.05)
  assert(notes.length>30&&notes.every(Number.isFinite))
  assert(s.cash>=1300&&s.cash<=2500)
})

test('추격하는 행인, 도망가는 행인, 무대 관객, 쓰러진 사람은 팁을 주지 않는다',()=>{
  const {show,s,crowd}=setup()
  crowd[0].hunting=true
  crowd[1].mad=1
  crowd[2].seat={}
  crowd[3].p.z=3
  crowd[3].down=1
  show.start('busk',0)
  show.tick(5)
  assert.equal(s.cash,1000)
})
