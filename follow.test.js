import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {clearance,followCamera} from './follow.js'

test('카메라가 장애물과 맵 바깥으로 나가지 않는다',()=>{
  const p={x:0,z:0}, objects=[{x:0,z:2,r:1}]
  assert.ok(clearance(p,0,4,objects)<.25)
  assert.equal(clearance(p,0,-4,objects),1)
  assert.equal(clearance(p,0,0,objects),1)
  assert.ok(clearance({x:-19.3,z:0},-3,1,[])<.1)
})

test('좁은 곳에서 거리를 줄이고 빠져나오면 천천히 복귀한다',()=>{
  const camera=new PerspectiveCamera(66,1.6,.035,130)
  camera.rotation.order='YXZ'
  const follow=followCamera(camera,[])
  const p=new Vector3(0,0,16)
  follow.update(p,0,0,0,true)
  const far=camera.position.z-p.z
  p.z=19.25
  follow.update(p,.016,0,0)
  assert.ok(camera.position.z<=19.52)
  p.z=16
  follow.update(p,.016,0,0)
  assert.ok(camera.position.z-p.z<far)
  follow.update(p,2,0,0)
  assert.ok(camera.position.z-p.z>far-.01)
  camera.rotation.y=Math.PI
  follow.update(p,.016,0,0)
  assert.ok(camera.position.z<p.z)
  assert.deepEqual(p.toArray(),[0,0,16])
})

test('공중에 뜬 주인공과 피날레 의상이 화면에 들어온다',()=>{
 for(const aspect of [1.6,.46]){
   const camera=new PerspectiveCamera(66,aspect,.035,130)
   camera.rotation.order='YXZ'
   const follow=followCamera(camera,[])
   for(const altitude of [0,2.1]){
     const p=new Vector3(0,altitude,0)
     follow.update(p,.016,altitude,0,true,null,!altitude)
     for(const h of [0,2]){
       const v=new Vector3(0,h+altitude,0).project(camera)
       assert(Math.abs(v.x)<1&&Math.abs(v.y)<1)
     }
   }
 }
})

test('구세군에게 빌 때 두 사람이 함께 보이고 끝나면 원래 시점으로 돌아간다',()=>{
 for(const aspect of [1.6,.46]){
   const camera=new PerspectiveCamera(66,aspect,.035,130)
   camera.rotation.order='YXZ'
   const follow=followCamera(camera,[])
   const player=new Vector3(0,0,0)
   for(const theta of [0,1.2,Math.PI,-1.7]){
     const p=new Vector3(3.2*Math.sin(theta),0,3.2*Math.cos(theta))
     const act={type:'beg',elapsed:2,duration:4.2,help:true,target:{p}}
     follow.update(player,.1,0,0,true,act)
     for(const pos of [player,p]){
       for(const h of [0,1.85]){
         const v=pos.clone().setY(h).project(camera)
         assert(Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1)
       }
     }
     follow.unwind()
     assert(Math.abs(camera.rotation.y)<1e-6)
   }
 }
})
