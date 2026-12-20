import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {dressResident} from './winter-clothes.js'

const kinds=['puffer','parka','coat','pea','duffle','shearling','knit']
const look=kind=>({kind,coat:0xd2a071,trim:0x773238})
const skeleton=new T.Skeleton(['Hips','Spine','Spine1','Spine2','Neck',
  ...['Left','Right'].flatMap(side=>['Arm','ForeArm','UpLeg','Leg','Foot','ToeBase'].map(b=>side+b))
].map(name=>Object.assign(new T.Bone(),{name})))

test('겨울옷과 부츠는 한 메시로 움직이고 모든 정점의 뼈 가중치 합은 1이다',()=>{
  for(const kind of kinds){
    const rig=new T.Group()
    dressResident(look(kind),rig,null,skeleton)
    assert.equal(rig.children.length,1)
    const [mesh]=rig.children
    assert.equal(mesh.skeleton,skeleton)
    const {position,skinWeight,skinIndex}=mesh.geometry.attributes
    assert(position.array.every(Number.isFinite))
    assert.equal(position.count,skinWeight.count)
    assert(skinIndex.array.every(i=>i<skeleton.bones.length))
    for(let i=0;i<position.count;i++){
      const sum=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i)
      assert(Math.abs(sum-1)<1e-6)
    }
  }
})

test('기본 캐릭터도 양쪽 소매가 따로 움직이고 롱패딩은 숏패딩보다 길다',()=>{
  function hem(kind){
    const body=new T.Group(),arms=[new T.Group(),new T.Group()]
    dressResident(look(kind),body,arms)
    for(const part of [body,...arms]){
      assert.equal(part.children.length,1)
      assert(new T.Box3().setFromObject(part).getSize(new T.Vector3()).y>.45)
    }
    return new T.Box3().setFromObject(body).min.y
  }
  const heights=Object.fromEntries(kinds.map(kind=>[kind,hem(kind)]))
  assert(heights.parka<heights.puffer-.2)
  assert(heights.coat<heights.pea)
})
