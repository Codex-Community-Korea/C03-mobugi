import test from 'node:test'
import assert from 'node:assert/strict'
import {createAura} from './aura.js'
import {createQuests} from './quests.js'
import {catalog,inventory,tipJar} from './economy.js'
import {outfitFor} from './rules.js'

const route=['help','ask','shutter','light','challenge','win','give:7','give:14','give:4','give:9','give:1','sorry','invite']
test('도움부터 아이와의 약속까지 순서대로 한 번만 보상한다',()=>{
  const aura=createAura([],{},[])
  const book=createQuests(aura)
  const scores=[30,30,200,450,450,750,750,750,750,750,999,999,999]
  for(const [i,action] of route.entries()){
    assert.equal(book.action,action)
    for(const invalid of ['talk','hit','busk','dance',route[i+1]])assert(!book.interact(invalid))
    assert(book.interact(action))
    assert(!book.interact(action))
    assert.equal(aura.score,scores[i])
  }
  assert.equal(book.current,undefined)
})
test('촬영 취소 후 다시 부탁을 받고 이전 단계 보상을 중복 지급하지 않는다',()=>{
  const aura=createAura([],{},[]),book=createQuests(aura)
  book.interact('help')
  book.interact('ask')
  book.cancelPhoto()
  assert.equal(book.action,'ask')
  assert(!book.interact('shutter'))
  assert.equal(aura.score,30)
})
test('산타전 패배와 절도 실패는 배달 중에도 구세군부터 재시작한다',()=>{
  for(let end=1;end<=route.length;end++){
    const aura=createAura([],{},[]),book=createQuests(aura)
    for(const action of route.slice(0,end))book.interact(action)
    book.reset()
    assert.equal(aura.score,0)
    assert.equal(book.action,'help')
    assert.equal(book.progress,0)
    assert(book.interact('help'))
    assert.equal(aura.score,30)
  }
})
test('아우라 450에서 루돌프 코트를 입고 산타 대장 의상은 3,200원에 한 번만 산다',()=>{
  const s={cash:3199},bag=inventory(s)
  assert.equal(outfitFor(449,bag.outfit),'winter')
  assert.equal(outfitFor(450,bag.outfit),'rudolph')
  assert.equal(outfitFor(749,bag.outfit),'rudolph')
  assert(!catalog.some(p=>p.name.includes('루돌프')))
  const item=catalog.find(p=>p.name==='산타 대장')
  assert.equal(item.price,3200)
  assert(!bag.select(item.id))
  assert.equal(s.cash,3199)
  s.cash++
  assert(bag.select(item.id))
  assert.equal(s.cash,0)
  assert.equal(outfitFor(450,bag.outfit),'captain')
  assert.equal(outfitFor(750,bag.outfit,true),'santa')
  assert(bag.select('auto'))
  assert.equal(outfitFor(450,bag.outfit),'rudolph')
  assert.equal(outfitFor(999,bag.outfit),'rainbow')
  assert(bag.select(item.id))
  assert.equal(s.cash,0)
})
test('옷은 재구매 없이 갈아입고 여자친구 가격은 돈통 한 번의 수익이다',()=>{
  const s={cash:800},bag=inventory(s)
  assert(!bag.select('ice'))
  assert(!bag.select('unknown'))
  assert(bag.select('berry'))
  assert(bag.select('auto')&&bag.select('berry'))
  assert.equal(s.cash,0)
  assert.equal(catalog.find(p=>p.id==='friend').price,tipJar)
  s.cash=tipJar-1
  assert(!bag.select('friend'))
  s.cash++
  assert(bag.select('friend'))
  assert.equal(s.cash,0)
  assert.equal(bag.outfit,'berry')
  assert(bag.companion)
  s.cash+=tipJar
  assert(!bag.select('friend'))
  assert.equal(s.cash,tipJar)
})
