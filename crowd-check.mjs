import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const touch of process.argv.includes('--touch')?[true]:[false,true]){
   const mode=touch?'phone':'desktop'
   const page=await browser.newPage(touch?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1200,height:740}})
   page.on('pageerror',e=>{errors.push(e);console.error(e)})
   if(touch)await page.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({
     contentType:'application/javascript',body:'export async function loadCast(){}'
   }))
   await page.route(/\/game\.js(\?.*)?$/,async route=>{
     const response=await route.fetch()
     await route.fulfill({response,body:await response.text()+`
       window.test={T,crowd,player,hero,s,range}
       intro.smash()
     `})
   })
   const shot=name=>page.screenshot({path:'/tmp/crowd-'+mode+'-'+name+'.jpg',quality:94})
   await page.goto('http://127.0.0.1:5173/')
   await page.waitForSelector('#hud:visible')
   await page.waitForSelector('#hud .smalltalk:visible',{timeout:10000})
   await shot('chat')
   assert(await page.evaluate(()=>test.crowd.filter(n=>n.chatting).length>=4))
   await page.evaluate(()=>{
     const {player,crowd}=test
     const a=crowd[17]
     player.set(a.p.x,0,a.p.z+1.25)
   })
   await page.waitForTimeout(650)
   assert(await page.evaluate(()=>test.crowd[17].chatting&&test.crowd[18].chatting&&!test.crowd[17].attending))
   await page.keyboard.press('k')
   assert(await page.evaluate(()=>!test.hero.act&&test.crowd[3].act?.type==='busk'))
   assert.equal(await page.locator('[data-key=KeyK]').count(),0)
   await shot('pass')
   await page.evaluate(()=>{
     const n=test.crowd[17]
     test.player.set(n.p.x,0,n.p.z+.84)
   })
   if(touch)await page.tap('[data-key=KeyF]')
   else await page.keyboard.press('f')
   await page.waitForFunction(()=>test.crowd[17].hunting)
   assert(await page.evaluate(()=>!test.crowd[17].chatting&&!test.crowd[18].hunting))
   console.log(mode,'conversation and direct interaction OK')
   await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
