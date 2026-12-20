import * as T from 'three'
import {torso,arm as upperLimb,leg,addMuscleTarget} from './muscles.js'

// The David FBX contains only the visible face and hands under the clothing.
// Build the missing surfaces directly in its centimetre T-pose, with joint weights.
export function streetHero(skeleton){
  const pos=[],muscular=[],index=[],bones=[],weights=[],colors=[]
  const ids=Object.fromEntries(skeleton.bones.map((b,i)=>[b.name,i]))
  const skin=0x995b40,red=0xc72539,trim=0xffedcc
  const segments=28
  // Each row describes the centre, elliptical radii, bone blend and fabric colour.
  function loft(rows,shape,axis='y'){
    let start=pos.length/3
    for(const [i,[x,y,z,r,d,b,c=b,w=0,color=skin]] of rows.entries()){
      for(let j=0;j<segments;j++){
        const a=j*2*Math.PI/segments,u=Math.sin(a)*r,v=Math.cos(a)*d
        if(axis==='x')pos.push(x,y-u,z+v)
        else if(axis==='z')pos.push(x+u,y-v,z)
        else pos.push(x+u,y,z+v)
        const k=pos.length-3
        if(shape)muscular.push(...shape(pos[k],pos[k+1],pos[k+2]))
        else muscular.push(pos[k],pos[k+1],pos[k+2])
        bones.push(ids[b],ids[c],0,0)
        weights.push(1-w,w,0,0)
        colors.push(...new T.Color(color).toArray())
        if(i){
          const k=start+(i-1)*segments+j,l=start+(i-1)*segments+(j+1)%segments
          index.push(k,l,k+segments,l,l+segments,k+segments)
        }
      }
    }
  }
  const hip='Hips',back='Spine',mid='Spine1',chest='Spine2',neck='Neck'
  loft([
    [0,98,2,13,9,hip],[0,105,1,13.6,10,hip,back,.7],[0,108,1,13.4,9.8,back],
    [0,111,1,13.2,9.6,back,mid,.3],[0,114,.7,13.6,9.8,back,mid,.53],
    [0,117,.3,14.2,10,back,mid,.8],[0,120,0,15,10.3,mid],
    [0,123,0,16,10.6,mid,chest,.28],[0,126,0,16.8,11,mid,chest,.56],
    [0,129,0,17.8,11.4,mid,chest,.78],[0,132,.1,18.5,11.4,chest],
    [0,135,.1,18.8,11.2,chest],[0,140,-1.4,20.2,9.2,chest],
    [0,144,-2,19,7.4,chest],[0,146,-2.1,12.5,6.2,chest],
    [0,148,-1.6,6.2,5.3,chest,neck,.55],[0,152,0,5.2,5.9,neck],
    [0,158,1,5.1,5.8,neck,'Head',.9]
  ],torso)
  // Solid boxer briefs with an elastic waistband and contrasting hems.
  loft([[0,82,1,12,7],[0,87,1,17.9,11.9],[0,94,1,18.1,12.2],
    [0,100,1,16,11.5],[0,100.3,1,16.1,11.6],[0,103,1,15.5,11.3],[0,103,1,13,9]]
    .map((r,i)=>[...r,hip,back,.04,i>=4?trim:red]))
  for(const s of [-1,1]){
    const side=s>0?'Left':'Right',arm=side+'Arm',fore=side+'ForeArm',hand=side+'Hand'
    const thigh=side+'UpLeg',shin=side+'Leg',foot=side+'Foot'
    const sleeve=[
      [13,141,-2,5,5,chest],[17,141,-2,7.2,7,chest,arm,.45],
      [22,142,-2,7.3,7.3,chest,arm,.84],[27,142,-2.8,6,6.1,arm],
      [30,142,-3.1,5.7,5.7,arm],[35,142,-3.5,5.8,5.6,arm],[41,141,-4,4.6,4.6,arm],
      [47,141,-4,3.9,4,arm,fore,.46],[52,141,-4,4.4,4.5,fore],
      [61,141.5,-3.6,3.2,3.4,fore],[68,142,-3.4,2.7,3.4,fore,hand,.35],
      [71,142,-3,2.4,3.3,hand]
    ]
    if(s<0)sleeve.reverse()
    loft(sleeve.map(([x,...rest])=>[x*s,...rest]),upperLimb,'x')
    loft([
      [15*s,7,-4,3.2,3.2,foot],[15*s,13,-4,3.4,4,shin,foot,.5],
      [14*s,22,-3.8,3.9,4.4,shin],[13.7*s,34,-3.5,5.4,6.4,shin],
      [13*s,42,-2,5.2,5.6,shin],[12.7*s,50,-.4,5.3,5.6,shin,thigh,.55],
      [12*s,57,0,6,6.5,thigh],[11*s,66,1,7.2,8.1,thigh],[10*s,76,1.5,8.1,9.1,thigh],
      [9*s,87,1.5,8,9,thigh,hip,.32]
    ],leg)
    loft([[10*s,74,1.3,7.9,8.6,thigh,hip,0,trim],[10*s,74,1.3,8.8,10,thigh,hip,0,trim],
      [10*s,75.5,1.3,8.9,10.2,thigh,hip,0,trim],[10*s,75.8,1.3,8.9,10.3,thigh,hip,0,red],
      [9*s,85,1,9.4,11.7,thigh,hip,.32,red],[8*s,94,1,9.2,11.7,thigh,hip,.92,red],
      [8*s,97,1,7.5,10,hip,hip,0,red]],leg)
    loft([[15*s,5,-9,.2,.2,foot],[15*s,6,-7,3.1,5.6,foot],
      [15*s,6.3,-3,3.9,6.2,foot],[15.3*s,4,6,4.2,3.9,foot],
      [16*s,3,11,4.8,2.9,foot,side+'ToeBase',.57],[16*s,2.7,16,3.4,2.4,side+'ToeBase'],
      [16*s,2.7,17,.1,.1,side+'ToeBase']],null,'z')
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geo.setIndex(index);geo.computeVertexNormals()
  addMuscleTarget(geo,muscular)
  const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide}))
  mesh.name='Boxer briefs'
  mesh.bind(skeleton,new T.Matrix4())
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,90,0),160)
  return mesh
}
