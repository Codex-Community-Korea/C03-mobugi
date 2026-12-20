import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const url=process.env.GAME_URL||'http://127.0.0.1:5173/?classic'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:960,height:600}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const start=async()=>{
   await p.goto(url)
   await p.click('#start')
   await p.waitForSelector('#hud:visible')
 }
 const body=()=>p.locator('body').innerText()
 await start()
 const inThirdPerson=()=>p.evaluate(async()=>{
   const {cam,scene}=await import(performance.getEntriesByType('resource').find(r=>r.name.includes('/world.js')).name)
   const actor=scene.getObjectByName('Player')
   return actor.visible && actor.position.distanceTo(cam.position)>2 && Math.abs(actor.position.z-16)<.01
 })
 assert(await inThirdPerson())
 await p.keyboard.press('o')
 await p.waitForSelector('#shop:visible')
 assert.equal(await p.locator('#purse').innerText(),'₩1,000')
 await p.getByRole('button',{name:/딸기 우유/}).click()
 await p.click('#buy')
 assert.equal(await p.locator('#purse').innerText(),'₩200')
 await p.keyboard.press('Escape')
 assert(await p.isHidden('#shop'))
 await p.keyboard.press('Escape')
 assert.match(await body(),/잔액 200원/)
 await p.keyboard.press('Escape')
 assert(await p.isVisible('#hud'))
 await p.keyboard.press('k')
 assert(await p.isHidden('#onstage'))
 assert.doesNotMatch(await body(),/눈덩이|던지기|HYPE|EYES ON YOU|TIME|버스킹|운동/)
 await p.screenshot({path:'/tmp/game-play.jpg'})
 const m=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 m.on('pageerror',e=>errors.push(e))
 await m.goto(url)
 await m.tap('#start');await m.tap('[data-key=KeyE]');await m.waitForTimeout(500)
 await m.screenshot({path:'/tmp/game-mobile.jpg'})
 assert.doesNotMatch(await m.locator('body').innerText(),/눈덩이|눈 뭉치기|던지기/)
 assert.equal(await m.locator('[data-key=throw]').count(),0)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
