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
  await page.route(/\/game\.js(\?.*)?$/,async route=>{
   const response=await route.fetch()
   await route.fulfill({response,body:await response.text()+`
     window.test={hero,player,crowd,cam,s,aura,conditions,get launched(){return launched},
       height(){
         const head=hero.joints?.Head
         const pos=head?head.getWorldPosition(new T.Vector3()):hero.body.localToWorld(new T.Vector3(0,1.63,0))
         return pos.y-player.y
       },
       score(value){Object.defineProperty(aura,'score',{value,configurable:true})},
       place(){
         player.set(0,0,7)
         cam.rotation.set(-.145,0,0)
         hero.angle=hero.root.rotation.y=Math.PI
         for(const n of crowd){
           n.p.set(n.i%17-8,0,-12-Math.floor(n.i/17));n.mad=n.down=n.rest=n.provoked=0
           n.act=n.seat=null;if(n.i===14)n.post=null;n.flinch=0;n.timer=20;n.angle=Math.PI
         }
         const n=crowd[14]
         n.p.set(0,0,5.8);n.angle=n.root.rotation.y=0
       }
     }
     if(intro)intro.smash()
   `})
  })
  const shot=label=>page.screenshot({path:'/tmp/reactions-'+name+'-'+label+'.jpg',quality:94})
  const punch=()=>mobile?page.tap('[data-key=hit]'):page.mouse.click(380,300)
  await page.goto('http://127.0.0.1:5173/')
  await page.waitForSelector('#hud:visible')
  if(!mobile)await page.waitForFunction(()=>test.hero.animate&&test.crowd.every(n=>n.animate))
  assert.equal(await page.evaluate(()=>test.crowd.length),34)
  await page.waitForTimeout(1000)
  await shot('base')
  const previous=await page.evaluate(()=>test.s.received)
  await page.evaluate(()=>{test.place();test.score(0)})
  if(mobile)await page.tap('[data-key=KeyF]')
  else await page.keyboard.press('f')
  await page.waitForFunction(()=>test.launched&&test.player.y>1.5,null,{timeout:3500})
  await shot('air')
  await page.waitForFunction(()=>test.hero.fall?.landed&&test.hero.fall.age>.09,null,{timeout:2900})
  assert(await page.evaluate(()=>test.launched&&test.player.y===0&&test.height()<.35))
  await shot('down')
  await page.keyboard.press('Space')
  await page.waitForFunction(()=>test.hero.fall?.rise>.4,null,{timeout:1700})
  await shot('rise')
  await page.waitForFunction(()=>!test.launched)
  assert(await page.evaluate(before=>test.s.received===before+1&&test.player.z>14&&test.player.y===0&&test.height()>1.35,previous))
  await shot('upright')
  await page.evaluate(()=>test.place())
  await punch()
  assert(await page.evaluate(before=>test.crowd[14].flinch>0&&!test.launched&&test.s.received===before+1,previous))
  await page.waitForFunction(()=>test.launched&&test.player.y>1.5,null,{timeout:3500})
  assert(await page.evaluate(()=>test.crowd[14].p.y===0&&test.crowd[14].p.z>5&&test.crowd[14].down<=0))
  await shot('counter')
  await page.waitForFunction(()=>test.hero.fall?.landed&&test.height()<.35,null,{timeout:2900})
  await shot('counter-down')
  await page.waitForFunction(()=>!test.launched)
  assert(await page.evaluate(before=>test.player.z>14&&test.s.received===before+2&&test.s.hits===1&&test.height()>1.35,previous))
  // Try a stronger hit, then check both character renderers.
  await page.evaluate(()=>{
    test.score(270);test.place()
    test.player.set(1,0,7.8);test.crowd[14].p.set(1,0,9);test.cam.rotation.y=Math.PI
  })
  await punch()
  await page.waitForFunction(()=>test.crowd[14].down>0)
  await page.waitForFunction(()=>test.crowd[14].down<=0)
  assert(await page.evaluate(()=>test.crowd[14].p.z>=12&&!test.launched))
  await page.evaluate(()=>{test.place();test.crowd[14].p.set(8,0,3)})
  for(const score of [30,200,450,750,999,0]){
    await page.evaluate(value=>test.score(value),score)
    await page.waitForTimeout(460)
    await shot('outfit-'+score)
    assert(await page.evaluate(value=>{
      const h=test.hero,rig=h.root.getObjectByName('Hero-david')
      return h.root.scale.y<=1.01&&(!rig||rig.getObjectByName('Ch28_Hoody').visible===(value>=30))&&
       (rig||h.root).getObjectByName('Rudolph antlers').visible===(value>=450&&value<750)&&
       (rig||h.root).getObjectByName('Embroidered cape').parent.visible===(value>=750)
    },score))
  }
  await page.evaluate(()=>{
    test.score(999);test.place()
    test.player.set(4,0,10);test.crowd[14].p.set(4,0,8.8)
  })
  await punch()
  await page.waitForFunction(()=>test.crowd[14].p.y>1.5,null,{timeout:3000})
  await shot('launch')
  await page.waitForFunction(()=>test.crowd[14].down<=0)
  assert(await page.evaluate(()=>test.crowd[14].p.y===0&&test.crowd[14].p.z<0))
  console.log(name,'OK')
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
