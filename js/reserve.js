const reserve=(()=>{
 const minute=60000,home={x:0,z:12},dlg=$('reservePanel'),now=()=>Date.now(),pets=()=>journal.bag().pets||[];
 const clockText=t=>Math.ceil(max(0,t)/60000)+' min';
 let babies=[],refresh=0,confirm='',sent='',retry=0,awaiting=null,selectedMap=false;
 function state(a,t){
  const hungry=t-a.until,period=30*minute;
  let age=t-a.born,dead=false,revive=0,food=-hungry,hp=100;
  if(hungry>=0){
   let q=hungry%period;
   if(q<10*minute)hp=100-q/(10*minute)*100;
   else if(q<25*minute){dead=true;revive=25*minute-q;hp=0}
   else food=period-q
  }
  return {dead,revive,food,hp:Math.ceil(hp),adult:age>=20*minute,age}
 }
 function apply(b,v){
  const list=b.pets??=[],a=list.find(a=>a.key===v.key);
  if(v.type==='use'&&['trap','bait'].includes(v.item)&&b[v.item]>0)b[v.item]--;
  if(v.type==='adopt'&&!a&&list.length<5&&species[v.s]?.t<3)list.push({key:v.key,s:v.s,born:v.t,until:v.t+30*minute});
  if(v.type==='release'&&a)list.splice(list.indexOf(a),1);
  if(v.type==='feed'&&a&&b.feed>0&&!state(a,v.t).dead){b.feed--;a.until=max(v.t,a.until)+30*minute}
  if(v.type==='rest'&&a)a.rest=!a.rest
 }
 function updateTeam(p){
  let list=pets().map((a,i)=>({s:a.s,i,key:a.key,...state(a,now()),rest:a.rest})).filter(q=>q.adult&&!q.dead&&!q.rest).map(({key,s,i})=>({key,s,i}));
  let sig=JSON.stringify(list);
  if(sig!==sent||sig!==p.packSig&&time>=retry){command('reserve',{type:'pack',list});sent=sig;retry=time+1}
 }
 function nearYoung(p){return babies.filter(b=>!b.trapped&&dist(p,b)<28&&!active().some(q=>q.cage?.target===b.id)).sort((a,b)=>dist(p,a)-dist(p,b))[0]}
 function action(p,v){
  if(!v)return;
  if(v.type==='pack'){
   if(!Array.isArray(v.list)||v.list.length>5||v.list.some(a=>!a||!Number.isInteger(a.s)||!(species[a.s]?.t<3)||!Number.isInteger(a.i)||typeof a.key!=='string'||a.key.length>48))return;
   p.packSig=JSON.stringify(v.list);p.pack=v.list.map(a=>p.pack?.find(b=>b.key===a.key)||{...a,x:p.x,z:p.z,y:p.y,yaw:p.yaw,cd:1});return
  }
  if(mounted(p)||!v.key||p.response?.key===v.key)return;
  let tr=p.cage,b=nearYoung(p);
  if(v.type==='set'&&!tr&&b&&!safe(p)&&ground(p.x,p.z)>.05){
   p.cage={x:p.x,z:p.z,s:b.s,target:b.id,phase:0};p.response={key:v.key,item:'trap'}
  }else if(v.type==='lure'&&tr?.phase===0&&dist(p,tr)<5){
   tr.phase=1;p.response={key:v.key,item:'bait'}
  }else if(v.type==='collect'&&tr?.phase===2&&dist(p,tr)<5){
   p.response={key:v.key,s:tr.s};p.cage=null
  }else if(v.type==='remove'&&tr&&tr.phase!==2){p.cage=null}
  else tell(p,'Move closer and try again')
 }
 function settle(p){
  const r=p.response;
  if(!awaiting||!r||r.key!==awaiting.key)return;
  awaiting=null;
  if(r.item)journal.care({type:'use',item:r.item});
  else{journal.care({type:'adopt',s:r.s,key:r.key,t:now()});tell(p,species[r.s].name+' · settled at camp')}
  refresh=0
 }
 function walk(a,g,speed,dt){
  const d=dist(a,g),v=min(d,dt*speed);
  if(d>.05){a.yaw=bearing(a,g);a.x+=sin(a.yaw)*v;a.z+=cos(a.yaw)*v}
  a.y=max(-.32,ground(a.x,a.z));a.speed=v/dt
 }
 function young(dt){
  const ps=active(),moms=new Map();
  for(let a of animals)if(a.state!=='down'&&species[a.s].t<3&&(a.id===3||a.id%4===0)){
   moms.set(a.id,a);
   if(!a.young){a.young=true;babies.push({id:-1000-a.id,mom:a.id,youngWild:true,hp:max(1,Math.round(species[a.s].hp*.18)),grade:0,age:0,cool:0,s:a.s,x:a.x+1.6,y:a.y,z:a.z,yaw:a.yaw,state:'graze',size:.43})}
  }
  babies=babies.filter(b=>moms.has(b.mom)||ps.some(p=>p.cage?.target===b.id)||ps.some(p=>dist(p,b)<65));
  for(let b of babies){
   const m=moms.get(b.mom),keeper=ps.find(p=>p.cage?.target===b.id),owner=keeper?.cage.phase===1?keeper:null;
   if(b.fleeUntil>day){walk(b,{x:b.x+sin(b.away)*4,z:b.z+cos(b.away)*4},species[b.s].v*.8,dt);continue}
   if(keeper&&!owner&&dist(keeper.cage,b)>27){walk(b,keeper.cage,3,dt);continue}
   if(owner){
    const c=owner.cage;
    if(dist(owner,c)>=9){walk(b,c,3.6,dt);if(dist(b,c)<.45){c.phase=2;b.trapped=true;tell(owner,'Trap closed · approach to collect with P')}}
    else b.speed=0
   }else if(m)walk(b,{x:m.x+1.75*cos(m.yaw),z:m.z-1.75*sin(m.yaw)},max(4,m.speed+1),dt)
  }
  babies=babies.filter(b=>!b.trapped)
 }
 function scare(a,p){
  a.fleeUntil=day+2;a.away=bearing(p,a);
  const mom=animals.find(b=>b.id===a.mom&&b.state!=='down');
  if(mom)provoke(mom,p)
 }
 function fallen(a){
  babies=babies.filter(b=>b!==a);
  for(const p of active())if(p.cage?.target===a.id){p.cage=null;tell(p,'Trap cleared · target down')}
  Object.assign(a,motion(a.y));animals.push(a)
 }
 function companions(p,dt){
  if(safe(p)||mounted(p))return;
  for(const a of p.pack||[]){
   let target=animals.find(q=>q.state!=='down'&&!safe(q)&&dist(p,q)<43&&(q.id===p.marked&&p.markEnd>day||q.foe===p.id||q.focus===p.id));
   let t=p.yaw+a.i*1.16-2.35,g=target||{x:p.x+sin(t)*4,z:p.z+cos(t)*4};
   if(dist(p,a)>65){a.x=p.x;a.z=p.z}
   a.cd-=dt;
   if(target&&dist(a,target)<1.5+species[target.s].h*.45){
    a.state='attack';a.speed=0;
    if(a.cd<=0){
     a.cd=1.7;target.hp-=12+species[a.s].t*7;
     if(target.hp<=0){down(target,a.yaw);tell(p,species[a.s].name+' helped bring down '+species[target.s].name+' · harvest')}
     else provoke(target,p)
    }
   }else{a.state='walk';walk(a,g,target?15:12,dt)}
  }
 }
 function step(dt){patrol.step(dt);young(dt);for(let p of active())if(!p.fallen)companions(p,dt)}
 const barn=groupAt(scene,0,10,12),roof=std(0x374b45),straw=std(0xb6944f);
 for(let i=-5;i<=5;i+=2){
  for(const z of [-1.55,1.55])piece(barn,box,wood,i,1.5,z,.15,3,.15);
  for(const y of [.48,.94])piece(barn,box,wood,i,y,0,.1,.125,3);
  if(i<5){piece(barn,box,straw,i+1,.045,0,1.88,.09,2.9);piece(barn,box,roof,i+1,.28,-1.45,1.48,.39,.18)}
 }
 for(const s of [-1,1])piece(barn,box,roof,0,3.12,s*.97,10.7,.17,2.2,s*.27);
 for(let y=.2;y<2;y+=.31)piece(barn,box,wood,0,y,1.55,10,.265,.1);
 bundle(barn);collider(0,12,5.1,10,3,'stable',1.6,0);
 const crate=groupAt(scene),wire=std(0xb9afa0),gate=groupAt(crate),fruit=piece(crate,sphere,0xdb7742,0,.17,0,.24,.16,.24);
 for(const s of [-1,1]){
  for(let j=-6;j<=6;j++)piece(crate,cyl,wire,s*1.04,.87,j*.19,.018,1.74,.018);
  for(let y of [.03,1.73])piece(crate,box,wood,s*1.04,y,0,.08,.08,2.4)
 }
 for(let j=-5;j<=5;j++){
  piece(crate,cyl,wire,j*.2,.87,1.16,.019,1.74,.019);
  piece(gate,cyl,wire,j*.2,.87,-1.16,.019,1.74,.019);
  piece(crate,cyl,wire,j*.2,1.72,0,.019,2.34,.019,pi/2)
 }
 piece(gate,box,wood,0,.06,-1.16,2.12,.11,.09);bundle(gate);crate.visible=false;
 const flags=[];
 let count=0;
 function marker(a,label,dy){
  if(panel||ads||dist(a,selfP())>32)return;
  const pos=V(a.x,a.y+dy,a.z).project(cam);
  if(abs(pos.x)>1||abs(pos.y)>.94||abs(pos.z)>1)return;
  const el=flags[count]??=document.createElement('span');count++;
  if(!el.parentNode){$('hud').append(el);el.className='youngTag'}
  el.hidden=false;el.textContent=label;el.style.left=(pos.x+1)*50+'%';el.style.top=(1-pos.y)*50+'%'
 }
 function renderPet(a,id,size,p){
  const d=dist(p,a);if(d<115)wildlife.show({state:'idle',age:1,grade:0,...a,id,size},d)
 }
 function draw(p,dt){
  wakes(dt,p);patrol.draw(p);count=0;cam.updateMatrixWorld();
  for(let b of babies)marker(b,'Young · '+species[b.s].name,.5+species[b.s].h*.55);
  if(!mounted(p)&&!safe(p))for(let a of p.pack||[])marker(a,'◆ Pet',.5+species[a.s].h*1.15);
  if(safe(p))marker({x:0,z:12,y:10},'STABLE · '+pets().length+' / 5',3.45);
  for(let i=count;i<flags.length;i++)flags[i].hidden=true;
  for(let b of babies)renderPet(b,b.id,.43,p);
  const tr=p.cage;crate.visible=!!tr;
  if(tr){
   const y=ground(tr.x,tr.z);crate.position.set(tr.x,y,tr.z);gate.position.y=tr.phase===2?0:1.59;fruit.visible=tr.phase===1;
   if(tr.phase===2)renderPet({...tr,y,yaw:pi},-800,min(.42,1.23/species[tr.s].h),p)
  }
  pets().forEach((a,i)=>{
   let st=state(a,now());
   if(st.dead||st.adult&&!a.rest&&!safe(p)&&!mounted(p))return;
   renderPet({s:a.s,x:i*2-4,z:12,y:10.1,yaw:pi},-40-i,min(st.adult?1:.44,1.42/species[a.s].h),p)
  });
  for(const q of active())if(!q.fallen&&!safe(q)&&!mounted(q))for(const a of q.pack||[])renderPet(a,-100-active().indexOf(q)*6-a.i,1,p)
 }
 let base;
 function chart(){
  const c=$('zoneMap').getContext('2d'),pos=a=>[(a.x+2000)/8,(a.z+2000)/8];
  if(!base){
   base=document.createElement('canvas');base.width=base.height=500;const b=base.getContext('2d');
   for(let j=0;j<500;j++)for(let i=0;i<500;i++){
    const h=heights[j*501+i];b.fillStyle=h<0?'#418ca2':h>145?'#bacbc4':h>64?'#697c70':h<3?'#656d4c':'#304f40';b.fillRect(i,j,1,1)
   }
   b.strokeStyle='#efffe52b';for(let i=0;i<=500;i+=50){b.beginPath();b.moveTo(i,0);b.lineTo(i,500);b.moveTo(0,i);b.lineTo(500,i);b.stroke()}
  }
  c.drawImage(base,0,0);
  for(let z of patrol.zones()){c.beginPath();c.arc(...pos(z),patrol.radius/8,0,tau);c.fillStyle='#fa423b55';c.fill();c.strokeStyle='#ff887b';c.stroke()}
  for(let v of fleet)if(!v.off&&!v.seats.some(Boolean)){let [x,z]=pos(v);c.fillStyle=rigs[v.id].boat?'#8beafa':'#eee3ab';c.fillRect(x-2,z-2,5,5)}
  c.fillStyle='#ffc575';c.font='bold 13px monospace';c.fillText('CAMP',211,254);
  for(let [a,color] of [[home,'#ffc575'],[selfP().cage,'#9af487'],[selfP(),'white']])if(a){
   c.beginPath();c.arc(...pos(a),5,0,tau);c.fillStyle=color;c.fill();c.strokeStyle='#132518';c.stroke()
  }
 }
 function description(p){
  const b=nearYoung(p),c=p.cage;
  return c?(c.phase===2?'Caught · return to collect':c.phase===1?(dist(p,c)<9?'Back away 9 m':'Bait set · wait'):'Add bait')+' · '+Math.round(dist(p,c))+' m':b?'Young '+species[b.s].name+' · '+Math.ceil(dist(p,b))+' m':safe(p)?'Stable · 12 m south of camp centre':'Look for young beside adults'
 }
 function paint(){
  const p=selfP(),b=journal.bag(),tr=p.cage,full=pets().length>=5;
  $('zoneView').hidden=!selectedMap;$('stableView').hidden=selectedMap;
  $('zoneTab').classList.toggle('gold',selectedMap);$('stableTab').classList.toggle('gold',!selectedMap);
  if(selectedMap){chart();return}
  $('petStock').textContent=(b.trap||0)+' trap uses   /   '+(b.bait||0)+' bait   /   '+(b.feed||0)+' feed';
  $('trailInfo').textContent=description(p);
  const type=tr?['lure','remove','collect'][tr.phase]:'set',key=$('deploy');
  key.textContent=({set:'Set trap',lure:'Add bait',remove:'Abandon trap',collect:'Send to stable'})[type];
  key.dataset.type=type;
  key.disabled=mounted(p)||!!awaiting||type==='set'&&(!nearYoung(p)||!b.trap||full||safe(p)||ground(p.x,p.z)<=.05)||type==='lure'&&(!b.bait||dist(p,tr)>=5)||type==='collect'&&(full||dist(p,tr)>=5);
  $('abandon').hidden=tr?.phase!==0;
  $('capacity').textContent='Camp stable · '+pets().length+' / 5';
  $('stalls').innerHTML=pets().map((a,i)=>{
   const st=state(a,now()),s=species[a.s],status=st.dead?'Revives in '+clockText(st.revive):st.adult?(a.rest?'At stable':'Hunt ready'):'Grows in '+clockText(20*minute-st.age);
   return '<section><small>0'+(i+1)+' / '+['Normal','Rare','Epic'][s.t]+'</small><h3>'+s.name+'</h3><b>'+status+'</b><p>'+(st.dead?'Recovering':st.hp+' HP · '+(st.food>0?'Fed for '+clockText(st.food):'Starving'))+'</p><progress max="100" value="'+st.hp+'"></progress><div><button data-care="feed" '+(!b.feed||st.dead?'disabled':'')+'>Feed</button>'+(st.adult?'<button data-care="rest">'+(a.rest?'Hunt':'Stay')+'</button>':'')+'<button data-care="release">'+(confirm===a.key?'Confirm release':'Release')+'</button></div></section>'
  }).join('')||'<p>Your stable is empty. Buy a folding trap and bait under Market → Supplies. Young animals follow their mothers. Find one within 28 m, set the trap, add bait and back away at least 9 m. Return to the closed cage and choose Send to stable.</p>'
 }
 function open(map=false){
  if(!playing||panel)return;
  selectedMap=map;confirm='';panel='reserve';clearInput();document.exitPointerLock?.();$('pad').hidden=true;paint();dlg.showModal()
 }
 function close(){dlg.close();if(playing)closePanel()}
 $('trailKey').onclick=()=>open();$('zoneTab').onclick=()=>{selectedMap=true;paint()};$('stableTab').onclick=()=>{selectedMap=false;paint()};
 $('reserveClose').onclick=close;dlg.oncancel=e=>{e.preventDefault();close()};
 $('shopJump').onclick=()=>{dlg.close();panel='';outpost.open('supplies')};
 $('deploy').onclick=()=>{
  const type=$('deploy').dataset.type,key=sessionId();
  if(type!=='remove')awaiting={key,expiry:time+5};
  command('reserve',{type,key});settle(selfP());close()
 };
 $('abandon').onclick=()=>{command('reserve',{type:'remove',key:sessionId()});close()};
 $('stalls').onclick=e=>{
  const type=e.target.dataset.care;if(!type)return;
  const a=pets()[Array.from($('stalls').children).indexOf(e.target.closest('section'))];if(!a)return;
  if(type==='release'&&confirm!==a.key){confirm=a.key;paint();return}
  journal.care({type,key:a.key,t:now()});confirm='';paint()
 };
 function hud(p){
  settle(p);if(awaiting&&time>awaiting.expiry)awaiting=null;
  updateTeam(p);
  const inside=!safe(p)&&patrol.zones().some(z=>dist(z,p)<=patrol.radius);
  $('heat').textContent=p.heat?'WANTED  '+'★'.repeat(p.heat)+'☆'.repeat(5)+'  '+Math.ceil(p.escape)+'s':inside?'PATROL ZONE':'';
  $('trailKey').textContent=(touch?'':'P · ')+(p.cage||nearYoung(p)?description(p):'Stable / Map');
  $('fieldStrip').hidden=!!panel||ads;
  if(dlg.open&&time>refresh){paint();refresh=time+1}
 }
 function radar(c,p,point){
  patrol.radar(c,p,point);c.save();
  for(let a of [...fleet.filter(v=>!v.off&&!v.seats.some(Boolean)&&dist(v,p)<175),p.cage].filter(Boolean)){
   let [x,z]=point(a);c.fillStyle=a===p.cage?'#9af487':rigs[a.id].boat?'#8beafa':'#ffda91';c.fillRect(x-3,z-3,6,6)
  }c.restore()
 }
 function reset(){patrol.reset();loans.clear();babies=[];sent='';retry=0;awaiting=null}
 function hide(){crate.visible=false;wakes(1,null);patrol.draw({x:1e6,z:1e6});if(dlg.open)dlg.close();reset()}
 return {wild:()=>babies,scare,fallen,reset,hide,hud,radar,open,close,action,draw,step,apply,state,units:patrol.units,report:patrol.report,strike:patrol.strike,
 packet:p=>({...patrol.packet(p),babies:babies.filter(b=>dist(b,p)<155)}),receive:d=>{if(d){babies=d.babies;patrol.receive(d)}}}
})();
