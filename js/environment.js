'use strict';
const $=id=>document.getElementById(id),T=THREE,V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c),pi=Math.PI,tau=2*pi,{sin,cos,abs,sqrt,min,max,floor,atan2,hypot}=Math,clamp=(a,l=0,h=1)=>min(h,max(l,a)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),ramp=(a,b,t)=>smooth(clamp((t-a)/(b-a))),touch=navigator.maxTouchPoints>0;
let seed=93937;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const scene=new T.Scene,cam=new T.PerspectiveCamera(64,1,.055,1600),render=new T.WebGLRenderer({antialias:!touch,powerPreference:'high-performance'}),clock=new T.Clock;
document.body.prepend(render.domElement);render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.18;render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;
let resolutionScale=1,pixelCeiling=touch?1:1.35;function resize(){render.setPixelRatio(min(devicePixelRatio,pixelCeiling)*resolutionScale);render.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}onresize=resize;resize();
const fog=scene.fog=new T.FogExp2(0xffdfac,.0029),sun=new T.DirectionalLight(0xffdb9e,2),bounce=new T.HemisphereLight(0xc9e3ff,0x938368,1.6);
scene.add(sun,bounce,sun.target,cam);sun.castShadow=true;sun.shadow.mapSize.setScalar(touch?1536:3072);Object.assign(sun.shadow.camera,{left:-49,right:49,bottom:-49,top:49,near:1,far:260});sun.shadow.normalBias=.035;sun.shadow.bias=-.00024;
let time=0,day=0,wind=0;
const sky=new T.Mesh(new T.SphereGeometry(1200,36,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{s:{value:V()},t:{value:0},light:{value:1},horizon:{value:fog.color}},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 d;uniform vec3 s,horizon;uniform float t,light;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.1,73.7)))*14375.231);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float cloud(vec2 p){return .54*n(p)+.28*n(p*2.13)+.13*n(p*4.3)+.05*n(p*9.);}
void main(){vec3 v=normalize(d);float y=max(0.,v.y),a=max(0.,dot(v,s));vec3 c=mix(horizon,vec3(.052,.235,.41)*(.14+.86*light),smoothstep(0.,.68,pow(y,.7)));
vec3 glow=mix(vec3(.45,.69,1.),vec3(1.,.56,.19),light);
c+=glow*(pow(a,12.)*.48+pow(a,480.)*1.3+smoothstep(.99948,.9996,a)*4.);
if(y>.012){vec2 p=v.xz*2.4/(y+.07)+t*.005;float b=cloud(p);float f=smoothstep(.47,.72,b)*smoothstep(.025,.2,y);c=mix(c,mix(vec3(.38,.39,.42),vec3(1.,.94,.85),clamp(.5+6.*(b-cloud(p+s.xz*.11)),0.,1.))*(light+.12)+pow(a,10.)*glow,f*.89);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));
scene.add(sky);
function atmosphere(){
 let phase=.162+day*.005,alt=sin(phase),l=ramp(-.18,.12,alt),s=V(.43,abs(alt),-cos(phase)).normalize();
 sky.position.copy(cam.position);let u=sky.material.uniforms;u.s.value.copy(s);u.t.value=time;u.light.value=l;
 sun.position.copy(cam.position).addScaledVector(s,110);sun.target.position.copy(cam.position);sun.intensity=.55+2.25*l;sun.color.set(0x9ccaff).lerp(C(0xffcd86),l).lerp(C(0xfff4df),max(0,alt));bounce.intensity=.55+l*1.03;
 fog.color.set(0x344564).lerp(C(0xffdfb0),l).lerp(C(0xc8e3ed),max(0,alt));wind=1.2+sin(day*.04)*1.7;
}
const perm=Array.from({length:512},()=>floor(rand()*256));
function noise(x,z){let a=floor(x),b=floor(z),u=x-a,v=z-b;
 function grad(i,j){let h=perm[(perm[(a+i)&255]+b+j)&255];return ((h&1)?u-i:i-u)+((h&2)?v-j:j-v)}
 return mix(mix(grad(0,0),grad(1,0),smooth(u)),mix(grad(0,1),grad(1,1),smooth(u)),smooth(v))}
const river=z=>310+sin(z*.005)*135+sin(z*.018)*23;
function raw(x,z){
 let r=sqrt(x*x+z*z),mount=ramp(470,1580,-z+abs(x)*.24),marsh=ramp(400,1060,z-x*.2),f=noise(x/295,z/295)*32+noise(x/102,z/102)*10+noise(x/34,z/34)*2;
 let h=11+f*.56+mount*(145+f*3+90*noise(x/510,z/510)-abs(noise(x/83,z/83))*24);
 h=mix(h,.55+f*.2,marsh);h=mix(-4,h,ramp(12,95,abs(x-river(z))));
 return mix(10,h,ramp(29,110,r))}
