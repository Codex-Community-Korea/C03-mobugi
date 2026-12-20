import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:960,height:620}})
  const errors=[]
  page.on('pageerror',e=>{console.log(e);errors.push(e)})
  page.on('console',m=>{if(m.type()==='warning')console.log(m.text().slice(0,120))})
  await page.goto('http://127.0.0.1:5173/?classic')
  await page.evaluate(async()=>{
    const {scene}=await import(performance.getEntriesByType('resource').find(r=>r.name.includes('/world.js')).name)
    window.player=scene.getObjectByName('Player')
  })
  await page.waitForFunction(()=>player.getObjectByName('Hero-david'))
  await page.click('#start')
  await page.evaluate(()=>player.position.set(-.6,0,12.65))
  const cash=async()=>Number((await page.locator('#clock').innerText()).split('₩')[1].replaceAll(',',''))
  const halfway=()=>page.waitForFunction(()=>document.querySelector('.performing')&&parseFloat(document.querySelector('#progress').style.width)>38)
  for(const key of ['b','k','j']){
    await page.keyboard.press(key)
    await halfway()
    console.log(await page.locator('#playing').innerText(),await cash())
    assert.equal(await page.evaluate(()=>player.getObjectByName('Acoustic guitar').visible),key==='k')
    if(key==='b'){
      assert.equal(await cash(),1000)
      assert(await page.evaluate(()=>player.getObjectByName('Hips').position.y<60))
    }
    await page.screenshot({path:'/tmp/show-'+key+'.jpg',quality:93})
    await page.waitForSelector('#hud:not(.performing)')
    console.log(await page.locator('#toast').innerText())
    assert(await cash()>1000)
    if(key==='b'){
      // Begging can turn the crowd hostile. Recover before starting the next act.
      await page.keyboard.press('Space')
      await page.waitForFunction(()=>player.position.y>0)
      await page.waitForFunction(()=>player.position.y===0&&!document.querySelector('#reaction').classList.contains('hostile'))
    }
  }
  const before=await cash()
  await page.keyboard.press('k')
  await halfway()
  await page.keyboard.down('w')
  await page.waitForSelector('#hud:not(.performing)')
  await page.keyboard.up('w')
  assert.equal(await cash(),before)
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  mobile.on('pageerror',e=>errors.push(e))
  // Simulate a checkout with no local character data.
  await mobile.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({contentType:'application/javascript',body:'export async function loadCast(){}'}))
  await mobile.route(/\/game\.js(\?.*)?$/,async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+'\nwindow.mobileHero=hero'})
  })
  await mobile.goto('http://127.0.0.1:5173/?classic')
  await mobile.waitForFunction(()=>!!window.mobileHero)
  await mobile.tap('#start')
  await mobile.evaluate(()=>mobileHero.p.set(-.6,0,12.65))
  for(const key of ['B','J','K']){
    await mobile.tap('[data-key=Key'+key+']')
    await mobile.waitForFunction(()=>document.querySelector('.performing')&&parseFloat(document.querySelector('#progress').style.width)>38)
    await mobile.screenshot({path:'/tmp/show-mobile-'+key+'.jpg'})
    await mobile.tap('[data-key=Space]')
    await mobile.waitForSelector('#hud:not(.performing)')
    await mobile.waitForFunction(()=>mobileHero.p.y===0)
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
