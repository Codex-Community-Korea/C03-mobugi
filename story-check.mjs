import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:690}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 // Expose test positions only inside this browser instance, never in the game build.
 await page.route(/\/game\.js(\?.*)?$/, async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:(await response.text())+
    '\nwindow.testScene={cam,player,crowd,cats,events,scene,s,at(v){time=v},go(p){player.x=p.x; player.z=p.z+1.7; cam.rotation.set(-.16,0,0)}}'})
 })
 await page.route(/\/encounters\.js(\?.*)?$/,async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:(await response.text()).replace('return {tick,resume,hit,label','return {clock,focus,tick,resume,hit,label')})
 })
 const shot=name=>page.screenshot({path:'/tmp/story-'+name+'.jpg',quality:92})
 const jump=async second=>{
   await page.evaluate(v=>testScene.at(v),second)
   await page.waitForTimeout(240)
 }
 const go=async()=>{await page.evaluate(()=>testScene.go(testScene.events.focus()));await page.waitForTimeout(190)}
 const play=async()=>{
   await page.goto('http://127.0.0.1:5173/')
   await page.waitForFunction(()=>!!window.testScene,null,{timeout:5000})
   await page.click('#start')
 }
 await play()
 for(let i=0;i<6;i++){
   await jump(4+i*35)
   const key=await page.evaluate(()=>testScene.events.clock.current.id)
   if(i===0)await shot('intro')
   await go()
   await page.keyboard.press('f')
   await page.waitForTimeout(210)
   if(key==='santa'){await go();await page.keyboard.press('f')}
   if(key==='neighbor'||key==='worker'){await go();await page.keyboard.press('e')}
   if(key==='baker')for(let j=0;j<3;j++)await page.evaluate(()=>{if(testScene.events.clock.current)testScene.go(testScene.events.focus())}).then(()=>page.waitForTimeout(240))
   if(key==='cop'){
     for(let j=0;j<2;j++){
       await page.evaluate(()=>{let p=testScene.events.focus();testScene.go(p);testScene.player.z+=1.8})
       await page.waitForTimeout(240)
       if(j===0)await shot('cop')
       await page.mouse.down({button:'right'});await page.mouse.up({button:'right'})
       await page.waitForTimeout(500)
     }
   }
   if(key==='singer'){
     await shot('singer')
     for(let j=0;j<3;j++){
       await page.waitForFunction(()=>{const x=parseFloat(document.querySelector('#pulse').style.left);return x>39&&x<51},null,{timeout:3500})
       await page.keyboard.press('e')
       await page.waitForTimeout(430)
     }
   }
   console.log(key,await page.locator('#toast').innerText())
   assert.equal(await page.evaluate(()=>testScene.events.count()),i+1)
 }
 await jump(214)
 await page.evaluate(()=>{testScene.player.set(0,0,10);testScene.cam.rotation.set(.02,0,0)})
 await page.waitForFunction(()=>testScene.crowd.filter(n=>n.seat?.performer&&Math.hypot(n.p.x-n.seat.x,n.p.z-n.seat.z)<.32).length===2,null,{timeout:22000})
 await page.waitForTimeout(1100)
 await shot('concert')
 console.log(await page.evaluate(()=>testScene.crowd.filter(n=>n.seat).map(n=>[n.type,n.p.x.toFixed(1),n.p.z.toFixed(1)])))
 await jump(243)
 await shot('end')
 assert.match(await page.locator('#story').innerText(),/두 사람/)
 await page.setViewportSize({width:390,height:844})
 await shot('phone-end')
 await play()
 await jump(5)
 await shot('phone-start')
 await go()
 await page.mouse.down()
 await page.mouse.up()
 await page.waitForTimeout(200)
 assert.equal(await page.evaluate(()=>testScene.events.clock.log[0]?.kind),'hurt')
 await play() // Test theft separately, without fleeing witnesses from the hit test.
 for(let slot=1;slot<5;slot++){
   await jump(4+slot*35)
   if(await page.evaluate(()=>testScene.events.clock.current.id==='worker')){
     await go();await page.keyboard.press('f')
     assert.equal(await page.evaluate(()=>testScene.events.clock.current.stage),1)
     await go();await page.keyboard.press('f')
     await page.waitForTimeout(100)
     assert.equal(await page.evaluate(()=>testScene.events.clock.log.at(-1).kind),'theft')
     break
   }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
