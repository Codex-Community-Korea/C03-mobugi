import test from 'node:test'
import assert from 'node:assert/strict'
import {footpaths} from './footpaths.js'
test('듀엣 가수는 주차 차량과 트리를 우회해 무대로 간다',()=>{
 const obstacles=[{x:0,z:0,r:2.65},...[-9.24,-8,-6.76].map(x=>({x,z:14,r:1.02}))]
 const next=footpaths(obstacles)
 for(const p of [{x:-7.4,z:15.2},{x:0,z:-10}]){
   const seat={x:.55,z:4.19}
   for(let i=0;i<1400;i++){
     const v=next(p,seat)
     const d=Math.hypot(v.x-p.x,v.z-p.z)
     if(d<.03)break
     p.x+=.04*(v.x-p.x)/d;p.z+=.04*(v.z-p.z)/d
     for(const o of obstacles)assert.ok(Math.hypot(p.x-o.x,p.z-o.z)>=o.r+.3)
   }
   assert.ok(Math.hypot(p.x-seat.x,p.z-seat.z)<.04)
 }
})
