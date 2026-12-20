import test from 'node:test'
import assert from 'node:assert/strict'
import {ending,level} from './rules.js'
test('수배 단계와 경찰 출동',()=>assert.deepEqual([0,2,4,6,8].map(level),[1,2,3,4,5]))
test('여섯 엔딩과 중복 조건 우선순위',()=>{
 const s={cash:1000,heat:0,hits:0,cats:0,gifts:0}
 for(const [i,patch] of [{},{cash:2500},{hits:3},{cats:2},{gifts:2},{heat:8}].entries()){
 Object.assign(s,patch);assert.equal(ending(s),5-i)
 }
})
