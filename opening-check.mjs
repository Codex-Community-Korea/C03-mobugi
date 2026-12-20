import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const url=process.env.GAME_URL||'http://127.0.0.1:5173/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const mobile of [false,true]){
  const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1120,height:700}})
  // A concurrent Vite refresh must not restart a timed sequence mid-check.
  await page.route('**/@vite/client*',route=>route.fulfill({contentType:'application/javascript',body:''}))
  page.on('pageerror',e=>{console.error(e);errors.push(e)})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const shot=name=>page.screenshot({path:'/tmp/snow-'+(mobile?'mobile-':'')+name+'.jpg',quality:94})
  const phase=name=>page.waitForSelector('#prologue[data-phase='+name+']',{timeout:15000})
  if(process.env.NO_CAST)await page.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({
    contentType:'application/javascript',body:'export async function loadCast(){}'
  }))
  await page.route(/\/game\.js(\?.*)?$/,async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+'\nwindow.residents=crowd'})
  })
  await page.goto(url)
  await phase('explore')
  await page.waitForTimeout(950)
  assert.equal(await page.locator('button:visible').count(),1)
  await page.evaluate(async()=>{
    const prologue=document.querySelector('#prologue')
    window.starts={}
    new MutationObserver(()=>{
      window.starts[prologue.dataset.phase]=performance.now()
    }).observe(prologue,{attributes:true,attributeFilter:['data-phase']})
    const world=performance.getEntriesByType('resource').find(r=>r.name.includes('/world.js'))
    if(!world)return // A production build bundles the scene.
    const {cam,scene}=await import(world.name)
    window.view={cam,scene,hero:scene.getObjectByName('Player')}
    view.looking=()=>{
      const heads=[]
      scene.traverse(o=>{if(o.name.startsWith('Mixamo-')&&o.parent.userData.bystander)heads.push(o.getObjectByName('Head'))})
      return heads.filter(head=>{
        const aim=cam.position.clone().sub(head.getWorldPosition(cam.position.clone())).normalize()
        return head.getWorldDirection(cam.position.clone()).dot(aim)>.999
      }).length
    }
  })
  await page.waitForSelector('.smalltalk:visible',{timeout:3500})
  assert(await page.evaluate(()=>!window.view||view.looking()<4))
  assert(await page.evaluate(()=>!window.view||!view.hero.visible&&view.scene.getObjectByName('Snowman').visible))
  assert(await page.locator('#smash').evaluate(e=>{
    const r=e.getBoundingClientRect()
    return Math.abs(r.x+r.width/2-innerWidth/2)<1
  }))
  await shot('open')
  if(mobile)await page.tap('#smash')
  else{
    await page.keyboard.press('Escape')
    await page.click('#start')
    await page.keyboard.press('f')
    await page.keyboard.press('b')
    await page.mouse.click(250,270)
    await page.keyboard.down('s')
    await page.waitForSelector('#smash',{state:'hidden',timeout:3000})
    await page.keyboard.up('s')
    await page.keyboard.press('e')
    await phase('explore')
    await page.keyboard.down('w')
    await page.waitForSelector('#smash:visible',{timeout:3000})
    await page.waitForTimeout(120)
    await page.keyboard.up('w')
    await page.keyboard.down('a')
    await page.waitForFunction(()=>!window.view||view.cam.position.x<-.25)
    await page.keyboard.up('a')
    await phase('explore')
    await page.evaluate(()=>{if(window.view)view.before=view.cam.position.clone()})
    await page.keyboard.press('e')
  }
  await phase('punch')
  await page.waitForTimeout(330)
  await shot('punch')
  await phase('kick')
  assert.equal(await page.locator('.smalltalk').count(),0)
  if(!process.env.NO_CAST)assert(await page.evaluate(()=>!window.view||view.looking()===34))
  await shot('turn')
  assert(await page.evaluate(()=>!window.view||view.scene.getObjectByName('Snowman').visible&&
    view.scene.getObjectByName('Snowman head').parent!==view.scene.getObjectByName('Snowman')))
  await page.waitForTimeout(330)
  await shot('kick')
  await phase('stare')
  if(!process.env.NO_CAST)assert(await page.evaluate(()=>!window.view||view.looking()===34))
  assert(await page.evaluate(()=>!window.view?.before||Math.hypot(view.before.x-view.cam.position.x,view.before.z-view.cam.position.z)<.01))
  assert(await page.evaluate(()=>{
    if(!window.view)return true
    const {scene,cam}=view
    const actors=[]
    scene.traverse(o=>{if(o.userData.bystander)actors.push(o)})
    if(actors.length!==34)return false
    const head=scene.getObjectByName('Toddler head')
    view.childPosition=head.getWorldPosition(cam.position.clone())
    const towardPlayer=cam.position.clone().sub(view.childPosition).normalize()
    return head.getWorldDirection(cam.position.clone()).dot(towardPlayer)>.999&&
      !scene.getObjectByName('Snowman').visible&&actors.every(actor=>{
      const {x,z}=actor.position
      const yaw=Math.atan2(cam.position.x-x,cam.position.z-z)
      return Math.cos(yaw-actor.rotation.y)>.999
    })
  }))
  await shot('stare')
  await phase('rush')
  const silence=await page.evaluate(()=>window.starts.rush-window.starts.stare)
  console.log('stare',Math.round(silence),'ms')
  assert(silence>=1950&&silence<2300)
  await page.waitForTimeout(470)
  await shot('rush')
  await phase('beating')
  await page.waitForTimeout(430)
  assert(await page.evaluate(()=>!window.view||residents.length===34&&residents.every(n=>
    n.act?.type==='combo'&&Math.hypot(n.p.x-view.cam.position.x,n.p.z-view.cam.position.z)<2.26)))
  assert(await page.evaluate(()=>!window.view||view.scene.getObjectByName('Toddler head')
    .getWorldPosition(view.cam.position.clone()).distanceTo(view.childPosition)<.001))
  await shot('hit')
  // This transition lasts only .36s and can finish while the screenshot is saved.
  await page.waitForFunction(()=>starts.fall)
  await phase('stomp')
  assert(await page.evaluate(()=>{
    if(!window.view)return true
    const {cam,scene}=view
    const head=scene.getObjectByName('Toddler head').getWorldPosition(cam.position.clone())
    return cam.position.y<.23&&view.childPosition.distanceTo(head)<.001
  }))
  await page.waitForTimeout(100)
  await shot('stomp')
  await page.waitForTimeout(200)
  await shot('stomp2')
  await page.waitForFunction(()=>starts.black)
  const durations=await page.evaluate(()=>[starts.fall-starts.beating,starts.stomp-starts.fall,starts.black-starts.stomp])
  console.log('hits, fall, stomps (ms)',durations.map(Math.round))
  assert(durations.every((t,i)=>Math.abs(t-[1000,360,1000][i])<150))
  assert.equal(await page.locator('#blackout').evaluate(e=>getComputedStyle(e).opacity),'1')
  await page.waitForSelector('#hud:visible')
  await page.waitForTimeout(1050)
  assert(await page.evaluate(()=>!window.view||view.hero.visible&&view.hero.position.distanceTo(view.cam.position)>2&&!view.scene.getObjectByName('Snowman')))
  assert(await page.evaluate(()=>{
    if(!window.view)return true
    const rig=view.hero.getObjectByName('Hero-david')||view.hero
    return !!rig.getObjectByName('Boxer briefs')&&!rig.getObjectByName('Ch28_Hoody')?.visible&&!rig.getObjectByName('Ch28_Pants')?.visible
  }))
  await shot('awake')
  assert.equal(await page.locator('#auraValue').innerText(),'0')
  assert.equal(await page.locator('#aura').getAttribute('aria-valuemax'),'999')
  assert(await page.isHidden('#episode')&&await page.isHidden('#waypoint'))
  assert.doesNotMatch(await page.locator('#hud').innerText(),/구세군|자선냄비|도움 요청/)
  assert.equal(await page.locator('#clock,#eyes,#reaction,#hype,#auraTime,[data-key=throw]').count(),0)
  if(mobile)await page.tap('[data-key=KeyE]')
  else await page.keyboard.press('e')
  assert.doesNotMatch(await page.locator('#hud').innerText(),/눈덩이|눈 뭉치기|던지기|HYPE/)
  await page.close()
  console.log(mobile?'touch':'desktop','OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