const N=500,land=new T.PlaneGeometry(4000,4000,N,N).rotateX(-pi/2),pos=land.attributes.position,heights=new Float32Array(pos.count),colors=[];
function biome(x,z,h){return h<2?'Marsh':h>63?'Alpine':x<-260||z>315?'Grassland':'Pine forest'}
for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),h=raw(x,z);pos.setY(i,h);heights[i]=h;
 let a=ramp(-200,-370,x)+ramp(220,410,z),c=C(0x798645).lerp(C(0xd8aa54),clamp(a)).lerp(C(0x657143),ramp(5,1,h)).lerp(C(0xbba17e),ramp(1.8,0,h)).lerp(C(0x988d81),ramp(48,90,h)).lerp(C(0xf2f6ff),ramp(122,170,h));
 c.lerp(C(0xa58158),ramp(20,10,hypot(x,z))).multiplyScalar(.88+.28*noise(x/25,z/25)+.15*rand()+clamp((h-raw(x+6,z+5))*.055,-.28,.08));colors.push(c.r,c.g,c.b)}
function ground(x,z){let u=clamp((x+2000)/8,0,N-.001),v=clamp((z+2000)/8,0,N-.001),i=floor(u)+floor(v)*(N+1),h=heights;u%=1;v%=1;return u+v<=1?h[i]*(1-u-v)+u*h[i+1]+v*h[i+N+1]:h[i+N+2]*(u+v-1)+(1-u)*h[i+N+1]+(1-v)*h[i+1]}
land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();
// Tileable noise in layers. Bake each biome once and reuse it across instances.
const surfaceCache=new Map();
const surfaces=new Map();
let textureWorker;
function stopTextures(){
 textureWorker?.terminate();textureWorker=null;
 for(const {kind,size,finish} of surfaces.values())finish(surfacePixels(kind,size));
 surfaces.clear()
}
try{
 if(location.protocol!=='file:'){
  textureWorker=new Worker('./js/surface-worker.js');
  textureWorker.onerror=stopTextures;
  textureWorker.onmessage=({data:[key,pixels]})=>{
   surfaces.get(key)?.finish(pixels);surfaces.delete(key);
   if(!surfaces.size)stopTextures()
  }
 }
}catch{textureWorker=null}
function bake(kind,scale,size=1024){
 if(['bark','rock','soil','grass','water','fur','skin'].includes(kind))size=1024;
 let key=kind+size+'-'+scale;if(surfaceCache.has(key))return surfaceCache.get(key);
 const maps=[[213,213,213,255],[0,170],[128,128,248,255]].map((v,i)=>{
  const t=new T.DataTexture(new Uint8Array(v),1,1,i===1?T.RGFormat:T.RGBAFormat);
  t.flipY=true;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(scale);t.anisotropy=touch?2:4;t.needsUpdate=true;return t
 });
 const data={map:maps[0],roughnessMap:maps[1],normalMap:maps[2]};surfaceCache.set(key,data);
 function finish(pixels){
  maps.forEach((t,i)=>{t.dispose();t.image={data:new Uint8Array(pixels[i]),width:size,height:size};t.needsUpdate=true})
 }
 if(textureWorker&&size>=512){surfaces.set(key,{finish,kind,size});textureWorker.postMessage([key,kind,size])}
 else finish(surfacePixels(kind,size));
 return data
}
const std=(color,opts={})=>new T.MeshStandardMaterial({flatShading:false,color,...opts}),wood=std(0x69432c,bake('bark',2)),leaves=std(0xffffff,bake('leaf',2,256)),stone=std(0x938f83,bake('rock',1)),metal=std(0x41484a,{...bake('steel',1,256),metalness:.62,roughness:.47});
function mesh(g,m,parent=scene,x=0,y=0,z=0){let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,9),cyl=new T.CylinderGeometry(1,1,1,10),cone=new T.ConeGeometry(1,1,9),rock=new T.IcosahedronGeometry(1,1);
for(let g of [sphere,cyl,cone,rock]){
 let p=g.attributes.position;if(g===rock)for(let i=0;i<p.count;i++){
 let a=V().fromBufferAttribute(p,i);a.multiplyScalar(1+.16*noise(a.x*2.4+a.y,a.z*2.4));p.setXYZ(i,a.x,a.y,a.z)}
 g.computeVertexNormals();let n=g.attributes.normal;
 if(g===rock||g===sphere)for(let i=0;i<p.count;i++){let a=V().fromBufferAttribute(p,i).normalize();n.setXYZ(i,a.x,a.y,a.z)}
}
function piece(p,g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){let a=mesh(g,typeof m==='number'?std(m):m,p,x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);return a}
const dirt=std(0xffffff,{...bake('soil',625),vertexColors:true});// Submit only terrain tiles intersecting the view. Reuse the original vertex data and normals.
const terrainTiles=[];
for(let z=0;z<N;z+=50)for(let x=0;x<N;x+=50){
 const geo=new T.BufferGeometry(),ix=new Uint32Array(50*50*6);
 for(const [k,v] of Object.entries(land.attributes))geo.setAttribute(k,v);
 let lo=Infinity,hi=-Infinity;
 for(let j=0;j<=50;j++){
  const start=((z+j)*N+x)*6;
  if(j<50)ix.set(land.index.array.subarray(start,start+300),j*300);
  for(let i=0;i<=50;i++){let y=heights[(z+j)*(N+1)+x+i];lo=min(lo,y);hi=max(hi,y)}
 }
 geo.setIndex(new T.BufferAttribute(ix,1));
 geo.boundingBox=new T.Box3(V(x*8-2000,lo,z*8-2000),V(x*8-1600,hi,z*8-1600));
 geo.boundingSphere=geo.boundingBox.getBoundingSphere(new T.Sphere());
 const tile=mesh(geo,dirt);tile.castShadow=false;tile.matrixAutoUpdate=false;terrainTiles.push(tile)
}
// Mix rock faces, snow cover, river sand and grazing land by altitude.
let terrainMaps=['snow','sand','rock','grass'].map((k,j)=>bake(k,1,k==="snow"||k==="sand"?256:1024));
dirt.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 terrainP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n terrainP=position;');
 let decl='varying vec3 terrainP;\n',body='vec4 blendW=vec4(smoothstep(115.,159.,terrainP.y),1.-smoothstep(0.,2.,terrainP.y),smoothstep(49.,100.,terrainP.y),smoothstep(7.,18.,length(terrainP.xz)) * smoothstep(1.1,2.45,abs(terrainP.x+.3*sin(terrainP.z*.45))+max(0.,abs(terrainP.z)-34.))); blendW.z*=1.-blendW.x;blendW.w*=1.-blendW.y-blendW.x-blendW.z; vec3 texTint=vec3(0.);';
 terrainMaps.forEach((m,i)=>{decl+='uniform sampler2D zone'+i+';\n';s.uniforms['zone'+i]={value:m.map};body+='texTint+=blendW['+i+']*texture2D(zone'+i+',terrainP.xz*'+[.17,.4,.09,.61][i]+').rgb;'});
 for(let i of [2,3])for(let k of ['normalMap','roughnessMap']){
 let key=k+i;decl+='uniform sampler2D '+key+';\n';s.uniforms[key]={value:terrainMaps[i][k]}}
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;',`
 mapN=mix(mapN,texture2D(normalMap3,terrainP.xz*.61).xyz*2.-1.,blendW.w);
 mapN=mix(mapN,texture2D(normalMap2,terrainP.xz*.09).xyz*2.-1.,blendW.z);
 mapN.xy*=normalScale;`)).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,texture2D(roughnessMap3,terrainP.xz*.61).g,blendW.w);
 roughnessFactor=mix(roughnessFactor,texture2D(roughnessMap2,terrainP.xz*.09).g,blendW.z);`);
 s.fragmentShader=decl+s.fragmentShader.replace('#include <map_fragment>',body+`
 vec3 sandSoil=texture2D(map,vMapUv).rgb;
 float outer=dot(blendW,vec4(1.));
 vec3 details=texTint+(1.-outer)*sandSoil;
 vec3 under=diffuseColor.rgb;
 vec3 withGrain=under*clamp(details*details*4.1,vec3(.17),vec3(2.75));
 diffuseColor.rgb=mix(withGrain,under*details,clamp(blendW.x+blendW.y,0.,1.));
 `)};
