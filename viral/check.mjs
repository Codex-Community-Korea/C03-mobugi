import assert from 'node:assert/strict'

export async function checkPrint(page,out,download){
  const img=page.locator('#evePrint')
  await img.waitFor({state:'visible'})
  const dims=await img.evaluate(async node=>{
    await node.decode()
    return [node.naturalWidth,node.naturalHeight]
  })
  assert.deepEqual(dims,[1080,1920])
  assert(await page.locator('#eveSave').getAttribute('href'))
  await page.screenshot({path:out+'-studio.jpg',quality:91})
  if(download){
    const received=page.waitForEvent('download')
    await page.click('#eveSave')
    const saved=await received
    assert.match(saved.suggestedFilename(),/Homeless-Christmas-(strip|report)\.jpg/)
    await saved.saveAs(out+'.jpg')
    assert.equal(await saved.failure(),null)
  }
}

export async function checkSharing(page){
  // Test the exact outbound payload without handing it to an external application.
  await page.evaluate(()=>{
    Object.defineProperties(navigator,{
      canShare:{value:({files})=>files.length===1&&files[0].type==='image/jpeg'},
      share:{value:async({files})=>{window.sentFile=files[0].name}},
      clipboard:{value:{writeText:async text=>{window.copiedLink=text}}}
    })
  })
  await page.click('#eveColors button:nth-child(2)')
  await page.waitForSelector('#eveShare:visible')
  await page.click('#eveShare')
  assert.equal(await page.evaluate(()=>window.sentFile),'Homeless-Christmas-strip.jpg')
  await page.click('#eveLink')
  assert(await page.evaluate(()=>window.copiedLink===location.origin+location.pathname))
}
