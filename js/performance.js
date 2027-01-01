// Display policy is client-only. Never let graphics choices change host combat or rewards.
const tuning=(()=>{
 const levels=['potato','0','1','2','ultra'],labels=['Potato','Low','Medium','High','Ultra'];
 const settings={mode:'auto',limit:0,ambient:45};
 try{Object.assign(settings,JSON.parse(localStorage.getItem('ridge.graphics6')||'{}'))}catch{}
 if(!levels.includes(settings.mode)&&settings.mode!=='auto')settings.mode='auto';
 const store=()=>{try{localStorage.setItem('ridge.graphics6',JSON.stringify(settings))}catch{}};
 let tier=2,scale=1,bad=0,good=0,due=0,last=0,span=0,count=0,started=false;
 const stats=document.createElement('pre');
 stats.id='perfStats';stats.style.cssText='position:fixed;pointer-events:none;z-index:50;left:10px;top:24%;font:12px/1.6 monospace;background:#071915eb;color:#faedcf;padding:12px;border-left:3px solid #ffb652;border-radius:4px;max-width:90vw';
 document.body.append(stats);stats.hidden=true;
 function toggle(){stats.hidden=!stats.hidden}
 window.addEventListener('keydown',e=>{if(e.code==='F3'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)toggle()}},true);
 render.info.autoReset=false;
 function setScale(f){
  scale=f;pixelCeiling=tier===4?(touch?1.25:1.75):touch?1:1.35;
  resolutionScale=f;resize()
 }
 function apply(n){
  tier=n;compactScene=n===0;parkRange=n===0?185:n===1?min(255,touch?235:255):touch?250:390;
  setQuality(clamp(n-1,0,2));lastX=1e5;
  for(const id of ['quality','density'])if($(id))$(id).value=settings.mode;
  const px=[512,1024,touch?1280:2048,touch?1536:3072,min(4096,render.capabilities.maxTextureSize)][n];
  if(sun.shadow.mapSize.x!==px){
   sun.shadow.mapSize.setScalar(px);
   sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.needsUpdate=true
  }
  if(sun.castShadow!==(n>0)){
   sun.castShadow=n>0;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})
  }
  setScale([.68,.82,1,1,1][n]);bad=good=0
 }
 function choose(mode){
  settings.mode=mode;store();apply(mode==='auto'?((navigator.deviceMemory||8)<=4||touch?2:3):levels.indexOf(mode))
 }
 $('quality').onchange=e=>choose(e.target.value);choose(settings.mode);
 air.volume(settings.ambient/100);
 function menu(){
  $('density').value=settings.mode;$('density').onchange=e=>choose(e.target.value);
  $('limit').value=settings.limit;$('limit').onchange=e=>{settings.limit=+e.target.value;due=0;store()};
  $('ambient').value=settings.ambient;$('ambient').oninput=e=>{settings.ambient=+e.target.value;air.volume(settings.ambient/100);store()};
  $('perfToggle').onclick=toggle
 }
 function adapt(fps){
  if(settings.mode!=='auto'||!playing||panel||document.hidden)return;
  const cap=settings.limit||60,goal=min(cap,tier<=1?30:60);
  bad=fps<goal*.76?bad+1:0;good=fps>=goal*.95?good+1:0;
  if(bad>=2){
   bad=good=0;
   if(scale>.75)setScale(max(.72,scale-.14));
   else if(tier>0)apply(tier-1);
   else if(scale>.57)setScale(.56)
  }else if(good>=7){
   good=0;
   if(scale<1)setScale(min(1,scale+.07));
   else if(tier<3&&(fps>47||tier===2&&fps>=57))apply(tier+1)
  }
 }
 function begin(ms){
  if(document.hidden){last=due=0;return false}
  const cap=playing?settings.limit||((settings.mode==='potato')?30:0):30;
  if(cap){
   if(ms<due-1)return false;
   const budget=1000/cap;due=due&&ms-due<budget?due+budget:ms+budget
  }else due=0;
  if(started!==playing){last=span=count=0;started=playing}
  if(last&&ms-last<1000){span+=ms-last;count++}
  last=ms;render.info.reset();return true
 }
 function end(){
  if(span<1300||!count)return;
  const fps=count*1000/span,info=render.info,mem=performance.memory;
  if(!stats.hidden)stats.textContent=[
   'RIDGELINE   /   '+(settings.mode==='auto'?'AUTO · ':'')+labels[tier].toUpperCase(),
   Math.round(fps)+' FPS   '+(span/count).toFixed(1)+' ms   '+render.domElement.width+'×'+render.domElement.height,
   'Wildlife '+(playing?animals.length+reserve.wild().length:0)+'   Rendered wildlife '+[...wildlife.live.values()].filter(v=>v.m.visible).length,
   'Draw calls '+info.render.calls+'   Triangles '+info.render.triangles.toLocaleString(),
   'Textures '+info.memory.textures+'   Geometry '+info.memory.geometries,
   mem?'JS heap '+Math.round(mem.usedJSHeapSize/1048576)+' MB':'JS heap unavailable',
   'F3 · Hide'
  ].join('\n');
  adapt(fps);span=count=0
 }
 return {menu,begin,end,choose,adapt,get tier(){return tier},get scale(){return scale}}
})();

const runtime=(()=>{
 const delayed=new WeakMap(),pool=new Map();
 function think(a,ps,dt){
  let sq=Infinity;
  if(a.state==='walk'||a.state==='graze')for(let p of ps)sq=min(sq,(a.x-p.x)**2+(a.z-p.z)**2);
  const slow=sq<Infinity&&sq>10000&&!a.focus&&!a.foe&&!(a.panic>0)&&!a.tracking&&species[a.s].t!==3&&a.hp===species[a.s].hp;
  const sum=(delayed.get(a)||0)+dt;
  if(slow&&sum<(sq>62500?.46:.19)){delayed.set(a,sum);return 0}
  delayed.delete(a);return slow?sum:dt
 }
 function hidden(a,d){
  if(d<76||ads||a.state==='charge'||species[a.s].t===3)return false;
  const eye=cam.position,top=a.y+species[a.s].h*3.2+2;
  for(let j=1;j<8;j++){
   const t=j/8,x=mix(eye.x,a.x,t),z=mix(eye.z,a.z,t),h=mix(eye.y,top,t)+4;
   if(ground(x,z)>h&&ground(x-4,z)>h&&ground(x+4,z)>h&&ground(x,z-4)>h&&ground(x,z+4)>h)return true
  }
  return false
 }
 function take(id,create){
  const o=pool.get(id)?.pop()||create();o.userData.pool=id;o.rotation.set(0,0,0);if(!o.parent)scene.add(o);return o
 }
 function recycle(o){
  scene.remove(o);const id=o.userData.pool;if(id===undefined)return;
  if(!pool.has(id))pool.set(id,[]);const list=pool.get(id);if(list.length<48)list.push(o)
 }
 function vehicle(v){
  if(v.id===v.baseId&&!v.off&&!v.repair&&!v.v&&v.hp===rigs[v.id].hp&&!v.seats.some(Boolean)&&!v.idle&&v.x===rigs[v.id].x&&v.z===rigs[v.id].z)return v.id;
  return v
 }
 function wildlifeState({id,s,x,y,z,state,speed,yaw,age,hp,grade,roll,focus,foe,claim,youngWild,size,live,bolt}){
  return {id,s,x,y,z,state,speed,yaw,age,hp,grade,roll,focus,foe,claim,youngWild,size,live,bolt}
 }
 return {think,hidden,take,recycle,vehicle,wildlifeState}
})();