const water=mesh(new T.PlaneGeometry(4010,4010).rotateX(-pi/2),std(0x4a9396,{...bake('water',255),roughness:.25,transparent:true,opacity:.83}));water.castShadow=false;
const breeze={value:0};function sway(m,k){m.onBeforeCompile=s=>{s.uniforms.tick=breeze;s.vertexShader='uniform float tick;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
transformed.x+=${k}*max(position.y,0.)*sin(tick*1.8+instanceMatrix[3].x+instanceMatrix[3].z);`)};m.customProgramCacheKey=()=>''+k}
sway(leaves,.025);
const dummy=new T.Object3D;function instances(g,m,n,shadow=true){let o=new T.InstancedMesh(g,m,n);scene.add(o);o.count=0;o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;return o}
function put(o,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){if(o.count>=o.instanceMatrix.count)return;dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();if(color)o.setColorAt(o.count,color);o.setMatrixAt(o.count++,dummy.matrix)}
function flush(o){
 if(!o.count)return;
 for(const a of [o.instanceMatrix,o.instanceColor])if(a){
  if(o.count<a.count&&a.addUpdateRange){a.clearUpdateRanges();a.addUpdateRange(0,o.count*a.itemSize)}
  a.needsUpdate=true
 }
}
// Uneven boughs with darker needles below the crown
// Radial sprays of needled branches, with cutout shadows
function needleSpray(){
 let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d'),rs=382;
 function rng(){rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296}
 function twig(x,y,X,Y,w,l){
  g.strokeStyle='rgb('+l+','+l+','+l+')';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 g.lineCap='round';
 for(let j=0;j<6;j++){
 let x=256,y=506,a=(j-2.5)*.245,h=495-abs(j-2.5)*67;
 let dx=sin(a)*h*.78,dy=-cos(a)*h;twig(x,y,x+dx,y+dy,10,125);
 for(let k=0;k<23;k++)for(let side of [-1,1]){
 let t=k/23,u=x+t*dx,v=y+t*dy,ang=a+side*(.56+.48*rng()),len=18+(1-t)*72*rng()+27,bx=len*sin(ang),by=-len*cos(ang);
 twig(u,v,u+bx,v+by,4,170);
 for(let m=0;m<32;m++){
 let d=rng(),w=u+d*bx,z=v+d*by,b=ang+(rng()-.5)*1.87,r=10+rng()*26;
 twig(w,z,w+sin(b)*r,z-cos(b)*r,2+rng()*4,130+floor(rng()*124))}}}
 let tex=new T.CanvasTexture(c);tex.anisotropy=2;return tex}
function crown(){
 let a=[],shades=[],uv=[],indices=[];
 for(let j=0;j<15;j++){
 let angle=j*2.4,r=.84+.15*sin(j*15),y=.22+.21*sin(j*2.27),drop=.34+.14*cos(j*3.33),w=.48+.11*cos(j);
 for(let k=0;k<=2;k++){
 let t=k*.5,edge=w*(.4+.6*t),h=y-drop*t-.065*sin(pi*t),s=.56+t*.43;
 for(let side of [-1,1]){
 a.push(cos(angle)*r*t-side*sin(angle)*edge,h,sin(angle)*r*t+side*cos(angle)*edge);uv.push(side===1?1:0,t);shades.push(s,s,s)}
 let n=j*6+k*2;if(k>0)indices.push(n-2,n-1,n,n,n-1,n+1)}}
 let g=new T.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(shades,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
const needles=std(0xffffff,{map:needleSpray(),alphaTest:.31,side:T.DoubleSide,vertexColors:true});sway(needles,.046);
const trunk=instances(cyl,wood,4200),pine=instances(crown(),needles,14500),bush=instances(rock,leaves,4200),rocks=instances(rock,stone,2500);
function foliageShape(){
 let v=[],colors=[],faces=[];
 function strip(x,z,a,height,width,bend,steps){
 let i=v.length/3;
 for(let k=0;k<=steps;k++){
 let t=k/steps,r=bend*t*t,w=width*(1-t*.96),y=height*t;
 for(let j of [-1,1]){v.push(x+r*cos(a)+j*w*sin(a),y,z+r*sin(a)-j*w*cos(a));let l=.28+.72*t;colors.push(l,l,.78*l)}
 if(k){let p=i+2*k;faces.push(p-2,p-1,p,p,p-1,p+1)}}}
 for(let j=0;j<40;j++)rand(); // Preserve the original seeded tree layout.
 for(let j=0;j<7;j++){
  let a=j*2.4,h=.44+rand()*.4;
  strip(0,0,a,h,.017,.54,5);
  for(let k=1;k<8;k++)for(let side of [-1,1]){
   let t=k/9,r=.54*t*t,b=a+side*1.17,l=.2*sin(t*pi),i=v.length/3;
   for(let [u,d] of [[0,0],[.49,-.031],[1,0],[.49,.031]]){
    v.push(r*cos(a)+l*u*cos(b)+d*sin(b),t*h+u*.083,r*sin(a)+l*u*sin(b)-d*cos(b));colors.push(.41+t*.5,.52+t*.46,.31+t*.47)}
   faces.push(i,i+1,i+2,i,i+2,i+3)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(faces);g.computeVertexNormals();
 let normals=g.attributes.normal;for(let j=0;j<normals.count;j++){let a=V().fromBufferAttribute(normals,j);a.y=abs(a.y)+.55;a.normalize();normals.setXYZ(j,a.x,a.y,a.z)}return g}
// World-space grass. All sectors, transforms and blade patterns are immutable after startup.
const props=[],meadow=[],grassRoot=new T.Group(),grassGrid=64,sectorWidth=4000/grassGrid;
grassRoot.name='Permanent meadow sectors';scene.add(grassRoot);
const elevation=new T.DataTexture(heights,N+1,N+1,T.RedFormat,T.FloatType);
elevation.needsUpdate=true;
let quality=touch?1:2,compactScene=false,parkRange=touch?250:390;
const qualityOptions='<option value="auto">Auto</option><option value="potato">Potato</option><option value="0">Low</option><option value="1">Medium</option><option value="2">High</option><option value="ultra">Ultra</option>';
function meadowMaterial(isFern){
 let mat=std(0xffffff,{vertexColors:true,side:T.DoubleSide,transparent:true,forceSinglePass:true});
 mat.customProgramCacheKey=()=>isFern?'rootedFern':'rootedGrass';
 mat.onBeforeCompile=s=>{
 s.uniforms.grassClock=breeze;s.uniforms.terrainH={value:elevation};
 s.vertexShader=`uniform float grassClock;
 uniform highp sampler2D terrainH;
 varying float fieldFade;
 ${isFern?'':'attribute vec2 anchorXZ; attribute float detail;'}
 // Match the two triangles of every heightmap cell, including on slopes.
 float floorAt(vec2 xz){
  vec2 uv=clamp((xz+2000.)*.125,vec2(0.),vec2(499.999));
  ivec2 i=ivec2(uv);vec2 f=fract(uv);
  float x=texelFetch(terrainH,i+ivec2(1,0),0).r;
  float z=texelFetch(terrainH,i+ivec2(0,1),0).r;
  if(f.x+f.y<=1.)return (1.-f.x-f.y)*texelFetch(terrainH,i,0).r+dot(f,vec2(x,z));
  return (f.x+f.y-1.)*texelFetch(terrainH,i+ivec2(1),0).r+dot(1.-f,vec2(z,x));
 }
 `+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 vec3 origin=instanceMatrix[3].xyz;
 vec2 base=origin.xz;
 ${isFern?'':`base+=(mat3(instanceMatrix)*vec3(anchorXZ.x,0.,anchorXZ.y)).xz;
 float terrainY=floorAt(base);
 transformed.y+=(terrainY-origin.y-.022)/instanceMatrix[1].y;`}
 float distanceXZ=length(cameraPosition.xz-base);
 fieldFade=1.-smoothstep(305.,420.,distanceXZ);
 ${isFern?'fieldFade*=1.-smoothstep(82.,126.,distanceXZ);':`
 fieldFade*=mix(1.,1.-smoothstep(64.,106.,distanceXZ),detail);
 fieldFade*=smoothstep(.03,.42,terrainY)*(1.-smoothstep(125.,138.,terrainY));
 fieldFade*=smoothstep(4.6,5.5,length(base));
 if(abs(base.x)<1.55&&abs(base.y)<24.)fieldFade=0.;`}
 float gust=sin(grassClock*1.65+dot(base,vec2(.23,.31)))+.4*sin(grassClock*3.25+base.x*.95);
 vec2 drift=vec2(.155,.054)*gust*position.y*position.y;
 transformed.xz+=vec2(dot(drift,instanceMatrix[0].xz),dot(drift,instanceMatrix[2].xz));
 `);
 s.fragmentShader='varying float fieldFade;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
 diffuseColor.a*=fieldFade;
 if(diffuseColor.a<.003) discard;
 #include <alphatest_fragment>`)};
 return mat}
