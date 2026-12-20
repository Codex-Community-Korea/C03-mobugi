import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1024,height:640}})
page.on('pageerror',e=>console.log(e));page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.goto('http://127.0.0.1:5173/?classic')
await page.waitForTimeout(900)
await page.screenshot({path:'/tmp/'+process.argv[2]+'-menu.jpg',quality:93})
await page.click('#start',{timeout:3000})
await page.waitForTimeout(350)
await page.screenshot({path:'/tmp/'+process.argv[2]+'-start.jpg',quality:93})
console.log(await page.evaluate(async()=>{
 const {cam,renderer}=await import(performance.getEntriesByType('resource').find(r=>r.name.includes('/world.js')).name)
 const now=performance.now()
 for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)
 cam.rotation.set(-.13,1.24,0)
 return {ms:(performance.now()-now)/12,...renderer.info.render}
}))
await page.waitForTimeout(400)
await page.screenshot({path:'/tmp/'+process.argv[2]+'-side.jpg',quality:93})
}finally{await browser.close()}
