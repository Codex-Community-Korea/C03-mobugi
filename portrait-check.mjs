import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {maxAura} from './rules.js'

const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  for(const mobile of process.argv.includes('--phone')?[true]:process.argv.includes('--desktop')?[false]:[false,true]){
    const mode=mobile?'phone':'desktop'
    const page=await browser.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1240,height:780}})
    page.on('pageerror',e=>{console.error(e);errors.push(e)})
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    const shot=name=>page.screenshot({path:'/tmp/portrait-'+mode+'-'+name+'.jpg',quality:95})
    if(mobile)await page.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({contentType:'application/javascript',body:'export async function loadCast(){}'}))
    // Rehearse only the closing sequence. The full story test earns the ending in game.
    await page.route(/\/game\.js(\?.*)?$/,async route=>{
      const res=await route.fetch()
      await route.fulfill({response:res,body:await res.text()+`
        window.rehearse=()=>{
          final=true;aura.reward(maxAura);aura.end()
          const step=hero.step
          window.portraitAuras=new Set()
          hero.step=frame=>{
            if(hero.root.visible)portraitAuras.add(frame.aura)
            return step(frame)
          }
          Object.assign(s,{hits:13,punches:42,received:19,cash:90400,begged:13500})
          beginEnding()
        }
        window.cast=crowd
      `})
    })
    await page.goto(new URL('?classic',process.env.GAME_URL||'http://127.0.0.1:5173/').href)
    await page.waitForFunction(mobile=>window.rehearse&&(mobile||window.cast.every(n=>n.animate)),mobile)
    await page.click('#start')
    await page.evaluate(()=>rehearse())
    await page.waitForTimeout(650)
    await shot('prompt')
    assert.match(await page.locator('#smash').innerText(),/눈사람 되기/)
    await page.evaluate(()=>{
      window.stamps={}
      const el=document.querySelector('#prologue')
      new MutationObserver(()=>stamps[el.dataset.phase]=performance.now()).observe(el,{attributeFilter:['data-phase']})
    })
    if(mobile)await page.tap('#smash')
    else await page.keyboard.press('e')
    for(const [name,delay] of [['stare',250],['rush',270],['snow',550],['snow',820],['gather',300],['pose',280]]){
      await page.waitForSelector('#prologue[data-phase='+name+']',{timeout:5000})
      await page.waitForTimeout(delay)
      await shot(name+delay)
    }
    await page.waitForSelector('#keepsake:visible',{timeout:6500})
    await page.waitForTimeout(820)
    await shot('end')
    const result=await page.evaluate(()=>({stamps,photo:[photo.naturalWidth,photo.naturalHeight]}))
    console.log(mode,result)
    const look=result.stamps.rush-result.stamps.stare
    assert(look>=1950&&look<2300)
    assert.deepEqual(await page.evaluate(()=>[...portraitAuras]),[maxAura],
      '눈사람으로 변하는 동안 주인공이 보이는 모든 프레임에서 무지개 아우라를 유지한다')
    assert.deepEqual(result.photo,[1600,1000])
    await page.waitForSelector('#evePrint:visible')
    assert.match(await page.getAttribute('#evePrint','alt'),/남을 때린 횟수 13회.*남에게 맞은 횟수 19회.*구걸로 번 돈 13,500원/)
    assert.match(await page.innerText('#clearTime'),/^0분 \d{2}초$/)
    const download=page.waitForEvent('download')
    await page.click('#savePhoto')
    await (await download).saveAs('/tmp/portrait-'+mode+'-photo.jpg')
    if(mobile){
      await page.setViewportSize({width:844,height:390})
      await shot('landscape')
    }
    await page.click('#return')
    await page.waitForSelector('#hud:visible')
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