const grassSurface=meadowMaterial(false),fernSurface=meadowMaterial(true);
let meadowSeed=170143;
function meadowRand(){meadowSeed=(Math.imul(meadowSeed,1664525)+1013904223)>>>0;return meadowSeed/4294967296}
// A shared tile has a sparse long-distance layer and extra fine blades near the camera.
// The first blades in each layer are shared by all quality levels.
function bladeTile(){
 let xyz=[],roots=[],layers=[],norm=[],tints=[],idx=[];
 for(let j=0;j<216;j++){
  let fine=j>=48,a=meadowRand()*tau,h=.42+.58*meadowRand(),w=fine?.021:.043,bend=.08+.25*meadowRand();
  let x=meadowRand()*4.9-2.45,z=meadowRand()*4.9-2.45,i=xyz.length/3;
  let light=.72+meadowRand()*.45;
  for(let k=0;k<3;k++){
   let side=k===0?-w:k===1?w:0,t=k===2?1:0,l=light*(.34+.66*t);
   xyz.push(x+side*cos(a)+t*bend*sin(a),t*h,z-side*sin(a)+t*bend*cos(a));
   roots.push(x,z);layers.push(fine?1:0);norm.push(.36*sin(a),.933,.36*cos(a));tints.push(l,l,l*.83)}
  idx.push(i,i+1,i+2)}
 let tile=new T.BufferGeometry();
 for(let [name,values,n] of [['position',xyz,3],['normal',norm,3],['color',tints,3],['anchorXZ',roots,2],['detail',layers,1]])tile.setAttribute(name,new T.Float32BufferAttribute(values,n));
 return [false,true].map(near=>[16,32,48].map((far,i)=>{
  let g=new T.BufferGeometry();for(let [key,attr] of Object.entries(tile.attributes))g.setAttribute(key,attr);
  g.setIndex(idx.slice(0,far*3).concat(near?idx.slice(144,144+[48,108,168][i]*3):[]));g.computeBoundingSphere();return g
 }))}
