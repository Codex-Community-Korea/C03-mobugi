import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {singer} from './stories.js'

const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  for(const mobile of process.argv.includes('--touch')?[true]:[false,true]){
    const mode=mobile?'phone':'desktop'
    const page=await browser.newPage(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1120,height:700}})
    page.setDefaultTimeout(10000)
    await page.route('**/@vite/client*',route=>route.fulfill({contentType:'application/javascript',body:''}))
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
    if(mobile)await page.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({contentType:'application/javascript',body:'export async function loadCast(){}'}))
    // Advance simulation at fixed intervals between actual keyboard/touch inputs.
    await page.route(/\/game\.js(\?.*)?$/,async route=>{
      const response=await route.fetch()
      const source=(await response.text()).replace('if(active){\n   if(intro)intro.tick','if(false){\n   if(intro)intro.tick')
      await route.fulfill({response,body:source+`
        window.test={events,hero,cam,player,crowd,s,store,friend,aura,keys,
          get time(){return time},get launched(){return launched},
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
    const shot=name=>page.screenshot({path:'/tmp/christmas-'+mode+'-'+name+'.jpg',quality:91})
    const step=t=>page.evaluate(t=>test.step(t),t)
    const go=(x,z)=>page.evaluate(([x,z])=>test.go(x,z),[x,z])
    const press=async key=>{
      if(mobile)await page.tap(key==='hit'?'[data-key="hit"]':key==='e'&&await page.isVisible('#viewfinder')?'#viewfinder .scarf':'#hud [data-key="Key'+key.toUpperCase()+'"]')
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
    if(!mobile)await page.waitForFunction(()=>!!test.hero.animate)
    await page.evaluate(()=>document.fonts.ready)
    await step(1)
    assert(!await page.isVisible('#beg'))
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
    assert(await page.isVisible('#beg kbd'))
    assert.equal(await page.innerText('#begLabel'),'구걸하기')
    await page.waitForFunction(()=>getComputedStyle(document.getElementById('blackout')).opacity==='0')
    await shot('awake')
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
    assert.doesNotMatch(await page.innerText('#hint'),/사용|E /)
    await press('e')
    assert.equal(await page.evaluate(()=>test.s.cash),0)
    await check('aid',0)
    const buy=async name=>{
      await page.getByRole('button',{name:new RegExp(name)}).click()
      await page.click('#buy')
    }
    await page.click('#openShop')
    await page.getByRole('button',{name:/여자친구/}).click()
    assert(await page.isDisabled('#buy'))
    await page.waitForTimeout(900)
    await shot('shop')
    await page.click('#closeShop')
    const help=async()=>{
      await go(1.5,12.54)
      await press('b')
      await step(4.4)
      await check('photo',30)
    }
    const steal=async()=>{
      await go(0,6.44)
      await press('e')
      await check('photo',30,'chase')
      assert.deepEqual(await page.evaluate(()=>test.crowd.filter(n=>n.hunting).map(n=>n.i)),[singer])
    }
    const duel=async()=>{
      await go(-3.5,8.4)
      await press('f')
      await check('photo',30,'camera')
      await shot('camera')
      await press('e')
      await check('tree',200)
      assert(await page.isVisible('#snapshot'))
      await step(2.5)
      await go(3.8,3.55)
      await press('e')
      await step(1.7)
      await shot('lights')
      await step(1)
      await check('duel',450)
      await go(0,-7.32)
      await press('f')
      await step(2.42)
      await check('duel',450,'fight')
      assert.equal(await page.evaluate(()=>test.crowd.filter(n=>n.seat).length),33)
    }
    await help()
    await step(3.5)
    await shot('quest')
    if(!mobile){
      await steal()
      await step(2)
      assert.match(await page.innerText('#defeat'),/마을의 쓰레기/)
      await step(9)
      await check('aid',0)
      await help()
      await duel()
      await step(6)
      assert.match(await page.innerText('#defeat'),/패배/)
      await step(9)
      await check('aid',0)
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
    assert(await page.evaluate(()=>test.hero.delivering))
    await shot('santa')
    for(const [x,z] of [[-10,-7],[11,-5],[10,10]]){
      await go(x,z)
      await press('e')
    }
    await check('child',999)
    await go(0,13)
    await press('f')
    await step(.8)
    await shot('child')
    await press('f')
    await step(3.5)
    await page.waitForSelector('#prologue.encore')
    await page.click('#smash')
    await step(12)
    await page.waitForSelector('#keepsake:visible')
    assert(await page.evaluate(()=>document.getElementById("photo").naturalWidth===1600))
    await page.waitForTimeout(800)
    await shot('end')
    await page.click('#return')
    await step(.1)
    assert(await page.isVisible('#hud'))
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
