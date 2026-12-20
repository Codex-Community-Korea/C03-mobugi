import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1000,height:650}})
page.on('pageerror',e=>console.log(e));page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,170))})
await page.goto('http://127.0.0.1:5173/?classic')
const count=await page.evaluate(async()=>{
 const {scene,cam}=await import(performance.getEntriesByType('resource').find(r=>r.name.includes('/world.js')).name)
 window.cam=cam;window.player=scene.getObjectByName("Player")
 let count=0
 for(let i=0;i<180;i++){
  count=0;scene.traverse(n=>{if(n.name.startsWith("Mixamo-"))count++})
  if(count===34&&player.getObjectByName('Hero-david'))break
  await new Promise(requestAnimationFrame)
 }
 return count
})
assert.equal(count,34)
await page.click('#start')
await page.evaluate(()=>{player.position.set(-.6,0,12.65);cam.rotation.set(-.22,0,0)})
await page.waitForTimeout(240)
const shot=name=>page.screenshot({path:'/tmp/cast-'+name+'.jpg',quality:93})
await shot('near')
await page.mouse.down();await page.mouse.up()
await page.evaluate(()=>cam.rotation.x=-.44)
await page.waitForTimeout(660);await shot('fall')
await page.waitForTimeout(900);await shot('counter')
console.log(await page.locator('body').innerText())
}finally{await browser.close()}
