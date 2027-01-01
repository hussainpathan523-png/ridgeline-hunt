// Region markers are drawn from the same height map and pools as populateWild.
const huntBoard=(()=>{
 const list=tiers[3],board={x:4,z:0},dlg=$('legends'),hint=$('legendHint');
 const zones={F:'Pine forest',G:'Grassland',A:'Alpine',M:'Marsh',S:'Snow belt'};
 const leads=[
  [1350,-320,'Watch the openings between the pines for a flash of gold.'],
  [-540,-1350,'Scan the ridgeline for a dark silhouette. Leave room to dodge a charge.'],
  [240,-1670,'Search above the snow line. Look across the slopes from a nearby crest.'],
  [-1460,180,'Search the open plains. Avoid crossing its path at close range.'],
  [-980,-1490,'Follow the edge of the snowfield and watch for a pale green glow.'],
  [1650,210,'Look for forked antlers between the eastern pines.'],
  [1840,-510,'Check the rocky slopes for ember-red scales.'],
  [910,-1190,'Search the pine forest. Keep a clear route back down the slope.'],
  [260,1520,'Follow the shallow banks. Search the narrow strips of dry land above the water.'],
  [1350,-990,'Scan the high ground for a golden crest above the rocks.'],
  [-1270,670,'Look across the grass for curved tusks. Keep your distance when it winds up.']
 ];
 const fmt=n=>n.toLocaleString('en-US');
 const compass=['N','NE','E','SE','S','SW','W','NW'];
 const heading=(p,a)=>compass[(8+Math.round(Math.atan2(a.x-p.x,p.z-a.z)*4/pi))%8];
 function region(s,i){
  const [x0,z0]=leads[i];let best=null,score=-Infinity;
  for(let z=-1830;z<=1830;z+=60)for(let x=-1830;x<=1830;x+=60){
   if(hypot(x,z)<1300||!habitats.fits(s,x,z)||getTerrainNormal(x,z).y<gradeLimit)continue;
   let weight=-hypot(x-x0,z-z0);
   for(let k=0;k<12;k++){
    const a=x+105*sin(k*tau/12),b=z+105*cos(k*tau/12);
    if(habitats.fits(s,a,b)&&getTerrainNormal(a,b).y>=gradeLimit)weight+=30
   }
   if(weight>score){score=weight;best={x,z,zone:zones[habitats.zone(x,z)]}}
  }
  return best
 }
 const ranges=list.map(region);
 const art=new Image(),path='./assets/legends.webp';
 const cols=4,rows=3;
 function portrait(c,i,x,y,w,h){
  if(!art.naturalWidth)return;
  const sw=art.naturalWidth/cols,sh=art.naturalHeight/rows;
  c.drawImage(art,(i%cols+.025)*sw,(floor(i/cols)+.025)*sh,.95*sw,.95*sh,x,y,w,h)
 }
 const timber=new T.Group();timber.position.set(4,10,0);scene.add(timber);
 const cedar=std(0x965c32,bake('bark',2)),iron=std(0x29312f,{metalness:.45}),edge=std(0x60351c,bake('bark',2));
 function beam(mat,x,y,z,w,h,d,rot=0){piece(timber,box,mat,x,y,z,w,h,d,0,0,rot)}
 for(const j of [-1,1]){
  beam(wood,j*1.34,1.5,0,.2,3.04,.24);
  beam(iron,j*1.34,.29,0,.225,.52,.269);
  beam(iron,j*1.34,2.8,0,.222,.12,.268);
  beam(cedar,j*1.04,.72,0,.11,.87,.14,-j*.8)
 }
 for(let k=0;k<8;k++)beam(k%2?edge:wood,0,1.03+k*.229,-.012,2.55,.225,.149);
 for(const y of [.89,2.8])beam(cedar,0,y,.077,3.01,.112,.18);
 for(let j of [-1,1]){
  beam(wood,.77*j,3.06,.008,1.68,.15,.63,-j*.17);
  beam(iron,.77*j,3.151,.008,1.72,.046,.686,-j*.17);
  for(const y of [.91,2.79])piece(timber,cyl,iron,1.35*j,y,.179,.037,.049,.037,pi/2)
 }
 bundle(timber);
 const sheet=document.createElement('canvas');sheet.width=1536;sheet.height=1080;
 const g=sheet.getContext('2d'),map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const face=mesh(new T.PlaneGeometry(2.47,1.762),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.35,toneMapped:false}),timber,0,1.85,.13);
 face.castShadow=false;
 function paint(){
  g.clearRect(0,0,1536,1080);g.textAlign='center';g.fillStyle='#18312c';g.fillRect(0,0,1536,155);
  g.fillStyle='#f3c87b';g.font='900 78px Georgia';g.fillText('LEGENDARY HUNTS',768,106);
  for(let i=0;i<11;i++){
   g.save();g.translate(i<6?130+i*255:258+(i-6)*255,i<6?396:838);g.rotate(.044*sin(i*41));
   g.shadowBlur=12;g.shadowOffsetY=7;g.shadowColor='#120907';g.fillStyle='#e1c594';g.fillRect(-117,-192,234,382);g.shadowColor='transparent';
   g.fillStyle='#47271b';g.font='bold 30px Georgia';g.fillText('WANTED',0,-144);
   portrait(g,i,-110,-130,220,220);g.font='bold 27px Georgia';g.fillText(list[i].name,0,124,220);
   g.font='bold 20px monospace';g.fillText(list[i].coins+' COINS',0,161);g.fillStyle='#802d17';g.beginPath();g.arc(0,-184,10,0,tau);g.fill();g.restore()
  }
  map.needsUpdate=true
 }
 paint();art.onload=paint;art.src=path;
 let selected=0,waypoint=null,previous=-1,openAtCamp=false;
 function near(p){return !mounted(p)&&dist(p,board)<4.6}
 const index=()=>list.findIndex(s=>s.id===journal.legends().target);
 function status(s,records){
  const n=[0,1,2,3].reduce((v,k)=>v+(records[s.id+'_'+k]||0),0);
  return n?'Banked × '+n:journal.legends().seen.includes(s.id)?'Discovered':'Undiscovered'
 }
 function imageStyle(i){return 'background-position:'+(i%cols)*100/(cols-1)+'% '+floor(i/cols)*100/(rows-1)+'%'}
 function refresh(){
  const records=journal.records(),states=list.map(s=>status(s,records)),i=selected,s=list[i],a=ranges[i],tracked=index();
  $('legendCount').textContent=states.filter(v=>v.startsWith('Banked')).length+' / 11 banked';
  const nav=$('posters');
  if(!nav.children.length)nav.innerHTML=list.map((item,n)=>'<button data-idx="'+n+'"><span style="'+imageStyle(n)+'"></span><div>'+item.name+'<small></small></div></button>').join('');
  Array.from(nav.children).forEach((button,n)=>{
   button.setAttribute('aria-pressed',n===i?'true':'false');
   button.querySelector('small').textContent=n===tracked?'◆ Tracking':states[n]
  });
  $('lgArt').style.cssText=imageStyle(i);
  $('lgStatus').textContent=states[i];
  const rating=s.hp>=9000?5:s.hp>=7900?4:3;
  $('lgDanger').textContent='Danger '+rating+'/5　 ·　 '+fmt(s.hp)+' HP';
  $('lgName').textContent=s.name;
  $('lgHabitat').textContent=a?a.zone+'  ·  '+heading(board,a)+'  ·  '+fmt(Math.round(dist(board,a)))+' m from camp':'Range unknown';
  $('lgClue').textContent=leads[i][2];
  $('lgPay').innerHTML='<div>Coins<b>◉ '+s.coins+'</b></div><div>XP<b>'+fmt(s.pts)+'</b></div><div>Points<b>'+fmt(s.pts)+'</b></div>';
  $('lgTrack').disabled=!a||(!openAtCamp&&tracked!==i);
  $('lgTrack').textContent=tracked===i?'Stop tracking':!openAtCamp?'Choose at the camp board':tracked>=0?'Switch territory':'Track territory  →';
 }
 function step(delta){selected=(selected+delta+list.length)%list.length;refresh();$('posters').children[selected].scrollIntoView({block:'nearest',inline:'nearest'})}
 function open(){
  if(!playing||panel||dlg.open)return;
  openAtCamp=near(selfP());panel='legends';clearInput();document.exitPointerLock?.();$('pad').hidden=true;
  selected=Math.max(0,index());refresh();dlg.showModal();$('legendClose').focus();step(0)
 }
 function close(resume=true){
  dlg.close();if(playing&&resume)closePanel();else panel=''
 }
 $('posters').onclick=e=>{const b=e.target.closest('button');if(b){selected=+b.dataset.idx;refresh()}};
 $('lgTrack').onclick=()=>{
  const stop=index()===selected;
  if(!stop&&!near(selfP()))return;
  journal.logLegend({target:stop?-1:list[selected].id});close();
  note(stop?'Tracking stopped':list[selected].name+' · Search the marked territory',4)
 };
 $('lgScores').onclick=()=>{close(false);show('scores')};
 $('legendClose').onclick=()=>close();dlg.oncancel=e=>{e.preventDefault();close()};
 hint.onclick=open;
 function hud(p){
  const i=index(),a=ranges[i],local=near(p);
  if(i!==previous){previous=i;waypoint=a}
  let seen=null;
  for(const beast of animals){
   if(species[beast.s].t!==3||dist(p,beast)>95)continue;
   if(!journal.legends().seen.includes(beast.s)&&sight(p,beast))journal.logLegend({seen:beast.s});
   if(list[i]?.id===beast.s)seen=beast
  }
  hint.hidden=!!panel||ads||(!a&&!safe(p));
  if(hint.hidden)return;
  const key=touch?'Tap':'L',label=key+' · Legendary hunts';
  if(!a){hint.textContent=local?label:label+'　'+heading(p,board)+' '+Math.ceil(dist(p,board))+' m';return}
  const d=dist(p,a),relative=wrapped(bearing(p,a)-p.yaw-(mounted(p)?fleet[p.ride].yaw:0)-pi);
  const icon=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(-relative*4/pi)+8)%8];
  const tip=seen?(seen.state==='down'?'Down · harvest':'Nearby'):d<165?'Search '+a.zone.toLowerCase():icon+' '+Math.ceil(d)+' m';
  hint.textContent=key+' · '+list[i].name+'　'+tip
 }
 function radar(c,p,point){
  if(!waypoint)return;
  const [x,y]=point(waypoint),k=min(1,79/(hypot(x,y)||1));
  c.save();c.translate(x*k,y*k);c.strokeStyle='#92ffde';c.fillStyle='#2bb58b55';c.lineWidth=2;
  c.beginPath();c.arc(0,0,dist(p,waypoint)<165?17:10,0,tau);c.fill();c.stroke();
  c.rotate(pi/4);c.fillStyle='#92ffde';c.fillRect(-4,-4,8,8);c.restore()
 }
 return {open,close,step,hud,radar,ranges}
})();