const tileShapes=bladeTile(),fernShape=foliageShape();
function bakeMeadow(){
 let step=sectorWidth/12,field=C(0x839f42),gold=C(0xd4af57),green=C(0x527d32),tone=C(0xffffff);
 function batch(geo,mat,n,group,name){
  let o=new T.InstancedMesh(geo,mat,n);o.count=0;o.frustumCulled=true;o.receiveShadow=true;o.matrixAutoUpdate=false;o.name=name;
  group.add(o);return o}
 // Fixed 16 × 16 regions, each split into 4 × 4 smaller culling cells.
 for(let rz=0;rz<16;rz++)for(let rx=0;rx<16;rx++){
 let group=new T.Group();group.name='Meadow '+rx+' / '+rz;grassRoot.add(group);
 for(let cell=0;cell<16;cell++){
  let x0=(rx*4+cell%4)*sectorWidth-2000,z0=(rz*4+floor(cell/4))*sectorWidth-2000;
  let roots=[],fronds=[],lo=Infinity,hi=-Infinity;
  for(let n=0;n<144;n++){
   let x=x0+(n%12+.3+.4*meadowRand())*step,z=z0+(floor(n/12)+.3+.4*meadowRand())*step,y=ground(x,z);
   if(y<-.6||y>141)continue;
   lo=min(lo,y);hi=max(hi,y);let a=meadowRand()*tau;
   roots.push(x,y,z,a);
   if(y>.3&&y<70&&hypot(x,z)>11&&meadowRand()<.072)fronds.push(x,y,z,a)}
  if(!roots.length)continue;
  let grass=batch(tileShapes[0][quality],grassSurface,roots.length/4,group,'Grass');
  for(let i=0;i<roots.length;i+=4){
   let x=roots[i],y=roots[i+1],z=roots[i+2],h=.34+.44*meadowRand();
   tone.copy(x<-260||z>280||h>.71?gold:field).multiplyScalar(.76+.47*meadowRand());
   put(grass,x,y,z,1,h,1,tone,0,roots[i+3])}
  let fern=null;
  if(fronds.length){fern=batch(fernShape,fernSurface,fronds.length/4,group,'Ferns');
   for(let i=0;i<fronds.length;i+=4){let f=.45+.65*meadowRand();put(fern,fronds[i],fronds[i+1]-.05,fronds[i+2],f,f,f,green,0,fronds[i+3])}}
  let cx=x0+sectorWidth/2,cz=z0+sectorWidth/2;
  // Bound the full footprint including wind and terrain displacement, independent of density.
  let box=new T.Box3(V(x0-5,lo-25,z0-5),V(x0+sectorWidth+5,hi+25,z0+sectorWidth+5));
  for(let o of [grass,fern])if(o){o.boundingBox=box;o.boundingSphere=box.getBoundingSphere(new T.Sphere());flush(o)}
  meadow.push({cx,cz,grass,fern});
 }}}
