import assert from 'node:assert/strict'

export async function checkPrint(page,out,download){
  const img=page.locator('#evePrint')
  await img.waitFor({state:'visible'})
  const dims=await img.evaluate(async node=>{
    await node.decode()
    return [node.naturalWidth,node.naturalHeight]
  })
  assert.deepEqual(dims,[1080,1920])
  assert.match(await img.getAttribute('alt'),
    /인성 (상위|하위) [\d.]+%\. 클리어 시간 .+?초\. 눈사람 부수기까지 \d+\.\d{2}초\./)
  assert(await page.locator('#eveSave').getAttribute('href'))
  await page.screenshot({path:out+'-screen.jpg',quality:91})
  if(download){
    const received=page.waitForEvent('download')
    await page.click('#eveSave')
    const saved=await received
    assert.equal(saved.suggestedFilename(),'Homeless-Christmas-report.jpg')
    await saved.saveAs(out+'.jpg')
    assert.equal(await saved.failure(),null)
  }
}

export async function mockSharing(page){
  // Test the exact outbound payload without handing it to an external application.
  await page.evaluate(()=>{
    Object.defineProperties(navigator,{
      canShare:{value:({files})=>files.length===1&&files[0].type==='image/jpeg'},
      share:{value:async({files})=>{window.sentFile=files[0].name}},
      clipboard:{value:{writeText:async text=>{window.copiedLink=text}}}
    })
  })
}

export async function checkSharing(page){
  await page.waitForSelector('#eveShare:visible')
  await page.click('#eveShare')
  assert.equal(await page.evaluate(()=>window.sentFile),'Homeless-Christmas-report.jpg')
  await page.click('#eveLink')
  assert(await page.evaluate(()=>window.copiedLink===location.origin+location.pathname))
}
