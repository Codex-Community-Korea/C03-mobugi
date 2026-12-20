import assert from 'node:assert/strict'
import test from 'node:test'
import {createAura,audienceMultiplier,clearView,situation,actions} from './aura.js'
import {platformAt} from './platforms.js'

function scene(count,freeScoring=true){
  const player={x:0,y:0,z:0},obstacles=[]
  const crowd=Array.from({length:count},(_,i)=>({
    p:{x:0,y:0,z:-3-i*.4},down:0,root:{rotation:{y:0}}
  }))
  const aura=createAura(crowd,player,obstacles,{freeScoring})
  return {aura,player,crowd,obstacles}
}

test('본편은 주변의 자유 행동에 시선을 빼앗기지 않고 목표에만 점수를 준다',()=>{
  const {aura,crowd}=scene(17,false)
  for(const initial of [0,30]){
    aura.reward(initial)
    for(const n of crowd)n.interest=1
    for(const type of Object.keys(actions)){
      aura.tick(1,'dance')
      assert.equal(aura.award(type,{car:true,chase:true,danger:true}).points,0)
    }
    assert(!aura.watchers&&!aura.hype)
    assert.equal(aura.perSecond,0)
    assert.equal(aura.score,initial)
  }
})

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
  assert(!crowd[1].attending)
  crowd[1].gaze=0
  aura.tick(.1)
  assert.equal(aura.watchers,2)
  assert(aura.score>0)
  for(let i=0;i<150;i++)aura.tick(.1)
  assert.equal(aura.watchers,0)
  assert.equal(aura.hype,0)
  aura.excite('dance')
  aura.tick(.01)
  assert.equal(aura.watchers,2)
})
test('플레이어가 지나가도 대화를 유지하고 직접 대화한 상대만 잠시 쳐다본다',()=>{
  const {aura,crowd}=scene(2,false)
  for(const n of crowd)n.p.z=-1.5
  aura.tick(.2)
  assert(!crowd.some(n=>n.attending))
  crowd[0].engaged=1
  aura.tick(.2)
  assert(crowd[0].attending&&!crowd[1].attending)
  aura.tick(1)
  assert(!crowd.some(n=>n.attending))
})
test('반복하면 고갈되고 다른 행동과 휴식으로 각각 한 단계씩 회복된다',()=>{
  const {aura}=scene(0)
  assert.deepEqual(Array.from({length:5},()=>aura.award('jump',{}).points),[2,1,.4,0,0])
  aura.award('crouch',{})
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
  const result=aura.award('dance',context)
  assert.equal(result.points,999)
  assert.equal(aura.score,999)
  assert.equal(aura.award('dance',{}).points,0)
  assert.equal(aura.award('miss',{}).points,-5*15)
  aura.end()
  const frozen=aura.score
  aura.award('dance',{});aura.tick(9);aura.reward(300)
  assert.equal(aura.score,frozen)
})
test('같은 자동차에서도 방향에 따라 보닛과 지붕 높이가 달라진다',()=>{
  const cars=[{x:7,z:12,yaw:Math.PI/2}]
  assert.equal(platformAt({x:0,z:4.4},cars).kind,'stage')
  assert.equal(platformAt({x:7,z:12},cars).height,1.535)
  assert.equal(platformAt({x:8.8,z:12},cars).height,1.01)
  assert.equal(platformAt({x:7,z:14},cars).kind,null)
})
test('퀘스트 보상, 매초 보너스, 행동 점수를 합산해도 +999를 넘지 않는다',()=>{
  const {aura,crowd}=scene(17)
  for(const n of crowd)n.interest=1
  aura.reward(998.9)
  aura.tick(1)
  assert.equal(aura.score,999)
  assert.equal(aura.reward(1),0)
  const penalty=aura.award('miss',{}).points
  assert.equal(aura.score,999+penalty)
  assert.equal(aura.reward(300),-penalty)
  assert.equal(aura.score,999)
})
test('음수 소수점에서 피날레 보상을 받아도 정확히 +999에 도달한다',()=>{
  const {aura}=scene(0)
  aura.reward(-25.07)
  aura.reward(999-aura.score)
  assert.equal(aura.score,999)
})
