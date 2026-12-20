import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {singer,deliveries,couple} from './stories.js'
import {tmpdir} from 'node:os'
import {checkPrint,checkSharing,mockSharing} from './viral/check.mjs'

const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  for(const mobile of process.argv.includes('--touch')?[true]:[false,true]){
    const mode=mobile?'phone':'desktop'
    const page=await browser.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1120,height:700}})
    page.setDefaultTimeout(25000)
    page.setDefaultNavigationTimeout(60000)
    await page.route('**/@vite/client*',route=>route.fulfill({contentType:'application/javascript',body:''}))
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
    if(mobile&&!process.argv.includes('--mixamo'))await page.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({contentType:'application/javascript',body:'export async function loadCast(){}'}))
    // Advance simulation at fixed intervals between actual keyboard/touch inputs.
    await page.route(/\/game\.js(\?.*)?$/,async route=>{
      const response=await route.fetch()
      const source=(await response.text()).replace('if(active){\n   if(intro)intro.tick','if(false){\n   if(intro)intro.tick')
        .replace('const playTime=stopwatch()','window.playMs=0;const playTime=stopwatch(()=>window.playMs)')
      await route.fulfill({response,body:source+`
        window.test={events,hero,cam,player,crowd,s,store,friend,aura,keys,scene,
          get time(){return time},get launched(){return launched},get speaker(){return speaker},
          step(duration){
            for(let i=0;i<Math.ceil(duration*30)&&active;i++){
              if(intro)intro.tick(1/30,1/30)
              else if(hitStop>0){hitStop-=1/30;update(0,1/30)}
              else update(1/30)
            }
          },
          go(x,z){player.set(x,0,z);cam.rotation.y=0;this.step(.14)}
        }
      `})
    })
    const out=(process.env.SHOTS_DIR||tmpdir())+'/christmas-'+mode+'-'
    const shot=name=>page.screenshot({path:out+name+'.jpg',quality:91})
    const step=t=>page.evaluate(t=>test.step(t),t)
    const elapse=ms=>page.evaluate(ms=>window.playMs+=ms,ms)
    const go=(x,z)=>page.evaluate(([x,z])=>test.go(x,z),[x,z])
    const press=async key=>{
      if(mobile)await page.tap(key==='hit'?'[data-key="hit"]':'#hud [data-key="Key'+key.toUpperCase()+'"]')
      else if(key==='hit')await page.mouse.click(440,330)
      else await page.keyboard.press(key)
      await step(.1)
    }
    const check=async (id,score,phase='field')=>{
      const actual=await page.evaluate(()=>[test.events.current?.id||null,test.aura.score,test.events.mode])
      console.log(mode,actual)
      assert.deepEqual(actual,[id,score,phase])
    }
    await page.goto(process.env.GAME_URL||'http://127.0.0.1:5173/')
    await page.waitForFunction(()=>!!window.test)
    if(process.argv.includes('--partial')&&!mobile)await page.waitForFunction(()=>test.hero.animate)
    else if(!mobile||process.argv.includes('--mixamo'))await page.waitForFunction(()=>test.hero.animate&&test.crowd.every(n=>n.animate))
    await page.evaluate(()=>document.fonts.ready)
    const cast=await page.evaluate(()=>test.crowd.map(n=>({
      woman:!!n.woman,partner:n.type==='연인'?n.friend.i:null
    })))
    assert(cast.some(n=>n.woman&&n.partner===null))
    for(const n of cast)if(n.partner!==null)assert.notEqual(n.woman,cast[n.partner].woman)
    assert.notEqual(cast[couple[0]].woman,cast[couple[1]].woman)
    await step(1)
    assert(!await page.isVisible('#beg'))
    // Count 12.5 seconds of the prologue, 90 in the plaza and 23 at the final prompt.
    await elapse(12500)
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true})
      document.dispatchEvent(new Event('visibilitychange'))
      window.playMs+=60000
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await shot('intro')
    await page.click('#smash')
    await step(12)
    await page.waitForSelector('#hud:visible')
    await check('aid',0)
    assert.equal(await page.evaluate(()=>test.s.received),7)
    assert.equal(await page.locator('#countdown,#muscle,[data-key=KeyK]').count(),0)
    await page.keyboard.press('k')
    assert(await page.evaluate(()=>!test.hero.act))
    // B works at the wake-up spot without walking or turning first.
    assert.equal(await page.isVisible('#beg'),mobile)
    assert.equal(await page.locator('#hint,#acts,[data-key=KeyJ],[data-key=KeyE]').count(),0)
    await page.keyboard.press('j')
    assert(await page.evaluate(()=>!test.hero.act))
    await page.waitForFunction(()=>getComputedStyle(document.getElementById('blackout')).opacity==='0')
    await shot('awake')
    assert(await page.evaluate(()=>{
      const message=document.querySelector('#toast').getBoundingClientRect()
      const lines=[...document.querySelectorAll('#hud .smalltalk:not([hidden])')]
      return lines.length>0&&lines.every(el=>{
        const r=el.getBoundingClientRect()
        return getComputedStyle(el).textShadow==='none'&&
          (r.left>=message.right||r.right<=message.left||r.top>=message.bottom||r.bottom<=message.top)
      })
    }))
    const noAlbum=async()=>{
      assert.equal(await page.locator('#keepsake:visible,#evePrint:visible,#clearTime:visible').count(),0)
      assert.equal(await page.getByRole('button',{name:/인성 검사|네컷/}).count(),0)
    }
    await noAlbum()
    assert.equal(await page.locator('#eveEnd').count(),0)
    await page.keyboard.press('Escape')
    await page.waitForSelector('#menu:visible')
    await elapse(60000)
    await noAlbum()
    await page.click('#start')
    await page.waitForSelector('#hud:visible')
    await elapse(90000)
    await press('b')
    await step(1.7)
    const kneeling=()=>page.evaluate(()=>{
      const h=test.hero
      return h.act?.type==='beg'&&!h.fall&&!test.launched&&test.player.y===0&&
        (h.joints?h.joints.Hips.position.y<60:h.body.position.y<-.36)
    })
    assert(await kneeling())
    assert.equal(await page.evaluate(()=>test.s.received),7)
    await shot('plead')
    await step(.55)
    assert(await kneeling())
    assert(await page.evaluate(()=>test.hero.act.target.provoked>0&&test.s.received===7))
    await shot('approach')
    await page.evaluate(()=>{
      for(let i=0;i<45&&!test.launched;i++)test.step(1/30)
    })
    assert(await page.evaluate(()=>test.launched&&test.hero.fall&&!test.hero.act&&test.s.received===8))
    await step(.28)
    assert(await page.evaluate(()=>test.player.y>1.5))
    await shot('air')
    await step(2.6)
    assert(await page.evaluate(()=>!test.hero.act&&!test.launched&&test.s.received===8&&test.s.cash===0&&test.s.begged===0))
    await check('aid',0)
    // At a former pickup spot, using empty ground must not pay the player.
    await go(4.53,-4.94)
    assert.equal(await page.locator('#hint').count(),0)
    await press('f')
    assert.equal(await page.evaluate(()=>test.s.cash),0)
    await check('aid',0)
    const buy=async name=>{
      await page.getByRole('button',{name:new RegExp(name)}).click()
      await page.click('#buy')
    }
    const costume=()=>page.evaluate(()=>{
      const root=test.hero.root
      const model=root.getObjectByName('Hero-david')||root
      return {
        antlers:model.getObjectByName('Rudolph antlers').visible,
        cape:model.getObjectByName('Embroidered cape').parent.visible
      }
    })
    await page.click('#openShop')
    await page.getByRole('button',{name:/여자친구/}).click()
    assert(await page.isDisabled('#buy'))
    await page.waitForTimeout(900)
    await elapse(60000)
    await shot('shop')
    await page.click('#closeShop')
    const help=async()=>{
      await go(1.5,12.54)
      await press('f')
      assert(await page.evaluate(()=>test.hero.act?.help))
      await step(4.4)
      await check('photo',30)
    }
    const steal=async()=>{
      await go(0,6.44)
      await press('f')
      await check('photo',30,'chase')
      assert.deepEqual(await page.evaluate(()=>test.crowd.filter(n=>n.hunting).map(n=>n.i)),[singer])
    }
    const duel=async()=>{
      await go(-3.5,8.4)
      await press('f')
      await check('photo',30,'camera')
      if(mobile)await page.tap('#cancelPhoto')
      else await page.keyboard.press('Escape')
      await step(.1)
      await check('photo',30)
      await press('f')
      await check('photo',30,'camera')
      await shot('camera')
      await press('f')
      await check('tree',200)
      assert(await page.isVisible('#snapshot'))
      await step(2.5)
      await go(3.8,3.55)
      await press('f')
      await step(1.7)
      await shot('lights')
      await step(1)
      await check('duel',450)
      assert.deepEqual(await costume(),{antlers:true,cape:false})
      await shot('rudolph')
      await go(0,-7.32)
      await step(.6)
      await shot('giving')
      await press('f')
      await step(2.42)
      await check('duel',450,'fight')
      assert(await page.evaluate(()=>!test.scene.getObjectByName('Santa handoff').visible))
      assert.equal(await page.evaluate(()=>test.crowd.filter(n=>n.seat).length),33)
    }
    await help()
    await step(3.5)
    await shot('quest')
    if(!mobile){
      await steal()
      await step(2)
      assert.match(await page.innerText('#defeat'),/마을의 쓰레기/)
      assert.equal(await page.evaluate(()=>test.s.stolen),0)
      await step(9)
      await check('aid',0)
      await help()
      await duel()
      await step(6)
      assert.match(await page.innerText('#defeat'),/패배/)
      await step(9)
      await check('aid',0)
      await step(1)
      assert(await page.evaluate(()=>test.scene.getObjectByName('Santa handoff').visible))
      await help()
    }
    await steal()
    await page.keyboard.down('Shift')
    for(const [key,t] of [['s',1.52],['a',2.23],['w',3.85]]){
      await page.keyboard.down(key)
      await step(t)
      await page.keyboard.up(key)
      if(key==='s'){
        // After the grace period, even an angry bystander within grabbing distance is harmless.
        await page.evaluate(()=>{
          const other=test.crowd[10]
          other.p.copy(test.player)
          other.p.x+=.8
          other.mad=2
          test.step(.4)
        })
        assert(await page.evaluate(()=>!test.events.failure&&!test.crowd[10].hunting&&!test.launched))
      }
    }
    await page.keyboard.up('Shift')
    await check('photo',30)
    assert(await page.evaluate(()=>test.crowd.every(n=>!n.chasing)))
    assert.equal(await page.evaluate(()=>test.s.cash),12000)
    assert.equal(await page.evaluate(()=>test.s.stolen),12000)
    await page.click('#openShop')
    await buy('여자친구')
    assert(await page.isDisabled('#buy'))
    await page.click('#closeShop')
    await step(.2)
    assert(await page.evaluate(()=>test.friend.root.visible&&test.s.cash===0))
    await go(-6,5)
    await step(4)
    assert(await page.evaluate(()=>test.friend.p.distanceTo(test.player)<2))
    await page.evaluate(()=>{test.s.cash+=2000})
    await page.click('#openShop')
    await buy('첫눈 패딩')
    await shot('clothes')
    await page.click('#closeShop')
    await step(.3)
    assert(await page.evaluate(()=>test.hero.outfit==='ice'&&test.s.cash===200))
    await page.evaluate(()=>{test.s.cash+=3000})
    await page.click('#openShop')
    await buy('산타 대장')
    assert.equal(await page.innerText('#purse'),'₩0')
    await shot('captain')
    await page.click('#closeShop')
    await step(.2)
    assert.deepEqual(await costume(),{antlers:false,cape:true})
    await page.click('#openShop')
    await buy('아우라 의상')
    await page.click('#closeShop')
    await duel()
    await shot('fight')
    for(let i=0;i<9;i++){
      if(await page.evaluate(()=>test.events.mode!=='fight'))break
      await press('hit')
      await step(1/30)
      if(i<4){
        const hit=await page.evaluate(()=>{
          const boss=test.events.opponent
          return [santaHP.value,boss.flinch>0,boss.hitSide]
        })
        assert.deepEqual(hit,[4-i,true,i%2?-1:1])
        await shot('recoil-'+i)
      }
      await step(.36)
      console.log(await page.evaluate(()=>[myHP.value,santaHP.value,test.launched,test.s.hits,test.player.distanceTo(test.crowd[16].p)]))
    }
    await check('gifts',750)
    assert(await page.evaluate(()=>!test.scene.getObjectByName('Santa handoff').visible))
    assert(await page.evaluate(()=>test.hero.delivering))
    assert.deepEqual(await costume(),{antlers:false,cape:false})
    await shot('santa')
    assert.equal(deliveries.length,5)
    const walkTo=async(x,z)=>{
      const error=await page.evaluate(([x,z])=>{
        const {cam,player,keys}=test
        cam.rotation.y=Math.atan2(player.x-x,player.z-z)
        keys.add('KeyW')
        test.step(Math.hypot(player.x-x,player.z-z)/4.5)
        keys.delete('KeyW')
        test.step(.25)
        return Math.hypot(player.x-x,player.z-z)
      },[x,z])
      assert(error<.2,'blocked on the way to '+[x,z]+' by '+error+'m')
    }
    for(const [index,{x,z,name}] of deliveries.entries()){
      if(index<2)await go(x,z+1)
      if(index===2){
        await walkTo(11,-12)
        await walkTo(15,-12)
        await shot('entrance')
        await walkTo(29,-12)
        await walkTo(29,-9.5)
        await shot('alley')
      }
      if(index===3)await walkTo(29,6.5)
      if(index===4){
        await walkTo(29,12)
        await walkTo(22,12)
        await shot('exit')
        await walkTo(10.5,12)
        await walkTo(x,z+1)
      }
      assert.match(await page.innerText('#person'),new RegExp(index+' / 5'))
      assert((await page.innerText('#request')).includes(name))
      await press('f')
      if(index<4)await check('gifts',750)
    }
    await check('child',999)
    assert.deepEqual(await costume(),{antlers:false,cape:true})
    // Cover both ends of the interaction range as well as the usual approach.
    const approach=mobile?(process.argv.includes('--mixamo')?14.3:11.8):13
    await go(0,approach)
    // A bystander is about to land a punch on the very next frame.
    const received=await page.evaluate(()=>{
      const n=test.crowd[10]
      n.p.copy(test.player)
      n.p.z+=.8
      n.mad=8
      n.hunting=true
      n.act={type:'combo',duration:1.76,elapsed:.32}
      return test.s.received
    })
    await press('f')
    await check('child',999,'reunion')
    const position=await page.evaluate(()=>test.player.toArray())
    assert(Math.abs(position[2]-11.8)>=1)
    const safe=async()=>assert.deepEqual(await page.evaluate(()=>[
      test.s.received,test.launched,test.player.toArray()
    ]),[received,false,position])
    await page.keyboard.press('f')
    await page.keyboard.down('w')
    await step(.8)
    await page.keyboard.up('w')
    await safe()
    assert.equal(await page.innerText('#toast'),'“아까 눈사람 부숴서 미안해.”')
    assert(await page.evaluate(()=>test.speaker===test.hero))
    assert(await page.isHidden('#talk'))
    assert(await page.evaluate(()=>{
      const bubble=document.querySelector('#toast.dialogue')
      return !test.friend.root.visible&&bubble&&getComputedStyle(bubble).position==='absolute'&&
        Number(getComputedStyle(bubble).zIndex)>(Number(getComputedStyle(document.querySelector('#episode')).zIndex)||0)
    }))
    await shot('apology')
    await step(1.1)
    await page.waitForSelector('#eveName[open]')
    await noAlbum()
    assert.equal(await page.inputValue('#eveInput'),'')
    await elapse(60000)
    await shot('name')
    await page.fill('#eveInput',mobile?'우진':'FEO 베테랑')
    await page.press('#eveInput','f')
    await page.press('#eveInput','Backspace')
    if(mobile)await page.tap('.eve-submit')
    else await page.click('.eve-submit')
    await page.waitForSelector('#hud:visible')
    await page.keyboard.press('e')
    await step(.1)
    assert.equal(await page.innerText('#toast'),'“알았어요.. 그러면 내 눈사람은요?”')
    assert(await page.evaluate(()=>test.speaker.head===test.scene.getObjectByName('Toddler head')))
    assert(await page.isHidden('#talk'))
    await step(5)
    await safe()
    await check('child',999,'reunion')
    assert(await page.isVisible('#toast.dialogue'))
    assert.equal(await page.innerText('#talkLabel'),'눈사람 놀이 제안하기')
    await shot('child')
    await press('f')
    await check(null,999,'reunion')
    await step(2)
    await safe()
    assert(await page.evaluate(()=>test.speaker===test.hero))
    assert.equal(await page.innerText('#toast'),'“우리 다시 눈사람 놀이 할까?”\n“이번엔 내가 눈사람 할게.”')
    await shot('invitation')
    await step(1.5)
    await page.waitForSelector('#prologue.encore')
    await step(4)
    await shot('prompt')
    assert(await page.evaluate(()=>{
      const {scene,cam}=test
      const head=scene.getObjectByName('Toddler head')
      const aim=cam.position.clone().sub(head.getWorldPosition(cam.position.clone())).normalize()
      return !scene.getObjectByName('Snowman')&&!scene.getObjectByName('Snowman button')&&
        head.getWorldDirection(cam.position.clone()).dot(aim)>.999
    }))
    await mockSharing(page)
    await elapse(23000)
    await page.click('#smash')
    await elapse(10000)
    await step(5)
    await noAlbum()
    assert(await page.evaluate(()=>test.scene.getObjectByName('Snowman')?.visible))
    await step(7)
    await page.waitForSelector('#keepsake:visible')
    assert(await page.evaluate(()=>document.getElementById("photo").naturalWidth===1600))
    await page.waitForTimeout(800)
    await shot('end')
    await checkPrint(page,out+'report',true)
    assert.match(await page.getAttribute('#evePrint','alt'),mobile?/우진/:/FEO 베테랑/)
    assert.equal(await page.innerText('#clearTime'),'2분 05초')
    assert.match(await page.getAttribute('#evePrint','alt'),/클리어 시간 2분 05초/)
    assert.equal(await page.locator('#eveEnd,#eveStrip,#eveStudio,#eveColors').count(),0)
    await checkSharing(page)
    await page.click('#return')
    await step(.1)
    assert(await page.isVisible('#hud'))
    await check(null,999)
    assert(await page.evaluate(()=>!test.events.locked&&!test.events.crowdPaused))
    await noAlbum()
    await page.keyboard.press('Escape')
    assert(await page.isVisible('#menu'))
    await noAlbum()
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
