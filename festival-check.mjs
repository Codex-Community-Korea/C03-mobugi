import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {santa} from './stories.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const errors=[]
  for(const mobile of [false,true]){
    const page=await browser.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1120,height:700}})
    page.on('pageerror',e=>{errors.push(e);console.log(e)})
    page.on('console',m=>{if(m.type()==='error'||m.text().includes('Mixamo fallback')){console.log(m.text());errors.push(m.text())}})
    await page.route('**/@vite/client*',route=>route.fulfill({contentType:'application/javascript',body:''}))
    await page.route(/\/game\.js(\?.*)?$/,async route=>{
      const response=await route.fetch()
      const source=(await response.text()).replace('if(active){\n   if(intro)intro.tick','if(false){\n   if(intro)intro.tick')
      await route.fulfill({response,body:source+`
        window.test={crowd,player,friend,cam,scene,aura,
          step(seconds){
            for(let i=0;i<Math.round(seconds*30);i++)update(1/30)
            renderer.render(scene,cam)
          },
          view(){
            cam.position.set(-.96,1.52,-5.54)
            cam.lookAt(-.67,1.2,-8.85)
            renderer.render(scene,cam)
          }
        }
      `})
    })
    await page.goto('http://127.0.0.1:5173/?classic')
    await page.waitForFunction(()=>window.test?.crowd.every(n=>n.animate)&&test.friend.animate,null,{timeout:15000})
    await page.click('#start')
    const shot=name=>page.screenshot({path:'/tmp/festival-'+(mobile?'phone-':'desktop-')+name+'.jpg',quality:94})
    await page.evaluate(()=>document.fonts.ready)
    assert(await page.evaluate(()=>[...test.crowd,test.friend].filter(n=>n.woman).every(n=>
      ['Ch07','Ch21'].some(id=>n.root.getObjectByName(id+'_Body')&&n.root.getObjectByName(id+'_Hair'))&&
      !n.root.getObjectByName('Ch28_Body'))))
    // Count actual hair meshes on the street, independently of the optional companion.
    const women=await page.evaluate(()=>test.crowd.filter(n=>n.woman).map(n=>{
      const hair=n.root.getObjectByName('Ch07_Hair')||n.root.getObjectByName('Ch21_Hair')
      hair.geometry.computeBoundingBox()
      return {long:hair.geometry.boundingBox.min.y<120,model:hair.name,straight:!!n.woman.straight}
    }))
    assert.equal(women.length,16)
    assert.equal(women.filter(n=>n.long).length,12)
    assert(women.every(n=>n.long===n.straight))
    const wardrobe=await page.evaluate(()=>[...test.crowd,test.friend].filter(n=>n.woman).map(n=>{
      const {kind,coat}=n.woman
      const rig=n.joints.Hips.parent
      const clothes=rig.getObjectByName('Winter '+kind)
      return {kind,coat,fitted:clothes?.isSkinnedMesh&&clothes.skeleton.getBoneByName('Hips')===n.joints.Hips,
        original:rig.children.some(m=>/_(Suit|Shirt|Heels|Shoes)$/.test(m.name))}
    }))
    assert(wardrobe.every(w=>w.fitted&&!w.original))
    assert.equal(new Set(wardrobe.map(w=>w.kind)).size,7)
    assert.equal(new Set(wardrobe.map(w=>w.coat)).size,17)
    for(const model of new Set(women.map(n=>n.model))){
      assert(women.some(n=>n.model===model&&n.long))
      assert(women.some(n=>n.model===model&&!n.long))
    }
    assert(await page.evaluate(i=>!!test.crowd[i].root.getObjectByName('Santa beard'),santa))
    const owners=new Set(),distance=[]
    for(const [i,seconds] of [1.1,.61,.85,3.45,4.55].entries()){
      const gift=await page.evaluate(seconds=>{
        test.step(seconds)
        test.view()
        const box=test.scene.getObjectByName('Santa handoff')
        const guest=test.crowd[box.userData.recipient]
        return {visible:box.visible,guest:guest.i,distance:box.position.distanceTo(guest.p.clone().setY(box.position.y))}
      },seconds)
      assert(gift.visible)
      owners.add(gift.guest)
      distance.push(gift.distance)
      await shot('santa-'+i)
    }
    assert.equal(owners.size,3)
    assert(distance[0]>distance[1]&&distance[1]>distance[2])
    await page.evaluate(()=>{
      test.aura.reward(30)
      const n=test.crowd[14]
      test.player.copy(n.p)
      test.player.z+=1.55
      test.step(.6)
    })
    if(mobile)await page.tap('#talk')
    else await page.keyboard.press('f')
    await page.evaluate(()=>test.step(.5))
    await shot('talk')
    assert(await page.evaluate(()=>{
      const el=document.querySelector('#toast.dialogue')
      if(!el)return false
      const box=el.getBoundingClientRect()
      return box.left>=0&&box.right<=innerWidth&&box.top>=0&&Number(getComputedStyle(el).zIndex)>0
    }))
    if(mobile){
      for(const size of [{width:390,height:844},{width:844,height:390},{width:320,height:568}]){
        await page.setViewportSize(size)
        await page.evaluate(()=>test.step(.03))
        const buttons=await page.locator('#touch button').evaluateAll(els=>els.map(e=>{
          const {left,right,bottom}=e.getBoundingClientRect()
          return [e.textContent,left>=innerWidth/2&&right<=innerWidth&&bottom<=innerHeight]
        }))
        assert.deepEqual(buttons,[['대화',true],['점프',true],['구걸',true],['주먹',true]])
        await page.tap('[data-key="hit"]')
        await page.tap('[data-key="hit"]')
        await page.touchscreen.tap(size.width/2,size.height/2)
        await page.touchscreen.tap(size.width/2,size.height/2)
        assert.equal(await page.evaluate(()=>visualViewport.scale),1)
        await shot('buttons-'+size.width)
      }
    }
    console.log(mobile?'phone':'desktop','Mixamo models, winter outfits, handoffs and dialogue OK')
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
