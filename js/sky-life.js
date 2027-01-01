// All clients see the same small flocks on the reserve clock.
const skyLife=(()=>{
 const gone=new Map(),cells=new Map(),span=185,range=245;
 const geo=new T.BufferGeometry(),xyz=new Float32Array(320*8*9);
 const points=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',points);
 const model=mesh(geo,new T.MeshBasicMaterial({color:0x302d29,side:T.DoubleSide}));
 model.frustumCulled=model.castShadow=model.receiveShadow=false;model.visible=false;
 const phase=k=>((Math.imul(k,1664525)+1013904223)>>>0)/4294967296;
 function flock(i,j,t){
  const id=(i+20)*64+j+20;
  let list=cells.get(id);
  if(!list){
   list=[];
   for(let n=0;n<5;n++)list.push({bird:true,id:id*8+n,n,seed:phase(id*733+n*631)*tau});
   cells.set(id,list)
  }
  const local=i===0&&j===0,a=(local?-1.24:phase(id*127)*tau)+t*.137,ox=local?0:i*span+31,oz=j*span-53;
  for(const b of list){
   const side=b.n%2?1:-1,d=Math.ceil(b.n/2),r=55+side*d*3.2,u=a-d*.085;
   b.x=ox+r*cos(u);b.z=oz+r*sin(u);b.yaw=-u;
   b.y=max(ground(b.x,b.z)+14,ground(ox,oz)+38+3*sin(t*.54+b.seed)+d*1.3);
  }
  return list
 }
 function near(p,t,visit){
  const i=Math.round((p.x-31)/span),j=Math.round((p.z+53)/span);
  for(let x=i-2;x<=i+2;x++)for(let z=j-2;z<=j+2;z++){
   if(hypot(p.x-x*span-31,p.z-z*span+53)>range+98)continue;
   for(const b of flock(x,z,t))if(!(gone.get(b.id)>day)&&dist(p,b)<range)visit(b)
  }
 }
 let offset=0,last=0;
 function draw(){
  model.visible=playing;if(!playing)return;
  const t=role==='guest'?day+min(.105,max(0,time-lastRigPacket)):day;
  offset=0;
  near(selfP(),t,b=>{
   let s=sin(b.yaw),c=cos(b.yaw),k=t*9+b.seed,lift=sin(k)*.53*(.25+.75*ramp(-.44,.23,sin(k*.21)));
   function pt(x,y,z){xyz[offset++]=b.x+x*c+z*s;xyz[offset++]=b.y+y;xyz[offset++]=b.z-x*s+z*c}
   for(let d of [-1,1]){
    pt(0,.09,.53);pt(.135*d,0,.02);pt(0,0,-.52);
    pt(.08*d,0,.2);pt(.56*d,.13+lift*.44,.15);pt(.08*d,0,-.2);
    pt(.08*d,0,-.2);pt(.56*d,.13+lift*.44,.15);pt(.58*d,.12+lift*.44,-.19);
    pt(.56*d,.13+lift*.44,.15);pt(1.08*d,lift,-.25);pt(.58*d,.12+lift*.44,-.19)
   }
  });
  geo.setDrawRange(0,offset/3);points.clearUpdateRanges();if(offset)points.addUpdateRange(0,offset);points.needsUpdate=true;
  if(time>last+4){last=time;for(let [k,v] of gone)if(v<=day)gone.delete(k)}
 }
 function check(p,o,d,hit){
  if(max(o.y,o.y+d.y)<10)return;
  near(p,day,b=>{if(abs(b.x-o.x)<=abs(d.x)+1&&abs(b.z-o.z)<=abs(d.z)+1)hit(b.x,b.y,b.z,.75,b)})
 }
 function claim(p,b){
  if(gone.get(b.id)>day)return;
  gone.set(b.id,day+50);p.earned++;tell(p,'Bird · +1 coin')
 }
 return {draw,check,claim,near,reset(){gone.clear();cells.clear();model.visible=false},packet:()=>[...gone],receive(list){gone.clear();for(const [id,t] of list||[])gone.set(id,t)}}
})();

// Filtered moving air, short bird calls and groups of cricket pulses.
const air=(()=>{
 let bus,windGain,filter,next=0,level=.45,last=-1,ctx;
 function init(a){
  ctx=a;bus=a.createGain();bus.gain.value=0;bus.connect(a.destination);
  filter=a.createBiquadFilter();filter.type='lowpass';filter.Q.value=.52;
  windGain=a.createGain();windGain.gain.value=.13;filter.connect(windGain).connect(bus);
  const buf=a.createBuffer(1,a.sampleRate*4,a.sampleRate),samples=buf.getChannelData(0);
  for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
  let wind=a.createBufferSource();wind.buffer=buf;wind.loop=true;wind.connect(filter);wind.start()
 }
 function call(t,from,to,duration,amount,pan){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration*.74);
  o.frequency.linearRampToValueAtTime(to*.9,t+duration);
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amount,t+.012);g.gain.exponentialRampToValueAtTime(.00001,t+duration);
  o.connect(g);if(ctx.createStereoPanner){const pos=ctx.createStereoPanner();pos.pan.value=pan;g.connect(pos).connect(bus)}else g.connect(bus);
  o.start(t);o.stop(t+duration+.02)
 }
 function tick(){
  if(!audioCtx||audioCtx.state!=='running')return;
  if(!bus)init(audioCtx);
  const t=ctx.currentTime,on=playing&&!document.hidden?level:0;
  if(last!==on){bus.gain.setTargetAtTime(on,t,.17);last=on}
  if(!on||t<next)return;
  filter.frequency.setTargetAtTime(400+230*sin(.31*t)+100*Math.random(),t,.8);
  windGain.gain.setTargetAtTime(.11+.07*Math.random(),t,1);
  let pan=Math.random()*1.6-.8;
  if(sky.material.uniforms.light.value>.45){
   let f=1700+Math.random()*1100;
   for(let i=0;i<2+floor(Math.random()*3);i++)call(t+i*.18,f*(i%2?1.41:.87),f*(i%2?.96:1.55),.11+Math.random()*.078,.026,pan);
   next=t+2.1+Math.random()*4.8
  }else{
   let f=3750+Math.random()*700;
   for(let i=0;i<4;i++)call(t+i*.068,f,f*1.035,.057,.014,pan);
   next=t+.55+Math.random()*.68
  }
 }
 document.addEventListener('visibilitychange',tick);
 return {tick,volume:v=>{level=v;tick()}}
})();
