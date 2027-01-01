// Vehicle identity stays stable while the depot issues a fresh copy.
const loans=new Map();
function syncRigs(){
 for(const v of fleet){
  let c=rigs[v.baseId];
  if(rigs[v.id]!==c){if(models[v.id])scene.remove(models[v.id].g);models[v.id]=null;rigs[v.id]=c}
 }
}
function returnRig(v){
 const base=v.baseId;
 if(fleet.some(a=>!a.off&&a!==v&&a.baseId===base&&!a.seats.some(Boolean)&&dist(a,rigs[base])<5)){v.off=true;v.v=0;return}
 Object.assign(v,newRig(rigs[base],v.id),{baseId:base,off:false})
}
function supplyFleet(dt){
 for(let i=0;i<depots;i++){
  const c=rigs[i];
  if(fleet.some(v=>v.baseId===i&&!v.off&&v.hp&&!v.seats.some(Boolean)&&(v.fresh||dist(v,c)<4))){loans.delete(i);continue}
  let t=(loans.get(i)??10)-dt;loans.set(i,t);if(t>.00001)continue;
  let slot=fleet.find(v=>v.off&&v.baseId===i);
  const used=fleet.filter(v=>v.baseId===i&&!v.off);
  if(!slot&&used.length>=12)slot=used.filter(v=>!v.seats.some(Boolean)).sort((a,b)=>b.idle-a.idle)[0];
  let id=slot?.id??fleet.length,v=newRig(c,id);
  v.baseId=i;v.fresh=true;
  for(let j=0;j<24&&fleet.some(a=>!a.off&&dist(a,v)<2.45);j++){
   if(c.boat){v.z=c.z+3*(j+1);v.x=river(v.z)}
   else {v.x=c.x+(j%3)*3;v.z=c.z-5*(1+floor(j/3))}
  }
  v.y=max(-.29,ground(v.x,v.z));if(rigs[id]!==c&&models[id]){scene.remove(models[id].g);models[id]=null}rigs[id]=c;fleet[id]=v;loans.delete(i)
 }
}
function skiff(c){
 const g=groupAt(scene),wheel=groupAt(g),body=std(0x247779,{metalness:.34}),trim=std(0xe8d8b9),dark=std(0x203032);
 const plank=(m,...xyz)=>piece(g,box,m,...xyz);
 plank(body,0,.25,.12,1.91,.36,3.96);
 for(const s of [-1,1]){
  plank(body,s*.97,.52,.12,.14,.67,4.04);
  plank(trim,s*.97,.87,.12,.17,.07,4.04);
  plank(body,s*.51,.56,-2.29,.15,.69,1.28,0,s*.87);
  plank(trim,s*.51,.92,-2.29,.16,.07,1.28,0,s*.87);
  strut(g,steel,[s*.94,.86,-1.9],[s*.94,1.1,-1.8]);strut(g,steel,[s*.94,1.1,-1.8],[0,1.1,-2.63])
 }
 for(let k=0;k<10;k++)plank(wood,0,.44,k*.38-1.6,1.78,.04,.35);
 for(let z of [.2,1.24]){plank(dark,0,.71,z,1.78,.16,.42);plank(trim,0,.88,z+.22,1.77,.39,.1)}
 plank(body,0,.6,2,1.93,.56,.12);plank(dark,0,.67,2.28,.48,1.1,.39);
 plank(trim,-.38,.92,-.74,.78,.95,.27);plank(dark,-.38,1.34,-.64,.71,.28,.1);
 wheel.position.set(-.38,1.42,-.36);hoop(wheel,dark,0,0,0,.19,.023);
 for(let a of [0,2.094,4.188])strut(wheel,steel,[0,0,0],[sin(a)*.19,-cos(a)*.19,0],.013);
 bundle(g);bundle(wheel);return {g,wheel,body,lights:[],wheels:[]}
}
const wakes=(()=>{
 const rings=[],geo=new T.RingGeometry(.95,1,56).rotateX(-pi/2);
 let next=0;
 return function(dt,p){
  for(const r of rings){r.life-=dt;r.visible=r.life>0&&!!p;if(r.visible){let a=1.6-r.life;r.scale.setScalar(.72+2.6*a);r.material.opacity=r.life*.36}}
  if(!p)return;
  for(const v of fleet){
   if(v.off||abs(v.v)<.55||dist(v,p)>165||v.y>.02||ground(v.x,v.z)>-.06)continue;
   const m=models[v.id];if((m.wakeAt||0)>time)continue;m.wakeAt=time+.115;
   for(const s of [-1,1]){
    let i=next++%96,r=rings[i]??=mesh(geo,new T.MeshBasicMaterial({color:0xd4ffff,transparent:true,depthWrite:false,side:T.DoubleSide}));
    const q=rigPoint(v,s*(rigs[v.id].track||.23),.68);
    r.renderOrder=4;r.castShadow=r.receiveShadow=false;r.position.set(q.x,.057,q.z);r.life=1.6;r.visible=true
   }
  }
 }
})();
