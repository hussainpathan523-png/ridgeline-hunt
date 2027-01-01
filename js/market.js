// Stable inventory IDs are array positions. Append new models without reordering.
const ranks=['Normal','Rare','Epic','Legendary'],rankColors=['#c3d5be','#70c9ff','#c69bff','#ffbd57'];
for(const s of species)s.coins=[Math.min(10,Math.max(1,Math.round(s.pts/25))),11+s.id%4,15+s.id%6,30][s.t];
const catalog=[
 ['Copperhead',5,100,0,5,'#803c25','#ffab66'],
 ['Alder Ridge',2,220,0,7,'#686c42','#d8e5a7'],
 ['Rook 16',1,400,0,8,'#475967','#bbd9eb'],
 ['Glacier',0,750,1,12,'#246184','#96eaff'],
 ['Red Canyon',2,1200,1,14,'#ac3927','#ffbe83'],
 ['Tidebreaker',1,1800,1,16,'#11796d','#58ffec'],
 ['Nightshade',5,2600,2,20,'#653795','#eea5ff'],
 ['Solar Flare',2,3900,2,23,'#972c53','#ff8b55'],
 ['Ghost Pine',0,5600,2,25,'#375163','#52ffbe'],
 ['Crown of Ash',1,8000,3,30,'#8f271f','#ffcc61'],
 ['Sovereign',0,10000,3,35,'#303349','#ffcd5c']
].map(([name,kit,price,tier,boost,body,trim],id)=>({name,kit,price,tier,boost,body,trim,id}));
function finishPower(id,i){let v=catalog[id];return v&&v.kit===i?1+v.boost/100:1}
function styleGun(v,root,block,tube){
 const body=std(v.body,{metalness:.42,roughness:.35}),trim=std(v.trim,{metalness:.6,roughness:.27,emissive:v.trim,emissiveIntensity:.12+v.tier*.09});
 for(const m of root.children){
  if(m.material===walnut||m.material===rubber)m.material=body;
  else if(m.material===brass)m.material=trim
 }
 const length=v.kit===5?.48:1.03;
 for(let j=0;j<=v.tier+1;j++){
  tube(trim,0,.022,-length*(.96-.05*j),.032,.013);
  if(v.kit<2)tube(trim,0,.132,-.235-j*.053,.052,.009)
 }
 for(let side of [-1,1]){
  block(trim,.048*side,-.023,-.35,.004,.008,.54);
  for(let k=0;k<5+v.tier;k++){
   const plate=block(trim,side*.049,-.063,-.16-k*.044,.005,.045,.009);plate.rotation.x=.54*side
  }
 }
 if(v.tier>=2){
  tube(body,0,.022,-length*1.05,.042,.117);
  for(let j=0;j<3;j++)tube(trim,0,.022,-length*1.05+.04*(j-1),.044,.007)
 }
 if(v.tier===3)for(let j=-1;j<=1;j++)block(trim,0,.192,-.42+j*.02,.026,j?.03:.05,.013).rotation.x=-.55*j
}
const outpost=window.lodge=(()=>{
 const dialog=$('outpost'),goods=$('goods'),search=$('findItem'),filter=$('rarity');
 const fmt=n=>n.toLocaleString('en-US');
 let mode,confirm=-1,previous='';
 function art(v){
  const pistol=v.kit===5,pump=v.kit===2;
  let bands=Array.from({length:2+v.tier},(_,i)=>'<path d="M'+(260-i*6)+' 34v10" stroke="'+v.trim+'" stroke-width="2"/>').join('');
  return `<svg aria-hidden="true" viewBox="0 0 320 92"><defs><linearGradient id="steel${v.id}" x2="0" y2="1"><stop stop-color="#a0a9ac"/><stop offset=".38" stop-color="#4a545c"/><stop offset=".65" stop-color="#1b222c"/><stop offset="1" stop-color="#434950"/></linearGradient></defs>
  <g transform="${pistol?'translate(-69 -6) scale(1.25)':'rotate(-5 160 45)'}" fill="url(#steel${v.id})" stroke="#10191c" stroke-width="1.2" stroke-linejoin="round">
  <path d="M144 35h147v8H144zM279 32h20v13h-20z"/>${bands}
  ${pistol?'':`<path fill="${v.body}" d="M16 36l66-1 21 6 28-4-3 17-36 1-23-8-49 23z"/><path d="M13 35h8l4 36-9 2z"/><path d="M30 43h43L31 57z" fill="#20272a"/><path stroke="${v.trim}" d="M27 62l44-17"/>`}
  <path d="M109 38h102l-6 15-50 2-6 12h-22l-2-9-21-2zM131 55l1 8h15l4-8Z" fill-rule="evenodd"/>
  <path d="M110 50l20 5-9 25-22-1z" fill="${v.body}"/><path d="M117 57l-9 18M123 58l-8 18" stroke="${v.trim}"/>
  ${pistol?'<rect x="130" y="32" width="32" height="26" rx="5"/><path d="M134 38h24m-24 6h24m-24 7h24" stroke="#151e26" stroke-width="3"/>':pump?'<path d="M188 43h87v7h-87z"/>':'<path d="M163 51h20l8 24-22 4z"/><path d="M169 53l5 20m2-20l5 19" stroke="#69767c"/><path d="M125 36V24h8v12m33 0V24h8v12M103 17h17l7 4h43l18-6h12v17h-12l-18-5h-43l-7 4h-17z"/><path d="M146 21v-6h11v6"/><path d="M109 18v12m83-14v15" stroke="'+v.trim+'" stroke-width="3"/>'}
  <path fill="${v.body}" d="M${pistol?166:190} 38h67l-9 15h-58z"/><path stroke="${v.trim}" stroke-width="2" d="M169 41h64m-53 3-4 7m12-7-4 7m12-7-4 7m12-7-4 7m12-7-4 7"/>
  <path fill="${v.trim}" d="M120 40l6 5-6 5-6-5z"/>${v.tier===3?'<path fill="#ffd36f" d="M138 33l-3-10 6 4 5-9 5 9 6-4-3 10z"/>':''}</g></svg>`
 }
 function update(){
  const bag=journal.bag(),book=journal.records(),shop=mode==='market';
  $('balance').textContent='◉ '+fmt(bag.balance)+' coins';
  const match=(name,t)=>(!filter.selectedIndex||filter.selectedIndex===t+1)&&name.toLowerCase().includes(search.value.trim().toLowerCase());
  goods.className=mode;
  if(mode==='supplies'){
   $('info').textContent='Field supplies · '+(bag.partner?'Partner hired':'One partner at a time');
   goods.innerHTML=support.cards(bag,confirm);
   $('shopHelp').textContent='Select twice to buy. Use H for a bandage or N for medicine. Touch players can tap the health shortcuts.';
   return
  }
  if(shop){
   $('info').textContent=bag.owned.length+' / '+catalog.length+' owned　·　'+(catalog[bag.active]?.name||'Standard loadout');
   const list=catalog.filter(v=>match(v.name+' '+weapons[v.kit][0],v.tier));
   goods.innerHTML=list.map(v=>{
    const active=bag.active===v.id,owned=bag.owned.includes(v.id),short=!owned&&bag.balance<v.price;
    return `<article style="--tone:${rankColors[v.tier]};--paint:${v.body}"><small>${ranks[v.tier]} <b>+${v.boost}% vs wildlife</b></small>${art(v)}<h3>${v.name}</h3><div>${weapons[v.kit][0]} · ${Math.round(weapons[v.kit][2]*finishPower(v.id,v.kit))} DMG${v.kit===2?' × 9':''}</div><button data-gun="${v.id}" ${short?'disabled':''}>${active?'Equipped · Remove':owned?'Equip':confirm===v.id?'Confirm · ◉ '+fmt(v.price):(short?'':'Buy · ')+'◉ '+fmt(v.price)}</button></article>`
   }).join('');
   $('shopHelp').textContent=playing&&(!safe(selfP())||mounted(selfP()))?'New selections equip on foot at camp or on your next hunt. Wildlife bonuses never apply to players.':'Select a price twice to buy and equip. Original weapons remain free.';
  }else{
   const collected=new Set(Object.keys(book).map(k=>Number(k.split('_')[0])));
   const rows=species.filter(s=>match(s.name,s.t)).sort((a,b)=>a.t-b.t||a.name.localeCompare(b.name));
   $('info').textContent=collected.size+' / '+species.length+' species banked　·　'+rows.length+' shown';
   goods.innerHTML='<table><thead><tr><th>Animal</th><th>Rank</th><th>XP</th><th>Coins</th><th>Points</th><th>Banked</th></tr></thead><tbody>'+rows.map(s=>{
    let n=[0,1,2,3].reduce((sum,g)=>sum+(book[s.id+'_'+g]||0),0);
    return `<tr><td>${s.name}</td><td style="color:${rankColors[s.t]}">${ranks[s.t]}</td><td>${s.pts}</td><td>◉ ${s.coins}</td><td>${s.pts}</td><td>${n||'—'}</td></tr>`
   }).join('')+'</tbody></table>';
   $('shopHelp').textContent='Wild young give 1 coin only. Adult XP and points bank at camp. Coats, live captures and carried tags raise the payout.';
   if(!rows.length)goods.innerHTML=''
  }
  if(!goods.innerHTML)goods.textContent='No matches. Try another rank or name.'
 }
 function select(which){
  mode=which;confirm=-1;search.value='';filter.selectedIndex=0;
  $('findItem').hidden=$('rarity').hidden=mode==='supplies';
  $('supplyTab').classList.toggle('selected',mode==='supplies');
  $('sectionName').textContent=mode==='supplies'?'Field supplies':mode==='market'?'Weapon market':'Field journal';
  $('atlas').classList.toggle('selected',mode==='journal');$('stock').classList.toggle('selected',mode==='market');
  update();goods.scrollTop=0
 }
 function open(which){
  if(playing){previous=panel;panel='market';clearInput();document.exitPointerLock?.();$('pad').hidden=true}
  select(which);dialog.showModal();$('exitShop').focus()
 }
 function exit(){
  dialog.close();
  if(playing){panel=previous;if(!panel)closePanel()}
 }
 goods.onclick=e=>{
  const supply=e.target.closest('[data-supply]');
  if(supply&&!supply.disabled){
   const id=supply.dataset.supply;
   if(confirm!==id){confirm=id;update();return}
   confirm=-1;journal.order(id);return
  }
  const use=e.target.closest('[data-dose]');
  if(use){support.use(use.dataset.dose);exit();return}
  const b=e.target.closest('[data-gun]');if(!b||b.disabled)return;
  const id=+b.dataset.gun,bag=journal.bag();
  if(!bag.owned.includes(id)&&confirm!==id){confirm=id;update();return}
  confirm=-1;journal.choose(bag.active===id?-1:id)
 };
 $('exitShop').onclick=exit;dialog.oncancel=e=>{e.preventDefault();exit()};
 $('supplyTab').onclick=()=>select('supplies');
 $('stock').onclick=()=>select('market');$('atlas').onclick=()=>select('journal');
 search.oninput=filter.onchange=()=>{confirm=-1;update();goods.scrollTop=0};
 return {open,exit,update}
})();
