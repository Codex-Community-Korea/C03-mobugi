import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Paint marking, pavement and slush colours into a single map in world metres.
export function street(scene) {
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=2048
 const c=canvas.getContext('2d')
 c.scale(48,48);c.translate(2048/96,2048/96)
 function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 rect('#182134',-22,-22,44,44)
 for(let i=-22;i<22;i++)for(let j=-42;j<42;j++){
   let k=47+Math.random()*14
   rect('rgb('+k+','+(k+8)+','+(k+23)+')',i+(j%2)*.5,j*.5,.989,.488)
 }
 for(let i=0;i<4;i++){
   c.rotate(Math.PI/2)
   rect('#151a26',-16,10.3,32,5.7)
   for(let z of [10.44,15.83])rect('#ce9242',-10,z,20,.065)
   for(let j=-10;j<10;j+=3)rect('#88919a',j,13.06,1.42,.075)
   for(let j=0;j<9;j++)rect('#a2acb6',-1.5,10.66+j*.56,3,.31)
   for(let z of [9.95,16.06,18.92])for(let j=0;j<430;j++){
    c.beginPath();c.fillStyle='rgba(171,191,219,.32)'
    c.ellipse(Math.random()*40-20,z+Math.random()*.48-.24,.15+Math.random()*.7,Math.random()*.38,0,0,Math.PI*2);c.fill()
   }
   for(let x of [-5,5])for(let z of [5,14]){
    let grad=c.createRadialGradient(x,z,0,x,z,4)
    grad.addColorStop(0,'#ffab4c66');grad.addColorStop(1,'#ff944000');rect(grad,x-4,z-4,8,8)
   }
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const noise=new T.DataTexture(Uint8Array.from({length:256*256},()=>Math.random()*256),256,256,T.RedFormat)
 noise.magFilter=noise.minFilter=T.LinearFilter
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true
 const small=matchMedia('(pointer:coarse)').matches
 const base=Reflector.ReflectorShader
 const shader={...base,
 vertexShader:'varying vec2 ground;\n'+base.vertexShader.replace('vUv =','ground = uv; vUv ='),
 fragmentShader:`
 varying vec2 ground;
 uniform sampler2D tDiffuse,road,grit;
 varying vec4 vUv;
 void main(){
   vec2 p=ground*42.666;
   float grain=texture2D(grit,p*.28).r;
   float bumps=texture2D(grit,p*.053).r;
   float pools=texture2D(grit,p*.005).r;
   float wet=smoothstep(.15,.85,pools*.65+bumps*.35);
   vec2 uv=vUv.xy/vUv.w+vec2((grain-.5)*.009,(bumps+grain-1.)*.054)*(1.3-wet*.8);
   vec3 reflection=texture2D(tDiffuse,uv).rgb*.5;
   reflection+=texture2D(tDiffuse,uv+vec2(.001,.011)).rgb*.25;
   reflection+=texture2D(tDiffuse,uv-vec2(.001,.011)).rgb*.25;
   vec3 albedo=texture2D(road,ground+(grain-.5)*.00044).rgb;
   float puddle=(.12+.46*wet)*(1.-smoothstep(.1,.52,albedo.b));
   gl_FragColor=vec4(albedo*(.39+grain*.65+bumps*.27)+reflection*puddle,1.);
   #include <colorspace_fragment>
 }`}
 const ground=new Reflector(new T.PlaneGeometry(2048/48,2048/48),{
   textureWidth:small?256:560,textureHeight:small?320:360,multisample:0,shader})
 ground.material.uniforms.road={value:map};ground.material.uniforms.grit={value:noise}
 ground.rotation.x=-Math.PI/2
 scene.add(ground)
}
