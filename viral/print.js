// All coordinates are on the actual 9:16 print, not CSS pixels.
const cream='#fff4d9',ink='#123f37',red='#ae2732',gold='#e2ad54'
const display='Jua, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
const serif='Georgia, "Times New Roman", serif'
function text(c,value,x,y,size,color=ink,width=820,align='center',font=display){
  c.fillStyle=color
  c.textAlign=align
  c.textBaseline='middle'
  c.font=size+'px '+font
  c.fillText(value,x,y,width)
}
function rule(c,y,dashed=false){
  c.save()
  c.strokeStyle='#bb9662'
  c.lineWidth=2
  if(dashed)c.setLineDash([12,10])
  c.beginPath()
  c.moveTo(137,y)
  c.lineTo(943,y)
  c.stroke()
  c.restore()
}
function star(c,x,y,r,color){
  c.fillStyle=color
  c.beginPath()
  c.moveTo(x,y-r)
  for(const [dx,dy] of [[.24,-.24],[.8,0],[.24,.24],[0,1],[-.24,.24],[-.8,0],[-.24,-.24]])
    c.lineTo(x+dx*r,y+dy*r)
  c.fill()
}

function holly(c,x,y,scale=1){
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  for(const side of [-1,1]){
    c.save()
    c.scale(side,1)
    c.rotate(side*.18)
    c.fillStyle=side>0?'#297457':'#124b3a'
    c.fill(new Path2D('M0 0 Q23 -7 17 -30 Q42 -23 54 -47 Q51 -24 70 -18 Q48 -14 48 4 Q31 -5 24 13 Z'))
    c.strokeStyle='#efd895'
    c.lineWidth=2
    c.stroke(new Path2D('M0 0 Q34 -10 48 -33'))
    c.restore()
  }
  for(const [i,j] of [[-10,0],[10,-4],[3,13]]){
    c.fillStyle='#b42030'
    c.beginPath();c.arc(i,j,11,0,2*Math.PI);c.fill()
    c.fillStyle='#ffd3a4'
    c.beginPath();c.arc(i-3,j-4,2.8,0,2*Math.PI);c.fill()
  }
  c.restore()
}

// Small Nordic cross-stitch stars along the selvedge.
const stitch=['100010001','010111010','001010100','010010010','111101111',
  '010010010','001010100','010111010','100010001']
function wrap(c,color){
  c.fillStyle=color
  c.fillRect(0,0,1080,1920)
  for(const rotate of [false,true]){
    c.save()
    if(rotate)c.transform(0,1,1,0,0,0)
    for(let x=-100;x<1920;x+=152){
      c.fillStyle='#100c1740'
      c.fillRect(x,0,52,1920)
      c.fillStyle='#ffe7ba21'
      for(const i of [4,46,82,88])c.fillRect(x+i,0,2,1920)
      c.fillStyle='#efbe6755'
      c.fillRect(x+102,0,3,1920)
    }
    c.restore()
  }
  for(let x=0;x<1080;x+=4){
    c.fillStyle='#fff7cf10'
    c.fillRect(x,0,1,1920)
  }
  for(const y of [59,1861]){
    for(let x=60;x<=1020;x+=120){
      c.fillStyle='#ffe5aece'
      stitch.forEach((row,i)=>{
        for(let j=0;j<9;j++)if(row[j]==='1')c.fillRect(x+(j-4)*6-2,y+(i-4)*6-2,5,5)
      })
      star(c,x+60,y,9,gold)
    }
  }
}
function paper(c,x,y,w,h){
  c.save()
  c.shadowColor='#0e061780'
  c.shadowBlur=32
  c.shadowOffsetY=18
  const g=c.createLinearGradient(x,y,x+w,y+h)
  g.addColorStop(0,cream)
  g.addColorStop(.53,'#fff9ec')
  g.addColorStop(1,'#ffecc7')
  c.fillStyle=g
  c.fillRect(x,y,w,h)
  c.restore()
}
function photo(c,img,x,y,w,h){
  if(!img)return
  const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height
  const scale=Math.max(w/iw,h/ih)
  c.drawImage(img,(iw-w/scale)/2,(ih-h/scale)/2,w/scale,h/scale,x,y,w,h)
  c.strokeStyle='#4f291d40'
  c.lineWidth=2
  c.strokeRect(x,y,w,h)
}
function report(c,data,img){
  wrap(c,'#145341')
  paper(c,82,132,916,1656)
  c.lineWidth=3
  c.strokeStyle='#be8a4d'
  c.strokeRect(103,153,874,1614)
  text(c,'N O R T H   P O L E     /     2 0 2 6',540,222,'bold 26',red,610,'center',serif)
  text(c,'크리스마스 인성 검사',540,308,77,ink,602)
  holly(c,178,303,.69)
  holly(c,902,303,.69)
  photo(c,img,137,382,806,403)
  const subject=data.name==='아저씨'?data.name:data.name+' 님'
  text(c,subject+'의 검사 결과',540,846,47,ink,680)
  star(c,168,846,18,gold)
  star(c,912,846,18,gold)
  text(c,data.headline,540,955,128,red,784)
  rule(c,1036,true)
  for(const [i,[label,value]] of data.rows.entries()){
    const y=1084+60*i,color=i===0?red:ink
    text(c,label,174,y,44,color,370,'left')
    const start=174+Math.min(370,c.measureText(label).width)+24
    text(c,value,906,y,48,color,320,'right')
    const end=906-Math.min(320,c.measureText(value).width)-24
    for(let x=start;x<end;x+=17){
      c.fillStyle='#b89a72'
      c.fillRect(x,y+6,4,4)
    }
  }
  rule(c,1430,true)
  star(c,181,1505,25,gold)
  star(c,899,1505,25,gold)
  text(c,data.title,540,1509,77,red,631)
  text(c,data.line,540,1601,42,ink,782)
  rule(c,1664)
  text(c,'Homeless Christmas',540,1712,'italic bold 41',ink,690,'center',serif)
}
export async function printStory(data,cover){
  await document.fonts.load('40px Jua').catch(()=>{})
  if(cover?.decode)await cover.decode()
  const out=document.createElement('canvas')
  out.width=1080
  out.height=1920
  const c=out.getContext('2d',{alpha:false})
  report(c,data,cover)
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/jpeg',.95))
  out.width=out.height=0
  if(!blob)throw Error('이미지를 만들 수 없어요.')
  return new File([blob],'Homeless-Christmas-report.jpg',{type:blob.type})
}
