// Detail meshes share the original world positions. No additional network state is needed.
const highland={batches:[],rock:[],stumps:null,tree:null,ferns:[],loaded:[],failed:[],water:null};
const assetPath='./assets/',textures=new T.TextureLoader(),modelLoader=new T.GLTFLoader();
async function asset(label,load){
 try{await load();highland.loaded.push(label)}
 catch(error){highland.failed.push(label);console.warn('Using built-in fallback for '+label,error)}
}
async function surfaceSet(name,repeat){
 const result={};
 await Promise.all(['color','normal','roughness'].map(async (kind,i)=>{
 let t=await textures.loadAsync(assetPath+'materials/'+name+'-'+kind+'.jpg');
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=touch?2:4;t.repeat.setScalar(repeat);
 result[['map','normalMap','roughnessMap'][i]]=t}));
 return result
}
async function scan(name){
 let gltf=await modelLoader.loadAsync(assetPath+'models/'+name+'.glb'),meshes=[];
 gltf.scene.updateMatrixWorld();
 gltf.scene.traverse(o=>{if(!o.isMesh)return;
 let g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.computeBoundingBox();
 let size=g.boundingBox.getSize(V()),center=g.boundingBox.getCenter(V());
 g.translate(-center.x,-g.boundingBox.min.y,-center.z);
 let m=o.material;m.side=name==='fern_02'?T.DoubleSide:T.FrontSide;
 if(m.map)m.map.anisotropy=touch?2:4;
 meshes.push({g,m,size})});
 if(!meshes.length)throw Error('Empty model');
 return meshes
}
function regionBatch(g,m,count){
 let inst=instances(g,m,count);highland.batches.push(inst);return inst
}
function coniferGeometry(){
 const xyz=[],uv=[],rgb=[],indices=[],normals=[];
 function spray(a,y,r,width,fall,tilt,roll){
  let i=xyz.length/3;
  for(let j=0;j<3;j++)for(let side of [-1,1]){
   let t=j*.5,d=.014+t*r,w=side*width*(.77+t*.23),lift=.025*sin(t*pi);
   xyz.push(cos(a)*d-sin(a)*w,y+lift-fall*t+roll*w+tilt*t*t,sin(a)*d+cos(a)*w);
   uv.push(side===1?1:0,t);
   let l=.53+1.04*t+.27*y;rgb.push(l,l*1.04,l*.98);
   normals.push(cos(a)*.52,.855,sin(a)*.52);
   if(side===1&&j){let k=i+j*2;indices.push(k-2,k-1,k,k,k-1,k+1)}}
 }
 for(let n=0;n<18;n++){
  let y=.115+n*.048,r=.216*(1-y)**.74+.011;
  for(let j=0;j<8;j++){
   let a=n*2.39+j*tau/8,sz=r*(.83+.18*cos(j*17+n*11));
   spray(a,y+.017*sin(a*6),sz,.53*sz,.49*sz,.19*sz,.31*sin(n+j));
   if(n<13)spray(a+.27,y-.015,sz*.76,.46*sz,.61*sz,.18*sz,-.37*cos(n*j))}}
 let g=new T.BufferGeometry();g.setIndex(indices);
 for(let [name,arr,n] of [['position',xyz,3],['normal',normals,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
 return g
}
function replaceTree(p,H,d2){
 if(!highland.tree||d2>[3600,11236,22500][quality])return false;
 let {x,z,h,s,a}=p;
 put(highland.tree,x,h-.08,z,H,H,H,C(h>100?0xc5d2cb:0xffffff).multiplyScalar(.78+.51*s),0,a);return true
}
function placeBoulder(p,d2){
 let {x,z,h,s,a}=p;
 if(!highland.rock.length||d2>[2704,8464,13924][quality])return put(rocks,x,h-.21,z,1+s*3,.55+s*2,.7+s*2,null,0,a,s*.6);
 let o=highland.rock[floor(a*33)%highland.rock.length];
 put(o,x,h-.16-s*.3,z,1+s*3,.58+s*2.34,.7+s*2,C(0xffffff).multiplyScalar(.8+s*.42),0,a)
}
function replaceBush(p,d2){
 if(!highland.stumps||p.s>.34||d2>[2500,4900,10000][quality])return false;
 let size=.65+p.s*1.64;
 put(highland.stumps,p.x,p.h-.09,p.z,size,size,size,null,0,p.a);
 return true
}
function detailFerns(cell,d2){
 if(!cell.fern||!highland.ferns.length)return;
 let o=cell.fern,detailed=d2<[144,1024,2704][quality];
 const spec=highland.ferns[(Math.abs(floor(cell.cx)+floor(cell.cz))%highland.ferns.length)];
 o.geometry=detailed?spec.g:fernShape;
 o.material=detailed?spec.m:fernSurface
}
function settleWater(){
 const map=water.material.normalMap;
 let reflective=new T.Water(new T.PlaneGeometry(4010,4010),{textureWidth:touch?256:512,textureHeight:touch?256:512,waterNormals:map,sunDirection:V(0,1,0),sunColor:0xffe1b8,waterColor:0x185058,distortionScale:1.75,fog:true});
 reflective.rotation.x=-pi/2;reflective.receiveShadow=true;reflective.visible=false;
 scene.add(reflective);highland.water=reflective;
 let mirror=reflective.onBeforeRender.bind(reflective),last=-100;
 reflective.onBeforeRender=(renderer,world,camera)=>{
  if(time-last<(quality===2?.047:.115))return;
  last=time;let was=grassRoot.visible;grassRoot.visible=false;
  try{mirror(renderer,world,camera)}finally{grassRoot.visible=was}
 }
}
function riverLight(){
 let o=highland.water;if(!o)return;
 let {x,y,z}=cam.position;
 let use=quality>0&&y>.05&&(abs(x-river(z))<167||ground(x,z)<4||z-x*.2>800);
 o.visible=use;water.visible=!use;
 let u=o.material.uniforms;u.sunDirection.value.copy(sky.material.uniforms.s.value);
 u.sunColor.value.copy(sun.color).multiplyScalar(.36+.52*sky.material.uniforms.light.value);
 u.time.value=time*.53;u.size.value=2.7
}
async function loadHighland(){
 settleWater();
 await Promise.all([
 asset('Trail',async()=>{Object.assign(dirt,await surfaceSet('trail',725));dirt.needsUpdate=true}),
 asset('Ground',async()=>{
  const [floorMaps,hills]=await Promise.all([surfaceSet('floor',1),surfaceSet('alpine',1)]);
  terrainMaps[3]=floorMaps;terrainMaps[2]=hills;dirt.customProgramCacheKey=()=> 'terrain-scans-1';dirt.needsUpdate=true
 }),
 asset('Bark',async()=>{let m=std(0x977155,await surfaceSet('bark',1));for(let t of [m.map,m.normalMap,m.roughnessMap])t.repeat.set(1.6,5);trunk.material=m}),
 asset('Fir',async()=>{
  let t=await textures.loadAsync(assetPath+'materials/fir.webp');t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;
  const mat=std(0xffffff,{map:t,side:T.DoubleSide,alphaTest:.28,vertexColors:true,roughness:.98});
  sway(mat,.006);highland.tree=regionBatch(coniferGeometry(),mat,900)
 }),
 ...['rock_moss_set_01','boulder_01'].map(name=>asset(name,async()=>{
   for(let {g,m,size} of await scan(name)){g.scale(2/size.x,1/size.y,2/size.z);highland.rock.push(regionBatch(g,m,280))}
 })),
 asset('Stumps',async()=>{let {g,m}= (await scan('tree_stump_01'))[0];highland.stumps=regionBatch(g,m,180)}),
 asset('Fire ring',async()=>{let {g,m,size}=(await scan('stone_fire_pit'))[0];let f=2.31/size.x;
  piece(scene,g,m,-3,9.958,1,f,f,f);for(let o of campRing)o.visible=false}),
 asset('Bracken',async()=>{
  let fernSet=await scan('fern_02');
  for(let {g,m,size} of fernSet){
   g.scale(1.31/size.x,.68/size.y,1.31/size.z);
   let material=m.clone();material.alphaTest=.42;material.color.setRGB(3.4,2.15,4.3);
   sway(material,.095);highland.ferns.push({g,m:material})
  }
 })
 ]);
 lastX=lastZ=1e5;document.documentElement.dataset.reserve=highland.failed.length?'fallback':'ready'
}
