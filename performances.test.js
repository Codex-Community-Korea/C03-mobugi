import test from 'node:test'
import assert from 'node:assert/strict'
import {performances} from './performances.js'
import {react} from './reactions.js'

function setup(score=30){
  const hero={p:{x:0,z:0}},s={cash:1000,begged:0},notes=[]
  const crowd=[2,5,8,12].map(z=>({p:{x:0,z},cool:0,down:0,mad:0}))
  const show=performances({hero,s,crowd,range:p=>p.z,aura:{score},sound:f=>notes.push(f),msg:()=>{}})
  return {hero,s,crowd,show,notes}
}

test('구걸을 끝내야 한 사람에게 돈을 받으며 중복 지급되지 않는다',()=>{
  const {show,s,crowd,hero}=setup()
  show.start('beg',0)
  show.tick(4)
  assert.equal(s.cash,1000)
  assert.equal(s.begged,0)
  show.tick(.21)
  assert(s.cash>=1100&&s.cash<=1800)
  assert.equal(s.begged,s.cash-1000)
  assert.equal(crowd[0].cool,45)
  show.start('beg',0)
  assert.equal(hero.act,null)
  const earned=s.begged
  show.start('dance',0)
  show.tick(5)
  assert.equal(s.begged,earned)
  assert(s.cash>1000+earned)
})

test('구세군이 가까우면 더 가까운 행인과 팁 대기 시간을 무시하고 끝까지 빌어야 한다',()=>{
  const {show,s,crowd,hero}=setup(0)
  const volunteer=crowd[1]
  volunteer.cool=16
  show.start('beg',0,volunteer)
  assert(!hero.act)
  volunteer.p.z=3
  show.start('beg',0,volunteer)
  assert.equal(hero.act.target,volunteer)
  assert(!show.tick(3))
  show.cancel()
  assert(!show.tick(5))
  show.start('beg',0,volunteer)
  assert.deepEqual(show.tick(4.3),{type:'help',target:volunteer})
  assert(!show.tick(5))
  assert.equal(s.cash,1000)
  assert.equal(s.begged,0)
  assert.equal(volunteer.cool,16)
})

test('춤의 관객 범위 및 취소, 플레이어 버스킹 차단',()=>{
  const {show,s,crowd,notes}=setup()
  show.start('dance',0)
  assert.deepEqual(crowd.map(show.watching),[true,true,false,false])
  show.tick(1)
  show.cancel()
  show.tick(5)
  assert.equal(s.cash,1000)
  show.start('busk',0)
  assert(!crowd.some(show.watching))
  show.tick(5)
  assert.equal(s.cash,1000)
  show.start('dance',0)
  for(let i=0;i<100;i++)show.tick(.05)
  assert(notes.length>10&&notes.every(Number.isFinite))
  assert(s.cash>=1200&&s.cash<=1600)
})

test('추격하는 행인, 도망가는 행인, 무대 관객, 쓰러진 사람은 팁을 주지 않는다',()=>{
  const {show,s,crowd}=setup()
  crowd[0].hunting=true
  crowd[1].mad=1
  crowd[2].seat={}
  crowd[3].p.z=3
  crowd[3].down=1
  show.start('dance',0)
  show.tick(5)
  assert.equal(s.cash,1000)
})

test('아우라 0에서 구걸을 취소하면 행인이 반격하지 않는다',()=>{
  const {show,hero,crowd}=setup(0)
  show.start('beg',0)
  show.tick(1.8)
  assert.equal(hero.act.type,'beg')
  assert(!crowd[0].provoked)
  show.cancel()
  assert(!show.tick(5))
  assert(!crowd[0].provoked&&!crowd[0].engaged)
})

test('구걸에 화난 행인의 주먹이 닿지 않으면 피격이나 보상 없이 일어난다',()=>{
  const {show,hero,crowd,s}=setup(0)
  show.start('beg',0)
  show.tick(2.1)
  for(let i=0;i<150;i++){
    assert(!react(crowd[0],0,1/30,2,false))
    assert(!show.tick(1/30))
  }
  assert(!hero.act&&!crowd[0].engaged)
  assert.deepEqual(s,{cash:1000,begged:0})
})

test('아우라 0이면 행인이 다가와 첫 주먹을 맞힐 때까지 무릎을 꿇고 빈손으로 구걸을 끝낸다',()=>{
  const {show,hero,crowd,s}=setup(0)
  const n=crowd[0]
  show.start('beg',0)
  show.tick(2)
  assert(!n.provoked&&!show.attacker)
  show.tick(.15)
  assert.equal(show.attacker,n)
  let landed=false
  for(let i=0;i<90&&!landed;i++){
    landed=react(n,0,1/30,i<30?2:1,true)
    assert(!show.tick(1/30))
    assert.equal(show.attacker,n)
    assert(hero.act.elapsed>1.2&&hero.act.duration-hero.act.elapsed>=1.2)
  }
  assert(landed)
  show.cancel()
  assert(!hero.act&&!show.attacker&&!n.engaged)
  assert.equal(n.cool,0)
  assert.deepEqual(s,{cash:1000,begged:0})
})