bakeMeadow();
const regions=new Map();
for(const c of meadow){
 const g=c.grass.parent;
 if(!regions.has(g))regions.set(g,{cx:floor((c.cx+2000)/250)*250-1875,cz:floor((c.cz+2000)/250)*250-1875,cells:[]});
 regions.get(g).cells.push(c)
}
function cullMeadow(x,z){
 for(const [group,region] of regions){
  group.visible=abs(x-region.cx)<552&&abs(z-region.cz)<552;
  if(!group.visible)continue;
  for(let c of region.cells){
  // Conservative nearest point. A hidden cell always lies beyond the zero-alpha boundary.
  let dx=max(0,abs(x-c.cx)-sectorWidth*.5-5),dz=max(0,abs(z-c.cz)-sectorWidth*.5-5),d2=dx*dx+dz*dz;
  c.grass.visible=d2<(compactScene?205*205:421*421);
  c.grass.geometry=tileShapes[d2<107*107?1:0][quality];
  if(c.fern){c.fern.visible=d2<127*127;if(c.fern.visible&&typeof detailFerns==="function")detailFerns(c,d2)}
 }}
}
function setQuality(value){
 if(document.documentElement.dataset.reserve)lastX=1e5;quality=clamp(Number(value)|0,0,2);$('quality').value=quality;
 if($('density'))$('density').value=quality;
 cullMeadow(cam.position.x,cam.position.z)}
$('quality').innerHTML=qualityOptions;$('quality').onchange=e=>setQuality(e.target.value);setQuality(quality);
for(let i=0;i<97000;i++){
 let x=rand()*3998-1999,z=rand()*3998-1999,h=ground(x,z),r=hypot(x,z);
 if(h<.1||r<21||h>149)continue;
 let type=rand(),open=biome(x,z,h)==='Grassland'||noise(x/128,z/128)>.23;
 if(open&&type<.65)continue;
 props.push({x,z,h,type,s:rand(),a:rand()*tau})}
