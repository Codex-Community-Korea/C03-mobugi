import assert from 'node:assert/strict'
import test from 'node:test'
import {createAura,audienceMultiplier,clearView,situation} from './aura.js'
import {platformAt} from './platforms.js'

function scene(count){
  const player={x:0,y:0,z:0},obstacles=[]
  const crowd=Array.from({length:count},(_,i)=>({
    p:{x:0,y:0,z:-3-i*.4},down:0,root:{rotation:{y:0}}
  }))
  const aura=createAura(crowd,player,obstacles)
  return {aura,player,crowd,obstacles}
}

test('0명부터 17명까지 모든 구간에서 관중 배율이 선형이다',()=>{
  const expected=[.5,1,1.25,1.5,1.75,2,7/3,8/3,3,3.5,4,4.5,5,6,7,8,11.5,15]
  expected.forEach((m,n)=>assert(Math.abs(audienceMultiplier(n)-m)<1e-8))
})
test('등을 보이거나 쓰러지거나 가려지거나 멀어지면 관중에서 빠진다',()=>{
  const {aura,crowd,obstacles,player}=scene(5)
  for(const n of crowd)n.interest=1
  crowd[0].gaze=Math.PI
  crowd[1].down=1
  crowd[2].p.z=-17
  aura.tick(.01)
  assert.equal(aura.watchers,2)
  obstacles.push({x:0,z:-1,r:.4})
  aura.tick(.01)
  assert.equal(aura.watchers,0)
  obstacles[0].height=1.54
  player.y=1.535
  assert(clearView(crowd[3].p,player,obstacles))
})
test('주변 시선이 관심을 끌지만 실제로 돌아본 후에만 집계된다',()=>{
  const {aura,crowd}=scene(2)
  crowd[1].gaze=Math.PI
  crowd[0].interest=.95
  for(let i=0;i<30;i++)aura.tick(.1)
  assert.equal(aura.watchers,1)
  assert(crowd[1].attending)
  crowd[1].gaze=0
  aura.tick(.1)
  assert.equal(aura.watchers,2)
  assert(aura.score>0)
  for(let i=0;i<150;i++)aura.tick(.1)
  assert.equal(aura.watchers,0)
  assert.equal(aura.hype,0)
  aura.excite('busk')
  aura.tick(.01)
  assert.equal(aura.watchers,2)
})
test('한 명의 약한 관심도 매초 보상하고 곁에 서 있기만 하면 관심이 식는다',()=>{
  const {aura,crowd}=scene(1)
  crowd[0].p.z=-2
  aura.tick(.5)
  assert.equal(aura.score,0)
  aura.tick(.5)
  assert.equal(aura.watchers,1)
  assert(aura.hype>0&&aura.hype<.16)
  assert.equal(aura.score,aura.perSecond)
  aura.tick(2)
  assert.equal(aura.watchers,0)
  assert.equal(aura.perSecond,0)
})
test('반복하면 고갈되고 다른 행동과 휴식으로 각각 한 단계씩 회복된다',()=>{
  const {aura}=scene(0)
  assert.deepEqual(Array.from({length:5},()=>aura.award('jump',{}).points),[2,1,.4,0,0])
  aura.award('sell',{})
  assert.equal(aura.freshnessAt('jump'),.2)
  aura.tick(8)
  assert.equal(aura.freshnessAt('jump'),.5)
  aura.tick(8)
  assert.equal(aura.freshnessAt('jump'),1)
})
test('상황을 곱하고 굴욕에도 관중 배율을 적용하며 종료 후에는 점수를 고정한다',()=>{
  const {aura,crowd}=scene(17)
  for(const n of crowd)n.interest=1
  const context={car:true,chase:true,danger:true}
  assert.equal(situation(context).multiplier,1.75*1.8*1.6)
  const result=aura.award('busk',context)
  assert.equal(result.points,48*15*1.75*1.8*1.6)
  assert(aura.score>100)
  assert.equal(aura.award('miss',{}).points,-5*15)
  aura.end()
  const frozen=aura.score
  aura.award('dance',{});aura.tick(9)
  assert.equal(aura.score,frozen)
})
test('같은 자동차에서도 방향에 따라 보닛과 지붕 높이가 달라진다',()=>{
  const cars=[{x:7,z:12,yaw:Math.PI/2}]
  assert.equal(platformAt({x:0,z:4.4},cars).kind,'stage')
  assert.equal(platformAt({x:7,z:12},cars).height,1.535)
  assert.equal(platformAt({x:8.8,z:12},cars).height,1.01)
  assert.equal(platformAt({x:7,z:14},cars).kind,null)
})
