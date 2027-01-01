// Career points are permanent. Live standings always start fresh in a new room.
const journal=(()=>{
 const config={
  apiKey:"AIzaSyAN0nKWNLm4t1DtK_c74L7OP53-ETlxfyE",
  authDomain:"ridgeline-hunting.firebaseapp.com",projectId:"ridgeline-hunting",
  storageBucket:"ridgeline-hunting.firebasestorage.app",messagingSenderId:"785407587230",
  appId:"1:785407587230:web:dcb2793052db8c357a5c8f"
 };
 const blank=()=>({name:'Hunter',kit:0,points:0,book:{},deaths:0});
 const jobs=[['First return',100,(_,n)=>n>=1],['Trail survey',250,b=>new Set(Object.keys(b).map(k=>k.split('_')[0])).size>=3],['Most Wanted · Elk',500,b=>Object.keys(b).some(k=>k.startsWith('8_'))],['Rare coat',750,b=>Object.keys(b).some(k=>/_[23]$/.test(k))]];
 function trophies(d){return Object.fromEntries(Object.entries(d.book).filter(([key])=>/^\d+_[0-3]$/.test(key)))}
 function stats(d){
  d={...d,book:trophies(d)};
  const count=Object.values(d.book).reduce((a,b)=>a+b,0);
  const done=jobs.filter(j=>j[2](d.book,count)),xp=d.points+done.reduce((n,j)=>n+j[1],0);
  const level=1+Math.floor(Math.sqrt(xp/200));
  return {count,done,xp,level,title:['Scout','Tracker','Ranger','Warden','Legend'][Math.min(4,Math.floor((level-1)/4))]}
 }
 const uid=()=>crypto.getRandomValues(new Uint32Array(4)).join('-');
 let auth,api,db,fs,profile,last,available=true,notice='',requested;
 function account(id){
  const key='ridgeline.v1.'+id;
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{available=false}
  return {id,key,busy:false,...(data||{base:blank(),queue:[],guestId:uid()})}
 }
 function store(a){
  const {base,queue,guestId}=a;
  try{localStorage.setItem(a.key,JSON.stringify({base,queue,guestId}))}catch{available=false}
 }
 function apply(d,v){
  d.points+=v.points;d.deaths+=v.deaths;
  for(const [k,n] of Object.entries(v.book))d.book[k]=(d.book[k]||0)+n;
  // The existing book map holds species records and a separate inventory.
  const bag=d.book.market??={balance:0,owned:[],active:-1};
  bag.balance+=v.coins||0;
  const stage=d.book.firstHunt||0;
  if(v.lesson>stage){
   bag.balance+=lessons.payout[v.lesson]-lessons.payout[stage];
   d.book.firstHunt=v.lesson
  }
  if(v.select!==undefined){
   const item=catalog[v.select];
   if(item&&!bag.owned.includes(v.select)){
    if(bag.balance<item.price)return d;
    bag.balance-=item.price;bag.owned.push(v.select)
   }
   bag.active=item?v.select:-1
  }
  if(v.deaths>0)bag.partner=0;
  if(v.order){
   const item=support.items.find(s=>s.id===v.order);
   if(item&&bag.balance>=item.price&&(!item.contract||!bag.partner)){
    bag.balance-=item.price;bag[item.id]=(bag[item.id]||0)+(item.uses||1)
   }
  }
  if(v.used)for(const id of ['wrap','med'])bag[id]=Math.max(0,(bag[id]||0)-(v.used[id]||0));
  if(v.care){reserve.apply(bag,v.care)}else if(v.legend){
   const record=d.book.legends??={seen:[],target:-1};
   if(v.legend.seen!==undefined&&!record.seen.includes(v.legend.seen))record.seen.push(v.legend.seen);
   if(v.legend.target!==undefined)record.target=v.legend.target;
  }else if(!v.order&&!v.used){d.name=v.name;d.kit=v.kit}
  return d
 }
 function current(a=profile){return a.queue.reduce(apply,structuredClone(a.base))}
 let inventory={},pendingKit=null,lesson=0,legendData;
 function display(reset=false){
  const d=current(),s=stats(d),guest=profile.id==='guest';
  legendData=d.book.legends||{seen:[],target:-1};lesson=d.book.firstHunt||0;inventory=d.book.market||{balance:0,owned:[],active:-1};
  $('purse').textContent=inventory.balance.toLocaleString('en-US');
  $('wallet').textContent='◉ '+$('purse').textContent;
  if(playing&&selfP()&&selfP().finish!==inventory.active)command('finish',inventory.active);
  if($('outpost').open)outpost.update();
  if(reset){$('name').value=d.name;$('kit').value=d.kit}
  $('login').textContent=guest?'Sign in with Google':'Sign out';
  $('rank').textContent=s.title+' · Lv '+s.level+' · '+s.xp+' XP';
  $('syncState').textContent=(guest?'Guest · device only':d.name+' · '+(profile.status||'Connecting…'))+(!available?' · Device storage unavailable':'')+(notice?' · '+notice:'');
  $('ledger').textContent='Journal · '+d.points+' pts · '+s.count+' trophies';
  $('entries').textContent=['First hunt · '+lessons.payout[lesson]+' / 100 bonus coins','Hunter ID · '+(guest?profile.guestId:profile.id),'Deaths · '+d.deaths,'','CONTRACTS   /   '+s.done.length+' of '+jobs.length,
   ...jobs.map(j=>(s.done.includes(j)?'✓ ':'○ ')+j[0]+'   +'+j[1]+' XP'),
   'Bank 1 trophy, 3 species, an elk or a rare coat. Each extra carried tag adds 10% to the next harvest, up to 50%.',
   '','COLLECTION',...Object.entries(trophies(d)).map(([key,n])=>{let [i,g]=key.split('_');return (species[i]?.name||'Wildlife')+' · '+['Common','Gold','Melanistic','Albino'][g]+' × '+n})].join('\n')
 }
 // Retry each pending change with the same ID, including after a dropped acknowledgment.
 async function sync(a){
  if(!db||a.busy||a.id==='guest'||auth.currentUser?.uid!==a.id)return;
  a.busy=true;
  try{
   const ref=fs.doc(db,'hunters',a.id);
   if(!a.queue.length){
    const snap=await fs.getDocFromServer(ref);
    if(snap.exists())a.base=snap.data();
   }
   while(a.queue.length){
    const batch=a.queue.slice(0,16);
    a.base=await fs.runTransaction(db,async tx=>{
     const snap=await tx.get(ref),d=snap.exists()?snap.data():blank();
     const refs=batch.map(v=>fs.doc(ref,'receipts',v.id));
     const seen=await Promise.all(refs.map(r=>tx.get(r)));
     batch.forEach((v,i)=>{if(!seen[i].exists()){apply(d,v);tx.set(refs[i],{saved:true})}});
     tx.set(ref,d);return d
    });
    a.queue.splice(0,batch.length);store(a)
   }
   a.status='Cloud synced';store(a)
  }catch(e){a.status='Local only · cloud unavailable ('+(e.code||'offline')+')'}
  finally{a.busy=false;if(profile===a)display(!playing&&!session&&document.activeElement!==$('name'))}
 }
 function change(v){
  if(profile.id==='guest')apply(profile.base,v);
  else{profile.queue.push({...v,id:uid()});profile.status='Save pending'}
  store(profile);display();sync(profile)
 }
 function prefs(){
  let d=current();
  if(d.name!==username()||d.kit!==primary())change({...blank(),name:username(),kit:primary()})
 }
 function begin(){
  pendingKit=null;support.begin(selfP());lessons.begin();prefs();const p=selfP();last={earned:p.earned||0,points:p.bank,deaths:p.deaths||0,book:{...p.book},kit:p.primary};
 }
 function track(){
  const p=selfP();if(!p||!last)return;
  support.settle(p,change,blank);
  if(pendingKit!==null&&safe(p)&&!mounted(p)){
   const chosen=pendingKit;pendingKit=null;command('equip',chosen)
  }
  const deaths=p.deaths||0;
  if((p.lesson||0)<=lesson&&last.earned===(p.earned||0)&&last.points===p.bank&&last.deaths===deaths&&last.kit===p.primary)return;
  const book={};
  for(const [k,n] of Object.entries(p.book||{})){
   let delta=n-(last.book[k]||0);if(delta>0&&/^\d{1,3}_[0-3]$/.test(k)&&species[k.split('_')[0]])book[k]=delta
  }
  const before=stats(current()),prior=lesson;
  change({lesson:p.lesson||0,coins:Math.max(0,(p.earned||0)-last.earned),points:Math.max(0,p.bank-last.points),deaths:Math.max(0,deaths-last.deaths),book,name:username(),kit:pendingKit??p.primary??primary()});
  last={earned:p.earned||0,points:p.bank,deaths,book:{...p.book},kit:p.primary};
  const after=stats(current());if(lesson>prior)lessons.reward(prior,lesson);
  if(after.done.length>before.done.length)note('Contract complete · +'+(after.xp-before.xp)+' XP · '+after.title+' Lv '+after.level,4)
 }
 function select(id){
  if(playing||session){requested=id;return}
  if(profile?.id===id)return;
  profile=account(id);notice='';display(true);sync(profile)
 }
 select('guest');
 for(const id of ['name','kit'])$(id).addEventListener('change',prefs);
 $('login').onclick=async()=>{
  if(session){notice='Leave the room to change profile';display();return}
  if(!api){notice='Google unavailable · check your connection';display();return}
  try{
   $('login').disabled=true;notice='';
   if(auth.currentUser)await api.signOut(auth);
   else await api.signInWithPopup(auth,new api.GoogleAuthProvider())
  }catch(e){notice=e.code||'Sign-in failed';display()}
  finally{$('login').disabled=false}
 };
 const base='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
 async function connect(){
  try{
   const [app,authSDK,fire]=await Promise.all(['app','auth','firestore'].map(n=>import(base+n+'.js')));
   const instance=app.initializeApp(config);
   auth=authSDK.getAuth(instance);fs=fire;db=fs.getFirestore(instance);api=authSDK;
   api.onAuthStateChanged(auth,user=>{notice='';select(user?.uid||'guest');display()});
   notice='';display()
  }catch{notice='Google offline · retrying';display();setTimeout(connect,30000)}
 }
 connect();
 setInterval(()=>{if(requested&&!playing&&!session){select(requested);requested=null}},500);
 setInterval(()=>{if(profile.queue.length||profile.status?.startsWith('Local'))sync(profile)},60000);
 window.addEventListener('online',()=>sync(profile));
 function choose(select){
  const item=catalog[select];
  if(item&&!inventory.owned.includes(select)&&inventory.balance<item.price)return;
  const kit=item?.kit??primary();
  $('kit').value=kit;
  change({...blank(),name:username(),kit,select});
  pendingKit=null;
  if(playing&&item){
   if(safe(selfP())&&!mounted(selfP()))command('equip',kit);
   else pendingKit=kit
  }
 }
 return {begin,track,care:care=>change({...blank(),care}),order:order=>change({...blank(),order}),legends:()=>legendData,logLegend:legend=>change({...blank(),legend}),stage:()=>lesson,refresh:()=>display(true),choose,bag:()=>inventory,records:()=>trophies(current())}
})();
