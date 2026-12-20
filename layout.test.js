import assert from 'node:assert/strict'
import test from 'node:test'
import {keepOnStreet,streetGuide,wallFraction} from './layout.js'
import {footpaths} from './footpaths.js'
import {clearView} from './aura.js'
import {clearance} from './follow.js'
import {deliveries} from './stories.js'

test('광장은 그대로 두고 동쪽 두 입구와 뒤편 길만 연다',()=>{
  const move=(x,z)=>{
    const p={x,z}
    keepOnStreet(p)
    return p
  }
  for(const side of [-1,1]){
    assert.equal(move(0,side*21).z,side*19.3)
    assert.equal(move(20,side*17).x,19.3)
    assert.equal(move(20,side*12).x,20)
    assert.equal(move(23,side*9).z,side*9.7)
    assert.equal(move(29,side*15).z,side*14.3)
  }
  assert.equal(move(-21,0).x,-19.3)
  assert.equal(move(20,0).x,19.3)
  assert.equal(move(26,0).x,26.7)
  assert.equal(move(32,0).x,31.3)
})

test('카메라와 시야는 골목 모퉁이에서 건물을 통과하지 않는다',()=>{
  const plaza={x:18,z:0},lane={x:29,z:0}
  assert(!clearView(plaza,lane,[]))
  assert(!clearView(lane,plaza,[]))
  assert.ok(clearance(plaza,4,0,[])<.5)
  assert.ok(clearance(lane,-4,0,[])<.75)
  assert.ok(clearance({x:24,z:11},4,-4,[])<.5)
  for(const z of [-12,12]){
    assert.equal(clearance({x:18,z},4,0,[]),1)
    assert(clearView({x:18,z},{x:29,z},[]))
  }
})

test('배달 안내는 가까운 입구로 이끌고 동행 주민도 두 방향으로 우회한다',()=>{
  const waypoint=footpaths([])
  for(const [a,b,side] of [[1,2,-1],[3,4,1],[2,1,-1],[4,3,1]]){
    const from=deliveries[a],to=deliveries[b]
    let marker=from
    for(let i=0;i<3&&marker!==to;i++){
      const next=streetGuide(marker,to)
      assert.equal(wallFraction(marker,next.x-marker.x,next.z-marker.z,.7),1)
      if(next!==to)assert.equal(Math.sign(next.z),side)
      marker=next
    }
    assert.equal(marker,to)
    const destination={...to}
    waypoint(from,destination)
    assert(destination.path.some(p=>p.x===23&&side*p.z>=10))
    for(const p of destination.path){
      const copy={...p}
      keepOnStreet(copy)
      assert.deepEqual(copy,p)
    }
  }
})
