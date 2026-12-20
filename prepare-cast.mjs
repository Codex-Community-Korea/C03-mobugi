// Offline conversion on macOS. Input directories contain the team's Mixamo FBX files.
import * as T from 'three'
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import {resolveObjectURL} from 'node:buffer'
import {execFileSync} from 'node:child_process'
import {gzipSync} from 'node:zlib'
import {join} from 'node:path'
import fs from 'node:fs'
import os from 'node:os'

const out='local-cast'
fs.mkdirSync(out,{recursive:true})
const dirs=process.argv.slice(2).filter(x=>x!=='--motions-only')
const find=name=>dirs.map(dir=>join(dir,name+'.fbx')).find(f=>fs.existsSync(f))
const clean=name=>name.replace(/^mixamorig\d*/,'')
T.TextureLoader.prototype.load=function(uri){const t=new T.Texture();t.uri=uri;return t}
function load(name){
 const file=find(name)
 if(!file)throw Error('Missing '+name)
 const b=fs.readFileSync(file)
 return new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
}
function save(name,obj){
 const data=gzipSync(JSON.stringify(obj,(_,v)=>typeof v==='number'?Math.round(v*1e5)/1e5:v))
 fs.writeFileSync(join(out,name+'.bin'),data)
 console.log(name,Math.round(data.length/1024),'KB')
}
async function texture(map,size){
 const blob=resolveObjectURL(map.uri)
 if(!blob)throw Error('Embedded texture required')
 const src=join(tmp,'source.png'),dst=join(tmp,'compressed.jpg')
 fs.writeFileSync(src,Buffer.from(await blob.arrayBuffer()))
 execFileSync('sips',['-Z',String(size),'-s','format','jpeg','-s','formatOptions','88',src,'--out',dst])
 return 'data:image/jpeg;base64,'+fs.readFileSync(dst).toString('base64')
}
const clips={}
const extras={beg:'Praying',dance:'Silly Dancing',busk:'Guitar Playing',
  build:'Kneeling Inspecting',combo:'anim_boxing_combo',run:'Running',gather:'Picking Up'}
for(const [key,file] of Object.entries({walk:'anim_walk',idle:'anim_nervously_look_around',fall:'anim_knocked_out',panic:'Terrified',punch:'anim_cross_punch',...extras})){
 if(extras[key]&&!find(file))continue
 const model=load(file),clip=model.animations[0]
 const height=model.children.find(n=>n.name.endsWith('Hips')).position.y
 clip.name=key
 clip.tracks=clip.tracks.filter(t=>(extras[key]||!t.name.includes('Hand')) && (t.name.endsWith('.quaternion')||t.name.endsWith('Hips.position')))
 for(let t of clip.tracks){
  t.name=clean(t.name)
  if(t.name==='Hips.position')for(let i=0;i<t.values.length;i+=3){
    t.values[i+1]/=height
    if(key==='beg'){
      // Keep the feet near the interaction point as the knees move forward.
      t.values[i]-=4
      t.values[i+2]=(t.values[i+2]+30)*.55
    }
    if(['fall','panic','run','combo'].includes(key))t.values[i]=t.values[i+2]=0
  }
 }
 clips[key]=T.AnimationClip.toJSON(clip.optimize())
}
save('motion',clips)
if(process.argv.includes('--motions-only'))process.exit(0)
const tmp=fs.mkdtempSync(join(os.tmpdir(),'winter-'))
for(const name of ['david','joe','brian']){
 const model=load(name+'_tpose'),maps={},bones=[],parts=[],index=new Map()
 // FBX creates duplicate joints for separate garments. Keep one hierarchy.
 model.traverse(n=>{
   if(!n.isBone||index.has(n.name))return
   index.set(n.name,bones.length)
   bones.push([clean(n.name),index.get(n.parent.name)??-1,n.position.toArray(),n.quaternion.toArray()])
 })
 const meshes=[]
 model.traverse(n=>{if(n.isSkinnedMesh&&!n.name.includes('Eyelashes'))meshes.push(n)})
 for(const n of meshes){
   const mat=n.material,slot=mat.name
   if(!maps[slot])maps[slot]=[await texture(mat.map,mat.alphaMap?512:1024),mat.alphaMap?await texture(mat.alphaMap,512):null]
   const g=mergeVertices(n.geometry)
   const a=g.attributes.skinIndex
   for(let j=0;j<a.array.length;j++)a.array[j]=index.get(n.skeleton.bones[a.array[j]].name)
   parts.push([n.name,slot,g.toJSON()])
 }
 save(name,{bones,parts,maps})
}
fs.unlinkSync(join(tmp,'source.png'));fs.unlinkSync(join(tmp,'compressed.jpg'));fs.rmdirSync(tmp)
