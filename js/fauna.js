// Each row specifies tier, anatomy, shoulder scale, coat, pace, vitality and value
const species=[];
function family(t,f,h,c,v,hp,pts,names){
 names.split('|').forEach((name,j)=>{let id=species.length,k=.9+((id*17)%23)/110;
 species.push({name,t,f,h:h*k,c:C(c).offsetHSL((j%5)*.009,0,(j%4)*.034),v:v*(1.13-.12*k-j*.018),hp:Math.round(hp*k)+j,pts:Math.round(pts*k)+id,id})})}
family(0,'stag',1.24,0x965229,9,74,65,'Red deer|Mule deer|White-tailed deer|Sika deer|Chital|Sambar|Fallow deer|Roe deer')
family(0,'stag',1.66,0x794b2b,10,129,118,'Elk|Barasingha|Reindeer|Caribou')
family(0,'moose',2,0x4c3021,8,190,180,'Moose|Irish elk')
family(0,'horn',1.19,0xb7803d,13,72,85,'Impala|Springbok|Blackbuck|Pronghorn|Kudu|Oryx|Eland|Gazelle|Saiga|Nyala')
family(0,'ox',1.75,0x513725,8,210,190,'Bison|Gaur|Yak|Water buffalo|Cape buffalo|Musk ox')
family(0,'boar',.84,0x5e4130,7,88,70,'Wild boar|Warthog|Peccary')
family(0,'stripe',1.44,0xe1d9bc,12,104,100,'Plains zebra|Mountain zebra')
family(0,'tower',2.7,0xd99f4a,10,210,230,'Giraffe|Reticulated giraffe')
family(0,'trunk',3,0x807771,7,380,330,'African elephant|Asian elephant')
family(0,'rhino',1.8,0x797670,10,320,300,'White rhino|Black rhino')
family(0,'hare',.39,0x957653,7,21,30,'Rabbit|Snowshoe hare|Jackrabbit')
family(0,'goat',.96,0xb7a081,9,78,82,'Ibex|Bighorn sheep|Markhor|Chamois')
family(1,'wolf',.9,0x635c53,10,90,120,'Gray wolf|Red wolf|Coyote|Dhole|Dingo|Jackal|African wild dog')
family(1,'wolf',.56,0xb65324,10,42,63,'Red fox|Swift fox|Kit fox')
family(1,'bear',1.54,0x4a3023,8,245,285,'Grizzly bear|Black bear|Kodiak bear|Sloth bear|Sun bear')
family(1,'bear',1.62,0xe3dfcd,8,286,340,'Polar bear')
family(1,'mane',1.23,0xc58e49,11,166,225,'African lion|Asiatic lion')
family(1,'tiger',1.12,0xd77826,12,174,242,'Bengal tiger|Siberian tiger|Sumatran tiger')
family(1,'spots',.87,0xc79648,13,113,172,'Jaguar|Leopard|Cheetah|Clouded leopard|Serval|Ocelot')
family(1,'cat',.82,0x98745a,11,97,145,'Cougar|Caracal|Lynx|Bobcat')
family(1,'cat',.92,0x201f23,12,132,192,'Black panther')
family(1,'hyena',.89,0x846037,9,99,134,'Spotted hyena|Brown hyena|Striped hyena')
family(1,'lizard',.64,0x4b5733,6,138,160,'Nile crocodile|Alligator|Saltwater crocodile|Komodo dragon|Black caiman')
family(2,'trunk',3.55,0x593927,8,540,670,'Woolly mammoth|Mastodon')
family(2,'saber',1.36,0xae7839,12,252,413,'Sabertooth tiger|Homotherium')
family(2,'wolf',1.47,0x393740,12,230,350,'Dire wolf|Borophagus')
family(2,'rex',1.48,0x59683d,14,185,362,'Velociraptor|Deinonychus|Utahraptor')
family(2,'frill',2.6,0x936443,8,468,557,'Triceratops|Styracosaurus')
family(2,'rex',3.7,0x60523a,11,660,860,'T-Rex|Allosaurus|Giganotosaurus')
family(2,'plate',2.7,0x617145,6,470,570,'Stegosaurus|Ankylosaurus')
family(2,'bear',2.1,0x634630,9,341,453,'Cave bear')
;[['Golden Stag','stag',0xffb819],['Shadow Fenrir','wolf',0x7842cd],['Frost Wyvern','wing',0x53cdff],['Behemoth','ox',0xd94729],['Spirit Bear','bear',0x4bffd4],['Wendigo','moose',0xc6d4df],['Ember Drake','wing',0xff6320],['Moon Panther','cat',0x5150fe],['Jade Leviathan','lizard',0x34ff74],['Sun Griffin','wing',0xffcb64],['Ash Tusk','trunk',0xe56c37]].forEach(([n,f,c],i)=>family(3,f,2.3+i*.12,c,10,610+i*26,1400+i*110,n));
family(0,'hippo',1.63,0x735758,8.7,310,282,'Hippo')
for(let s of species)s.defensive=(s.t===0||s.t===2)&&['trunk','rhino','hippo','ox','moose','tower','frill','plate'].includes(s.f);
const tiers=[0,1,2,3].map(t=>species.filter(s=>s.t===t)),tips=instances(cone,std(0xffffff),3200),ivory=C(0xf6daa1),up=V(0,1,0);
const animalParts=[tips];
bake('fur',2);bake('skin',2);
let haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=128;
let hc=haloCanvas.getContext('2d'),gradient=hc.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'#ffffffff');gradient.addColorStop(1,'#ffffff00');hc.fillStyle=gradient;hc.fillRect(0,0,128,128);
const glowTex=new T.CanvasTexture(haloCanvas),halos=[];
function bossHalo(a,s){let H=s.h,col=s.c; if(s.t===3){let o=halos.find(o=>!o.visible);if(!o){o=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.54}));scene.add(o);halos.push(o)}o.visible=true;o.material.color.copy(col);o.position.set(a.x,a.y+H,a.z);o.scale.setScalar(H*(3+.3*sin(time*3)))}
}

function animal(a,d){
 wildlife.show(a,d)
}