for(let i=0;i<240;i++){let x=rand()*190-95,z=rand()*160-90;if(hypot(x,z)>24&&abs(x+z*.32)>10)props.push({x,z,h:ground(x,z),type:rand(),s:rand(),a:rand()*tau})}
// Keep the parking apron and the first stretch of trail clear.
for(let j=props.length-1;j>=0;j--){let a=props[j];if(a.z< -17&&a.z> -56&&abs(a.x)<9)props.splice(j,1)}
for(let side of [-1,1]){
 piece(scene,cyl,wood,side*8,11.63,-17,.18,3.4,.18);
 piece(scene,box,0xe6ac41,side*8,13.23,-17,.48,.21,.48);
 for(let n=0;n<2;n++)piece(scene,box,wood,side*9.75,10.59+n*.57,-17,3.55,.146,.15)}
// Preserve batch insertion order with a compact bitset over nearby scenery.
const propGrid=new Map(),marked=new Uint32Array(Math.ceil(props.length/32));
props.forEach((p,i)=>{
 const key=floor(p.x/100)*64+floor(p.z/100);
 if(!propGrid.has(key))propGrid.set(key,[]);
 propGrid.get(key).push(i)
});
function nearbyScenery(x,z){
 const d=parkRange,out=[];
 for(let i=floor((x-d)/100);i<=floor((x+d)/100);i++)for(let j=floor((z-d)/100);j<=floor((z+d)/100);j++){
  const cell=propGrid.get(i*64+j);if(cell)for(const k of cell)marked[k>>>5]|=1<<(k&31)
 }
 for(let i=0;i<marked.length;i++){
  let bits=marked[i];if(!bits)continue;
  while(bits){out.push(props[i*32+31-Math.clz32(bits&-bits)]);bits&=bits-1}
  marked[i]=0
 }
 return out
}
let lastX=1e5,lastZ=1e5,solid=[];
function populate(X,Z){
 if(hypot(X-lastX,Z-lastZ)<14)return;lastX=X;lastZ=Z;solid=[];seed=77;
 let list=[trunk,pine,bush,rocks,...highland.batches];for(let o of list)o.count=0;
 for(let p of nearbyScenery(X,Z)){let {x,z,h,type,s,a}=p,r=(x-X)**2+(z-Z)**2;if(r>parkRange**2)continue;
 let H=6+s*11;
 if(type<.64){
 put(trunk,x,h+H*.35-.6,z,H*.019,H*.79,H*.019);if(r<5000)solid.push(p);if(replaceTree(p,H,r))continue;
 for(let j=0;j<(r>19000?2:5);j++){let w=H*(.234-.036*j);put(pine,x,h+H*(.28+(r>19000?.36:.16)*j),z,w,H*(.48-.038*j),w,C(h>100?0xa9bcb7:0x407458).multiplyScalar(.68+j*.19+s*.34),sin(a+j)*.083,a+j,cos(a-j)*.093)}
 }else if(type<.72){
 put(trunk,x,h+2.6,z,.4,6.7,.4);for(let j=0;j<4;j++)put(bush,x+cos(a+j*2)*1.7,h+5+j*.72,z+sin(a+j*2)*1.7,3,2.7,3,C(s>.6?0xada039:0x507133),0,a)
 }else if(type<.84)placeBoulder(p,r);
 else if(r<30000){if(type<.97&&replaceBush(p,r))continue;if(type<.97)put(bush,x,h+.36,z,.7+s,.5+s*.5,1,C(0x657b32),0,a);else put(trunk,x,h+.24,z,.25,4,.25,null,pi/2,a,0)}
 }
 list.forEach(flushScenery)}
// Camp canvas shelters, fire ring and trophy post
for(let side of [-1,1]){let p=new T.Group;scene.add(p);p.position.set(side*9,10,-4);p.rotation.y=-side*.65;
for(let j of [-1,1])piece(p,box,0x82764a,j*1.13,1.46,0,.12,3.8,5,0,0,j*.66);
piece(p,box,wood,0,.08,0,4.6,.16,5);for(let z of [-2.4,2.4])piece(p,cyl,wood,0,1.55,z,.085,3.1,.085)}
const campRing=[];for(let j=0;j<12;j++)campRing.push(piece(scene,rock,stone,-3+cos(j*.524),10.12,1+sin(j*.524),.36,.27,.35));
const fireLight=new T.PointLight(0xff822f,12,9);fireLight.position.set(-3,11,1);scene.add(fireLight);
const flames=[],embers=instances(sphere,new T.MeshBasicMaterial({color:0xffb243,toneMapped:false}),56,false);
for(let j=0;j<7;j++)piece(scene,cyl,wood,-3+.31*cos(j),10.23,1+.31*sin(j),.104,1.2,.104,1.35,j,0);
const fireMap=document.createElement('canvas');fireMap.width=128;fireMap.height=256;
let brush=fireMap.getContext('2d'),data=brush.createImageData(128,256);
for(let i=0;i<32768;i++){
 let y=1-floor(i/128)/256,x=abs((i%128-64)/64+.135*sin(y*9)*y),heat=clamp(1-x/(1-y+.015)),power=heat*(1-y);
 data.data.set([255,64+195*power,15+180*power**3,255*heat**1.6*(1-y*y)*ramp(0,.1,y)],4*i)}
