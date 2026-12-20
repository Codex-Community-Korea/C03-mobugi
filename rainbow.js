import {Vector3} from 'three'

// One vertical spectrum across skinned and rigid parts, even while crouching or jumping.
// The source materials may also be worn by pedestrians or used by the scenery.
export function rainbowBody(){
  const band={value:new Vector3()}
  let phase=0
  function dress(body){
    const copies=new Map()
    body.traverse(mesh=>{
      if(!mesh.isMesh||mesh.material.isMeshBasicMaterial)return
      const source=mesh.material
      if(mesh.name==='Embroidered cape')return
      if(!copies.has(source)){
        const material=source.clone()
        material.onBeforeCompile=shader=>{
          shader.uniforms.auraBand=band
          shader.vertexShader='varying float bodyY;\n'+shader.vertexShader.replace(
            '#include <project_vertex>',`
            #include <project_vertex>
            bodyY = (modelMatrix * vec4(transformed, 1.)).y;`)
          shader.fragmentShader='varying float bodyY; uniform vec3 auraBand;\n'+shader.fragmentShader.replace(
            '#include <opaque_fragment>',`
            if (auraBand.y > 0.) {
              float hue = (bodyY - auraBand.x) * auraBand.y + auraBand.z;
              vec3 rgb = clamp(abs(fract(hue + vec3(0., .66667, .33333)) * 6. - 3.) - 1., 0., 1.);
              float light = dot(outgoingLight, vec3(.299, .587, .114));
              float rim = pow(max(0., 1. - abs(dot(normal, normalize(vViewPosition)))), 3.);
              outgoingLight = (rgb * rgb + .014) * (.50 + 1.65 * light) + rim * .32;
            }
            #include <opaque_fragment>`)
        }
        copies.set(source,material)
      }
      mesh.material=copies.get(source)
    })
  }
  function update(active,dt,feet){
    if(active)phase=(phase+dt*.095)%1
    band.value.set(feet,active?1/1.8:0,phase)
  }
  return {dress,update}
}
