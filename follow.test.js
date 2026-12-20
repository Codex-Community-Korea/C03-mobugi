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