brush.putImageData(data,0,0);
const flameTexture=new T.CanvasTexture(fireMap);
for(let j=0;j<17;j++){let o=new T.Sprite(new T.SpriteMaterial({map:flameTexture,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));scene.add(o);flames.push(o)}
const fireAura=new T.Sprite(new T.SpriteMaterial({map:flameTexture,depthWrite:false,color:0xff7919,opacity:.19,blending:T.AdditiveBlending}));fireAura.position.set(-3,11.1,1);fireAura.scale.set(4,3,1);scene.add(fireAura);
function burn(){
 flames.forEach((o,j)=>{let t=time*6+j*4.5,h=.76+.33*sin(t)+.16*cos(t*2.7)+.34*(j%3);
 o.position.set(-3+.39*cos(j*2.4)+sin(t)*.055,10.22+h*.46,1+.38*sin(j*2.4));o.scale.set(.54+.14*sin(t*1.7),h,1);o.material.rotation=.17*sin(t*1.5)});
 embers.count=0;for(let i=0;i<56;i++){
 let t=(time*(.35+.14*sin(i))+i*.618)%1,r=.018*(1-t);put(embers,-3+.39*cos(i)+.54*t+.12*sin(i+time*4),10.47+t*(1.6+sin(i)*.87),1+.36*sin(i)+.1*cos(i+time*5),r,r*2,r)}
 flush(embers);fireLight.intensity=14+sin(time*16)*2+2*cos(time*6)}
// Soft light shafts beneath nearby crowns, integrating density across a tapered beam
const beamMat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,uniforms:{amount:{value:.1}},vertexShader:`
varying vec2 beamUV;
void main(){beamUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:`
varying vec2 beamUV;uniform float amount;
void main(){float x=abs(beamUV.x*2.-1.);float y=beamUV.y;
float r=x/(1.-.65*y);float density=pow(max(0.,1.-r*r),2.)*sin(3.14159*y);
gl_FragColor=vec4(1.,.84,.51,amount*density);}
`});
const beams=Array.from({length:touch?5:12},()=>{let o=mesh(new T.PlaneGeometry(1,1),beamMat);o.castShadow=o.receiveShadow=false;return o});
function lightShafts(){
 let s=sky.material.uniforms.s.value,i=0;
 beamMat.uniforms.amount=.117*sky.material.uniforms.light.value*(1.-s.y*.7);
 for(let a of solid){
 if(i>=beams.length)break;
 let p=V(a.x+1.1,a.h+5+5*a.s,a.z),g=p.clone().addScaledVector(s,-min(47,(5+5*a.s)/max(.12,s.y))),m=g.clone().lerp(p,.5);
 if(m.distanceTo(cam.position)>35)continue;
 let o=beams[i++],x=V().crossVectors(s,cam.position.clone().sub(m)).normalize(),z=V().crossVectors(x,s);
 o.visible=true;o.position.copy(m);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,s,z));o.scale.set(2+a.s*3,p.distanceTo(g),1)}
 for(;i<beams.length;i++)beams[i].visible=false}

// Sharing geometry across small batches lets each camera and shadow pass
// reject whole patches of trees and rocks without touching their detail.
const sceneryBatches=new WeakMap();
function flushScenery(source){
 const pool=sceneryBatches.get(source)||[];
 for(const p of pool)p.visible=false;
 const faces=(source.geometry.index?.count||source.geometry.attributes.position.count)/3;
 if(source.count*faces<18000){source.visible=true;flush(source);return}
 source.visible=false;
 const groups=new Map(),data=source.instanceMatrix.array,tint=source.instanceColor?.array;
 const span=faces>1000?55:135;
 for(let i=0;i<source.count;i++){
  let k=floor(data[i*16+12]/span)*128+floor(data[i*16+14]/span);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(i)
 }
 let n=0;
 for(const items of groups.values()){
  let batch=pool[n];
  if(!batch||batch.instanceMatrix.count<items.length||!!tint!==!!batch.instanceColor){
   if(batch){scene.remove(batch);batch.dispose()}
   const capacity=2**Math.ceil(Math.log2(max(4,items.length)));
   batch=pool[n]=new T.InstancedMesh(source.geometry,source.material,capacity);
   if(tint)batch.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3);
   batch.matrixAutoUpdate=false;scene.add(batch)
  }
  n++;batch.material=source.material;batch.geometry=source.geometry;
  batch.castShadow=source.castShadow;batch.receiveShadow=source.receiveShadow;
  batch.visible=true;batch.count=items.length;
  for(let j=0;j<items.length;j++){
   let k=items[j];
   for(let u=0;u<16;u++)batch.instanceMatrix.array[j*16+u]=data[k*16+u];
   if(tint)for(let u=0;u<3;u++)batch.instanceColor.array[j*3+u]=tint[k*3+u]
  }
  batch.computeBoundingSphere();batch.boundingSphere.radius+=3;flush(batch)
 }
 sceneryBatches.set(source,pool)
}
