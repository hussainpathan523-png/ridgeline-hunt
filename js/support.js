const support=(()=>{
 const items=[
  {id:'wrap',name:'Field bandage',price:20,hp:20,key:'H',color:'#f5bf70',text:'Restore 20 HP after a hit. Keep a few for the trail.'},
  {id:'med',name:'Medicine',price:45,hp:50,key:'N',color:'#7cdebc',text:'Restore 50 HP when a hunt goes wrong. Health caps at 150.'},
  {id:'partner',name:'Trail hunter',price:200,contract:true,color:'#a4c8f5',text:'Follows on foot and fires at wildlife you hit or that threatens you. Rejoins after driving. Leaves when you die.'}
,
  {id:'trap',name:'Folding trap',uses:2,price:500,color:'#eabb78',text:'Two uses. Find a young animal beside its mother. Stand within 28 m on dry land. Press P to set the trap, add bait and retreat at least 9 m. Approach the closed cage to collect.'},
  {id:'bait',name:'Trail bait',price:150,color:'#f29e77',text:'Single use. Add at the trap from P. Keep your distance while the youngster approaches. Only normal through epic young can be caught.'},
  {id:'feed',name:'Stable feed',price:50,color:'#97d6a7',text:'One ration lasts 30 minutes. Open P to feed a pet. Growth takes 20 minutes. When food runs out, health drains over 10 minutes. Revival takes 15 minutes.'}
 ];
 const art=[
 '<g transform="rotate(-33 100 46)"><rect x="35" y="25" width="130" height="42" rx="21" fill="#cc925d"/><rect x="78" y="26" width="44" height="40" rx="5" fill="#fae5bd"/><path stroke="#bb5343" stroke-width="7" d="M100 35v22M89 46h22"/>'+[51,60,69,131,140,149].map(x=>'<path stroke="#835037" stroke-width="3" stroke-dasharray="3 5" d="M'+x+' 37v20"/>').join('')+'</g>',
 '<rect x="60" y="22" width="80" height="64" rx="14" fill="#5aa08d"/><rect x="67" y="6" width="66" height="21" rx="5" fill="#294444"/><path stroke="#a8cab9" stroke-width="3" stroke-dasharray="3 5" d="M73 16h56"/><path stroke="#f6ebcd" stroke-width="35" d="M60 55h80"/><path stroke="#b04b39" stroke-width="8" d="M100 41v28M86 55h28"/>',
 '<path fill="#516351" d="M33 90l9-21 42-15h32l42 15 9 21z"/><path fill="#c69b71" d="M78 31h44l-6 27-16 10-17-10z"/><path fill="#213332" d="M78 29h44l-4 14-15 2-3-4-3 4-16-2zM82 49l18 6 18-6-6 14-12 6-13-6z"/><path fill="#8b854f" d="M47 31l28-11L83 4h34l9 16 27 11z"/><path stroke="#edb663" stroke-width="5" d="M75 21h50M64 67l10 22m62-22-10 22"/>'
,
 '<g stroke="#e2b578" stroke-width="4" fill="none"><path d="M38 76V25l33-16h91v52l-31 15zM38 25h93l31-16M131 25v51M71 9v52h91M71 61L38 76M53 25v51M68 25v51M83 25v51M98 25v51M113 25v51M146 18v51"/></g>',
 '<path fill="#be6351" stroke="#f8b294" stroke-width="6" d="M48 63Q30 22 86 16T154 44Q169 73 121 73T48 63"/><ellipse fill="#f7dfb2" cx="81" cy="42" rx="17" ry="13"/>',
 '<path fill="#b18a51" d="M65 6h70l-14 18Q183 87 128 87H72Q17 87 79 24Z"/><path stroke="#f5deaa" stroke-width="5" d="M73 23h54M100 73V35m0 26-15-10m15 1 15-10"/>'
 ];
 function cards(bag,confirm){
  return items.map((v,i)=>{
   let count=bag[v.id]||0,full=v.contract&&count;
   return `<article style="--tone:${v.color};--paint:${v.color}"><small>${v.contract?'Companion':v.hp?'Recovery':'Stable'} <b>${v.contract?(full?'On duty':'Until death'):count+(v.uses?' uses':' in pack')}</b></small><svg viewBox="0 0 200 92">${art[i]}</svg><h3>${v.name}</h3><div>${v.text}</div><button data-supply="${v.id}" ${full||bag.balance<v.price?'disabled':''}>${full?'Hired':(confirm===v.id?'Confirm':v.contract?'Hire':'Buy')+' · ◉ '+v.price}</button>${playing&&count&&v.hp?'<button data-dose="'+v.id+'" '+(selfP().hp>=HUNTER_HP?'disabled':'')+'>Use · +'+v.hp+' HP</button>':''}</article>`
  }).join('')
 }
 let ticks={},cool=0,retry=0;
 function begin(p){ticks={...p.doses};cool=retry=0}
 function checkHire(p){
  const wanted=!!journal.bag().partner;
  if(!!p.ally!==wanted&&time>=retry){retry=time+.7;command('companion',{wanted,life:p.deaths||0})}
 }
 function settle(p,change,blank){
  const used={};let any=false;
  for(const k of ['med','wrap']){
   const n=p.doses?.[k]||0;
   if(n>(ticks[k]||0)){used[k]=n-(ticks[k]||0);ticks[k]=n;any=true}
  }
  if(any)change({...blank(),used})
 }
 function use(id){
  if(!playing||time<cool)return;
  const p=selfP();
  if(!journal.bag()[id])return note('Empty pack · Open Market → Supplies');
  if(p.hp>=HUNTER_HP)return note('Already at full health');
  cool=time+.65;command('dose',{id,n:(p.doses?.[id]||0)+1,life:p.deaths||0});
  journal.track()
 }
 function action(p,cmd,v){
  if(!v||v.life!==(p.deaths||0))return;
  if(cmd==='dose'){
   const item=items.find(i=>i.id===v.id&&i.hp);
   if(!item||p.hp>=HUNTER_HP||v.n!==(p.doses?.[v.id]||0)+1)return;
   (p.doses??={})[v.id]=v.n;
   const heal=min(item.hp,HUNTER_HP-p.hp);p.hp+=heal;tell(p,item.name+' · +'+Math.round(heal)+' HP');return
  }
  if(!v.wanted){p.ally=null;return}
  if(!p.ally){
   p.ally={...motion(p.y),y:p.y,id:'guide-'+p.id,name:'Ranger · '+p.name,x:p.x+2,z:p.z,yaw:p.yaw,pitch:0,shot:0,kit:1,ride:-1,epoch:0,fireIn:.6,scan:0};
   tell(p,'Trail hunter joined you')
  }
 }
 function follow(p,dt){
  const h=p.ally;
  if(mounted(p)){h.hiddenRide=true;return}
  const target={x:p.x+2.1*cos(p.yaw)+1.55*sin(p.yaw),z:p.z-2.1*sin(p.yaw)+1.55*cos(p.yaw)};
  if(h.hiddenRide||dist(h,p)>29||h.stuck>3){
   Object.assign(h,target,motion(ground(target.x,target.z)),{y:ground(target.x,target.z),hiddenRide:false,stuck:0,epoch:h.epoch+1})
  }
  const gap=dist(h,target),speed=clamp((gap-.65)*3,0,12),stride=speed/max(.1,gap);
  h.walking=speed>.5;h.sprint=speed>6;
  const contact=stepBody(h,(target.x-h.x)*stride,(target.z-h.z)*stride,dt,'ally',.32,1.75);
  h.stuck=contact.hit&&dist(p,h)>6?(h.stuck||0)+dt:0;
  h.fireIn-=dt;h.scan-=dt;
  if(h.scan<=0){
   h.scan=.18;h.prey=null;let best=160;
   for(const a of animals){
    if(a.state==='down'||safe(a))continue;
    const focused=a.id===h.mark&&h.until>day,d=dist(h,a);
    if(d>100||!focused&&a.foe!==p.id&&a.focus!==p.id&&!(dist(a,p)<24&&['attack','charge','stalk'].includes(a.state)))continue;
    const cost=d+(focused?0:55);if(cost<best&&sight(h,a)){best=cost;h.prey=a.id}
   }
  }
  const a=animals.find(a=>a.id===h.prey&&a.state!=='down');
  const dir=a?bearing(h,a)+pi:h.walking?bearing(h,target)+pi:p.yaw;
  h.yaw+=wrapped(dir-h.yaw)*min(1,dt*12);
  if(!a||safe(p)||safe(h)){h.pitch*=1-dt*5;return}
  const o=V(h.x,h.y+1.43,h.z),v=V(a.x,a.y+species[a.s].h*wildlife.vitals(a).b.B,a.z).sub(o);
  h.pitch=Math.atan2(v.y,dist(a,h));
  if(h.fireIn>0||abs(wrapped(h.yaw-dir))>.22)return;
  h.fireIn=1.22;h.shot++;v.normalize().multiplyScalar(340);
  shots.push({o,v,p,i:1,life:.35,helper:true});
  const fx=[h.id,1,o.toArray(),v.toArray(),h.shot];effects(...fx);broadcast({fx})
 }
 $('wrapKey').onclick=()=>use('wrap');$('medKey').onclick=()=>use('med');
 function hud(p){
  checkHire(p);
  const bag=journal.bag();
  $('packQuick').hidden=!!panel||(!bag.wrap&&!bag.med);
  for(const v of items.slice(0,2)){
   const b=$(v.id+'Key');b.hidden=!bag[v.id];
   b.textContent=(touch?'':v.key+' · ')+'+'+v.hp+' HP ×'+bag[v.id];
   b.disabled=p.hp>=HUNTER_HP
  }
 }
 return {begin,items,cards,use,action,settle,follow,hud,checkHire}
})();
