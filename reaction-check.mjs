import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const mobile of [false,true]){
  const name=mobile?'touch':'desktop'
  const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1120,height:700}})
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Mixamo fallback')){console.error(m.text());errors.push(m.text())}})
  if(mobile)await page.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({contentType:'application/javascript',body:'export async function loadCast(){}'}))
  // Trigger the opening automatically, keeping the default player's model and the real input handlers.
  await page.route(/\/game\.js(\?.*)?$/,async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+`
      window.test={hero,player,crowd,cam,s,aura,conditions,
        score(value){Object.defineProperty(aura,'score',{value,configurable:true})},
        place(i){
          player.set(0,0,12)
          cam.rotation.set(-.145,0,0)
          hero.angle=hero.root.rotation.y=Math.PI
          for(const n of crowd){
            n.p.set(n.i-8,0,-12);n.mad=n.down=n.rest=n.provoked=0
            n.act=null;n.timer=20;n.angle=Math.PI
          }
          const n=crowd[i]
          n.p.set(0,0,10.3);n.angle=n.root.rotation.y=0
        }
      }
      if(intro)intro.smash()
    `})
  })
  const shot=label=>page.screenshot({path:'/tmp/reactions-'+name+'-'+label+'.jpg',quality:94})
  const talk=()=>mobile?page.tap('[data-key=KeyF]'):page.keyboard.press('f')
  await page.goto(process.env.GAME_URL||'http://127.0.0.1:5173/')
  await page.waitForSelector('#hud:visible',{timeout:30000})
  if(!mobile)await page.waitForFunction(()=>test.hero.animate&&test.crowd.every(n=>n.animate))
  assert.equal(await page.evaluate(()=>test.crowd.filter(n=>n.cop).length),2)
  assert.equal(await page.evaluate(()=>test.crowd.length),17)
  await page.waitForTimeout(950)
  await shot('base')
  await page.evaluate(()=>{test.place(1);test.score(0)})
  await page.waitForFunction(()=>document.querySelector('#hint').innerText.includes('말 걸기'))
  await talk()
  assert.match(await page.locator('#toast').innerText(),/뭐야 이 거지는!/)
  await page.waitForFunction(()=>test.s.received>=1,null,{timeout:5000})
  await shot('combo')
  await page.waitForFunction(()=>test.crowd.every(n=>!n.hunting))
  assert.equal(await page.evaluate(()=>test.s.received),2)
  assert.equal(await page.evaluate(()=>test.aura.score),0)
  await page.evaluate(()=>{test.place(14);test.score(29.99);test.s.cash=1200})
  await page.waitForFunction(()=>document.querySelector('#auraValue').innerText==='29')
  await talk()
  await page.waitForFunction(()=>test.s.received===4,null,{timeout:5000})
  await shot('police')
  assert(await page.evaluate(()=>test.player.z>12&&test.player.z<13&&test.s.cash===1200&&test.aura.score===29.99))
  await page.evaluate(()=>{test.place(14);test.score(30)})
  await page.waitForFunction(()=>document.querySelector('#reaction').innerText==='대화 가능')
  await talk()
  assert.match(await page.locator('#toast').innerText(),/메리 크리스마스/)
  await page.waitForTimeout(1100)
  assert(await page.evaluate(()=>test.s.received===4&&test.crowd.every(n=>!n.hunting)))
  await page.evaluate(()=>{test.place(8);test.crowd[8].p.z=7;test.score(-1)})
  await page.waitForFunction(()=>test.crowd.every(n=>n.hunting))
  await page.waitForFunction(()=>test.s.received>4,null,{timeout:6000})
  assert(await page.evaluate(()=>test.conditions().danger&&test.conditions().chase))
  await shot('chase')
  await page.evaluate(()=>test.score(0))
  await page.waitForFunction(()=>test.crowd.every(n=>!n.hunting&&!n.act))
  await page.evaluate(()=>{test.place(0);test.crowd[0].p.x=10;test.score(1200)})
  await page.waitForTimeout(1500)
  const size=await page.evaluate(()=>{
    const h=test.hero
    return h.animate?h.root.getObjectByName('Hero-david').getObjectByName('Boxer briefs').morphTargetInfluences[0]:h.arms[0].scale.x
  })
  assert(size>(mobile?1.5:.8))
  await shot('strong')
  await page.evaluate(()=>{test.hero.angle=0})
  await page.waitForTimeout(650)
  await shot('front')
  await page.evaluate(()=>test.score(-10))
  await page.waitForTimeout(1100)
  assert(await page.evaluate(()=>{
    const h=test.hero
    return h.animate?h.joints.LeftShoulder.position.x<7.4:h.arms[0].scale.x<1.05
  }))
  await page.close()
  console.log(name,'OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
