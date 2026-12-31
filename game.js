
const $=id=>document.getElementById(id);
// BOOT FIX: register the deploy tap immediately; queue it until the 3D scene is ready.
let gameBootReady=false,deployQueued=false;
const deployButton=$('start');
if(deployButton){deployButton.addEventListener('click',()=>{if(gameBootReady&&typeof begin==='function'){begin();}else{deployQueued=true;deployButton.innerHTML='<span>…</span> ĐANG KHỞI ĐỘNG';deployButton.style.opacity='.8';}});}
// UPDATE 38 — TACTICAL COMMAND: selectable mission difficulty and adaptive threat scaling.
let missionDifficulty='OPERATOR';
const difficultyProfiles={RECRUIT:{label:'TÂN BINH',hp:.78,speed:.88,count:.82,reward:.85,info:'Dễ tiếp cận · áp lực thấp'},OPERATOR:{label:'ĐẶC NHIỆM',hp:1,speed:1,count:1,reward:1,info:'Cân bằng · phần thưởng tiêu chuẩn'},NIGHTMARE:{label:'ÁC MỘNG',hp:1.38,speed:1.16,count:1.28,reward:1.45,info:'Khó nhất · phần thưởng +45%'}};
// UPDATE 36 — persistent operator dossier: score, wave, lifetime eliminations and best streak.
const RECORD_KEY='neonZombieOps.records.v2';
function readRecords(){try{const v=JSON.parse(localStorage.getItem(RECORD_KEY)||localStorage.getItem('neonZombieOps.records.v1')||'{}');return {score:Number.isFinite(v.score)?Math.max(0,v.score):0,wave:Number.isFinite(v.wave)?Math.max(1,v.wave):1,totalKills:Number.isFinite(v.totalKills)?Math.max(0,v.totalKills):0,bestStreak:Number.isFinite(v.bestStreak)?Math.max(0,v.bestStreak):0,medals:Array.isArray(v.medals)?v.medals.filter(x=>typeof x==='string'):[]};}catch{return {score:0,wave:1,totalKills:0,bestStreak:0,medals:[]};}}
let operatorRecords=readRecords();
const careerMedals=[['FIRST BLOOD',10,'kills'],['HUNTER',50,'kills'],['EXTERMINATOR',150,'kills'],['LEGEND',500,'kills'],['SURVIVOR',5,'wave'],['VETERAN',10,'wave'],['TITAN SLAYER',20,'wave'],['CHAIN MASTER',10,'streak'],['UNSTOPPABLE',20,'streak']];
function checkCareerMedals(){for(const [name,target,kind] of careerMedals){const value=kind==='kills'?operatorRecords.totalKills:kind==='wave'?operatorRecords.wave:operatorRecords.bestStreak;if(value>=target&&!operatorRecords.medals.includes(name)){operatorRecords.medals.push(name);showToast('HUY HIỆU MỚI: '+name);saveOperatorRecords();}}}
function saveOperatorRecords(){try{localStorage.setItem(RECORD_KEY,JSON.stringify(operatorRecords));}catch{ /* Private browsing may block storage; gameplay continues. */ }}
let THREE;
try {
  THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
} catch (primaryError) {
  try {
    THREE = await import('https://unpkg.com/three@0.160.0/build/three.module.js');
  } catch (fallbackError) {
    throw new Error('Không tải được thư viện 3D từ hai máy chủ. Hãy kiểm tra mạng hoặc thử lại. Chi tiết: ' + (fallbackError.message || fallbackError));
  }
}

const scene=new THREE.Scene();scene.background=new THREE.Color(0x8295a0);scene.fog=new THREE.Fog(0x8295a0,115,560);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,900);
const isTouchDevice=('ontouchstart' in window)||navigator.maxTouchPoints>0;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({antialias:!isTouchDevice,powerPreference:'high-performance'});
} catch (webglError) {
  throw new Error('Trình duyệt không khởi tạo được WebGL để chạy game 3D. Hãy mở bằng Safari/Chrome mới nhất và bật JavaScript. Chi tiết: ' + (webglError.message || webglError));
}
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,isTouchDevice?1.0:1.35));renderer.shadowMap.enabled=!isTouchDevice;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.info.autoReset=true;document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9e8f0,0x303b36,1.5));
const sun=new THREE.DirectionalLight(0xffe1b4,2.8);sun.position.set(-90,140,70);sun.castShadow=true;sun.shadow.mapSize.set(isTouchDevice?512:1536,isTouchDevice?512:1536);sun.shadow.camera.left=-180;sun.shadow.camera.right=180;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180;scene.add(sun);
const fill=new THREE.DirectionalLight(0x86b7d7,.85);fill.position.set(80,45,-80);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffb36a,.65);rim.position.set(15,22,95);scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff,.18));
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),mat(0x59645d));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const road=mat(0x303b40,.95);function cube(w,h,d,x,y,z,m){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
for(let i=-2;i<=2;i++){cube(13,.06,1100,i*100,.04,0,road);cube(1100,.06,13,0,.04,i*100,road);for(let z=-520;z<520;z+=24)cube(.18,.08,7,i*100,.09,z,mat(0xd1b777));}
const buildingM=[mat(0x7a8586),mat(0x697a80),mat(0x8c8170),mat(0x52636b)];
// UPDATE 33: three selectable battlefield environments (same gameplay footprint, lightweight material swaps).
let activeMap='CITY';
const mapThemes={CITY:{label:'THÀNH PHỐ',sky:0x8295a0,fog:0x8295a0,ground:0x59645d,road:0x303b40,buildings:[0x7a8586,0x697a80,0x8c8170,0x52636b]},MILITARY:{label:'CĂN CỨ QUÂN SỰ',sky:0x66766a,fog:0x66766a,ground:0x414b3b,road:0x252d2a,buildings:[0x59634d,0x465344,0x77765d,0x3b4942]},LAB:{label:'PHÒNG THÍ NGHIỆM',sky:0x668b9b,fog:0x668b9b,ground:0x344b55,road:0x1d3039,buildings:[0x5d8490,0x476b78,0x7897a0,0x344e5b]}};
// UPDATE 34: distinct lightweight landmarks for each battlefield.
let mapLandmarks=new THREE.Group();scene.add(mapLandmarks);
function rebuildMapLandmarks(name){
  scene.remove(mapLandmarks);mapLandmarks.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose();}});
  mapLandmarks=new THREE.Group();scene.add(mapLandmarks);
  const add=(geo,material,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.rotation.y=ry;mapLandmarks.add(o);return o;};
  if(name==='MILITARY'){const sand=mat(0x8a7954,.98),steel=mat(0x35433f,.7,.55),warning=mat(0xd4a83b,.7,.25);for(let i=0;i<18;i++){const a=i*Math.PI/9,r=115+(i%3)*19,x=Math.cos(a)*r,z=Math.sin(a)*r;add(new THREE.BoxGeometry(8,2.4,2.2),sand,x,1.2,z,-a);add(new THREE.BoxGeometry(8.2,.16,2.25),warning,x,2.45,z,-a);}for(let i=0;i<6;i++){const x=-65+i*26;add(new THREE.BoxGeometry(1.2,9,1.2),steel,x,4.5,-145);add(new THREE.BoxGeometry(14,1.1,1.1),steel,x,8.5,-145);}}
  else if(name==='LAB'){const glass=new THREE.MeshStandardMaterial({color:0x4ab9d1,metalness:.35,roughness:.18,transparent:true,opacity:.42,emissive:0x073b50,emissiveIntensity:.55}),frame=mat(0x9bb7c0,.42,.72),glow=new THREE.MeshStandardMaterial({color:0x48f0ff,emissive:0x0a9aaa,emissiveIntensity:1.7});for(let i=0;i<12;i++){const a=i*Math.PI/6,r=132,x=Math.cos(a)*r,z=Math.sin(a)*r;add(new THREE.CylinderGeometry(3.3,3.3,9,12),glass,x,4.5,z);add(new THREE.TorusGeometry(3.45,.12,6,18),frame,x,1.4,z);add(new THREE.TorusGeometry(3.45,.12,6,18),glow,x,7.3,z);}for(let i=0;i<8;i++){const x=(i-3.5)*18;add(new THREE.BoxGeometry(7,5,7),frame,x,2.5,-170);add(new THREE.BoxGeometry(5.8,3.8,5.8),glass,x,2.7,-170);}}
  else {const concrete=mat(0x666b70,.95),neon=new THREE.MeshStandardMaterial({color:0xff784d,emissive:0x8c2815,emissiveIntensity:.65});for(let i=0;i<20;i++){const a=i*Math.PI/10,r=145+(i%4)*12,x=Math.cos(a)*r,z=Math.sin(a)*r;add(new THREE.BoxGeometry(5,1.8,3),concrete,x,.9,z,-a);if(i%2===0)add(new THREE.BoxGeometry(4,.08,3.1),neon,x,1.84,z,-a);}for(let i=0;i<9;i++){const x=-100+i*25;add(new THREE.BoxGeometry(10,6,1.1),concrete,x,3,-190);add(new THREE.BoxGeometry(8,.15,1.2),neon,x,5.9,-190);}}
}
function setMapTheme(name){const t=mapThemes[name]||mapThemes.CITY;activeMap=name;rebuildMapLandmarks(name);scene.background.setHex(t.sky);scene.fog=new THREE.Fog(t.fog,115,560);ground.material.color.setHex(t.ground);road.color.setHex(t.road);buildingM.forEach((m,i)=>m.color.setHex(t.buildings[i]));const tag=$('mapName');if(tag)tag.textContent=t.label;const wave=$('wave');if(wave)wave.textContent='KHU VỰC: '+t.label+' — SẴN SÀNG TRIỂN KHAI';}

for(let i=0;i<72;i++){let x=(Math.random()-.5)*900,z=(Math.random()-.5)*900;if(Math.abs(x%100)<22||Math.abs(z%100)<22)continue;let w=18+Math.random()*27,d=18+Math.random()*27,h=12+Math.random()*55;let b=cube(w,h,d,x,h/2,z,buildingM[i%4]);for(let yy=4;yy<h-2;yy+=5)for(let xx=-w/2+3;xx<w/2-2;xx+=5){let win=cube(1.4,1.7,.12,x+xx,yy,z+d/2+.08,mat(0x9ba9a6,.35,.15));win.material.emissive=new THREE.Color(0x182b2d);}}
const treeMat=mat(0x394d3e),trunk=mat(0x514438);for(let i=0;i<95;i++){let x=(Math.random()-.5)*950,z=(Math.random()-.5)*950;if(Math.abs(x%100)<25||Math.abs(z%100)<25)continue;let t=cube(1.2,5,1.2,x,2.5,z,trunk);let crown=new THREE.Mesh(new THREE.IcosahedronGeometry(3+Math.random()*2,1),treeMat);crown.position.set(x,6,z);crown.castShadow=true;scene.add(crown);}
// Detailed procedural PBR character set (no external model downloads required).
function fabricTexture(base, seed=1){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
  let n=seed;const rand=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
  ctx.fillStyle=base;ctx.fillRect(0,0,128,128);
  for(let i=0;i<2600;i++){const v=Math.floor(rand()*55),a=.025+rand()*.12;ctx.fillStyle=`rgba(${v},${v},${v},${a})`;ctx.fillRect(rand()*128,rand()*128,1+rand()*2,1+rand()*2);}
  for(let i=0;i<34;i++){ctx.strokeStyle=`rgba(0,0,0,${.035+rand()*.05})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(rand()*128,rand()*128);ctx.lineTo(rand()*128,rand()*128);ctx.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t;
}
function pbr(hex,rough=.8,metal=0,tex=null){return new THREE.MeshStandardMaterial({color:hex,roughness:rough,metalness:metal,map:tex||null});}
const player=new THREE.Group();scene.add(player);
// SUPPORT DRONE: a compact autonomous companion that marks and weakens nearby regular zombies.
const supportDrone=new THREE.Group();scene.add(supportDrone);
const droneShell=new THREE.Mesh(new THREE.SphereGeometry(.48,20,16),new THREE.MeshStandardMaterial({color:0x263943,metalness:.72,roughness:.28}));droneShell.castShadow=true;supportDrone.add(droneShell);
const droneCore=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),new THREE.MeshStandardMaterial({color:0x69eaff,emissive:0x1689b5,emissiveIntensity:2,roughness:.2}));supportDrone.add(droneCore);
const droneRing=new THREE.Mesh(new THREE.TorusGeometry(.62,.055,8,32),new THREE.MeshStandardMaterial({color:0x7ed9e8,metalness:.8,roughness:.25,emissive:0x174b58}));droneRing.rotation.x=Math.PI/2;supportDrone.add(droneRing);
for(const side of [-1,1])for(const fore of [-1,1]){const arm=new THREE.Mesh(new THREE.BoxGeometry(.58,.08,.08),new THREE.MeshStandardMaterial({color:0x52656b,metalness:.7}));arm.position.set(side*.38,.06,fore*.38);arm.rotation.y=side*fore*.5;supportDrone.add(arm);const rotor=new THREE.Mesh(new THREE.TorusGeometry(.23,.025,6,18),new THREE.MeshBasicMaterial({color:0x91eaff}));rotor.position.set(side*.67,.10,fore*.67);rotor.rotation.x=Math.PI/2;supportDrone.add(rotor);}
const droneLamp=new THREE.PointLight(0x48dfff,1.8,9);droneLamp.position.y=-.25;supportDrone.add(droneLamp);
let droneNextShot=0;
const camo=pbr(0x9ca18b,.96,0,fabricTexture('#777f6b',7));
const vestMat=pbr(0x333e3d,.88,0,fabricTexture('#303b39',11));
const armorMat=pbr(0x596565,.48,.42),blackMat=pbr(0x151d22,.58,.45),rubber=pbr(0x111719,.94),metalMat=pbr(0x87918f,.3,.78);
const glassMat=new THREE.MeshPhysicalMaterial({color:0x162f39,metalness:.55,roughness:.12,clearcoat:1,clearcoatRoughness:.08});
const skinMat=pbr(0xb18e72,.9),glow=new THREE.MeshStandardMaterial({color:0x9bd8e2,emissive:0x28505a,roughness:.3});
function part(g,geo,m,x,y,z){let o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function limb(g,matr,x,y,z,rx,ry,rz,r=.14){let o=part(g,new THREE.CapsuleGeometry(r,Math.max(.05,ry-r*2),6,12),matr,x,y,z);o.rotation.set(rx,ry*.0,rz);return o;}
// Player: helmet, layered uniform, plate carrier, webbing, radio, pouches, gloves and boots.
// UPDATE 19 — Vanguard operator: layered exo details and luminous tactical identity.
const u19Shell=pbr(0x26343d,.28,.78),u19Ceramic=pbr(0x53616a,.25,.62),u19Glow=new THREE.MeshStandardMaterial({color:0x55e6ff,emissive:0x1a9ab5,emissiveIntensity:1.8,metalness:.3,roughness:.22}),u19Amber=pbr(0xd0a05b,.3,.7);
for(const side of [-1,1]){
 const rail=part(player,new THREE.BoxGeometry(.075,.52,.10),u19Shell,side*.34,1.98,.50);rail.rotation.z=side*.10;
 part(player,new THREE.BoxGeometry(.035,.40,.025),u19Glow,side*.34,1.98,.56);
 const thigh=part(player,new THREE.BoxGeometry(.20,.36,.14),u19Ceramic,side*.24,1.02,.20);thigh.rotation.z=side*.05;
 part(player,new THREE.CylinderGeometry(.055,.055,.09,12),u19Amber,side*.40,.95,.18).rotation.z=Math.PI/2;
 part(player,new THREE.BoxGeometry(.16,.38,.12),u19Shell,side*.24,.39,.17);
 part(player,new THREE.BoxGeometry(.09,.24,.025),u19Glow,side*.24,.39,.24);
 part(player,new THREE.BoxGeometry(.16,.045,.045),u19Glow,side*.56,2.30,.23);
 part(player,new THREE.BoxGeometry(.27,.08,.20),u19Shell,side*.70,1.43,.20);
}
part(player,new THREE.BoxGeometry(.30,.28,.075),u19Shell,0,1.98,.55);
part(player,new THREE.BoxGeometry(.20,.18,.025),u19Ceramic,0,1.98,.60);
for(let i=0;i<3;i++)part(player,new THREE.BoxGeometry(.035,.12,.018),u19Glow,-.07+i*.07,1.98,.62);
part(player,new THREE.BoxGeometry(.22,.025,.02),u19Amber,0,1.83,.60);
for(const side of [-1,1])part(player,new THREE.BoxGeometry(.10,.18,.09),u19Shell,side*.36,2.68,.02);
part(player,new THREE.BoxGeometry(.28,.20,.04),u19Glow,0,2.12,-.51);

// UPDATE 28: next-gen operator silhouette — layered shoulder pauldrons, reactor ribs, thigh exo rails and helmet sensors.
const u28Dark=pbr(0x111a22,.24,.82),u28Titan=pbr(0x667781,.22,.78),u28Gold=pbr(0xd4a45d,.28,.72),u28Glow=new THREE.MeshStandardMaterial({color:0x75f1ff,emissive:0x20b5d8,emissiveIntensity:2.1,metalness:.45,roughness:.18});
for(const side of [-1,1]){
 const pauldron=part(player,new THREE.BoxGeometry(.43,.22,.36),u28Titan,side*.57,2.17,.02);pauldron.rotation.z=side*-.13;
 const pauldronTop=part(player,new THREE.BoxGeometry(.34,.055,.29),u28Dark,side*.57,2.29,.045);pauldronTop.rotation.z=side*-.13;
 part(player,new THREE.BoxGeometry(.25,.035,.035),u28Glow,side*.57,2.22,.205);
 part(player,new THREE.BoxGeometry(.055,.34,.07),u28Gold,side*.34,1.96,.52);
 const thighRail=part(player,new THREE.BoxGeometry(.06,.48,.055),u28Titan,side*.30,1.03,.28);thighRail.rotation.z=side*.06;
 part(player,new THREE.BoxGeometry(.12,.07,.07),u28Glow,side*.30,.80,.32);
 const sensor=part(player,new THREE.SphereGeometry(.055,12,10),u28Glow,side*.39,2.98,.20);sensor.scale.set(1,.7,1.2);
}
part(player,new THREE.BoxGeometry(.42,.10,.08),u28Dark,0,2.10,.56);
for(let rib=0;rib<4;rib++){const r=part(player,new THREE.BoxGeometry(.035,.20,.035),u28Gold,-.13+rib*.087,1.87,.56);r.rotation.z=(rib-1.5)*.08;}
const u28BackFin=part(player,new THREE.BoxGeometry(.14,.50,.22),u28Titan,0,2.10,-.62);u28BackFin.rotation.z=.10;
part(player,new THREE.BoxGeometry(.08,.36,.035),u28Glow,0,2.10,-.74);
part(player,new THREE.TorusGeometry(.24,.025,8,28),u28Glow,0,1.98,.64).rotation.x=Math.PI/2;
const playerLimbs={arms:[],forearms:[],thighs:[],shins:[]};
part(player,new THREE.CapsuleGeometry(.39,.76,8,18),camo,0,1.72,0);
part(player,new THREE.SphereGeometry(.39,24,18),skinMat,0,2.72,.015);
// neck and helmet shell
part(player,new THREE.CylinderGeometry(.17,.19,.24,16),skinMat,0,2.47,0);
part(player,new THREE.SphereGeometry(.47,28,20,0,Math.PI*2,0,Math.PI*.58),armorMat,0,2.91,0);
part(player,new THREE.TorusGeometry(.43,.055,10,28),blackMat,0,2.78,0);
part(player,new THREE.BoxGeometry(.56,.13,.12),blackMat,0,2.78,.39);
part(player,new THREE.BoxGeometry(.66,.075,.06),metalMat,0,3.00,.12);
// face shield and eye slit
part(player,new THREE.BoxGeometry(.58,.14,.055),glassMat,0,2.82,.365);
part(player,new THREE.BoxGeometry(.62,.045,.065),blackMat,0,2.84,.37);
// Exposed lower face: sculpted jaw, nose, lips and subtle cheek planes.
const faceSkin=pbr(0xb98f73,.88,0,fabricTexture('#b18a70',73));
const faceShade=pbr(0x765747,.92),lipMat=pbr(0x704b43,.8);
part(player,new THREE.SphereGeometry(.255,24,18),faceSkin,0,2.625,.19).scale.set(1,.76,.78);
part(player,new THREE.SphereGeometry(.075,16,12),faceSkin,0,2.66,.355).scale.set(.72,1.2,.9);
part(player,new THREE.SphereGeometry(.105,16,12),faceShade,0,2.545,.337).scale.set(1,.28,.5);
part(player,new THREE.BoxGeometry(.17,.035,.025),lipMat,0,2.535,.38);
for(let side of [-1,1]){
  part(player,new THREE.SphereGeometry(.075,14,10),faceSkin,side*.205,2.63,.265).scale.set(1,.72,.6);
  part(player,new THREE.SphereGeometry(.045,12,10),faceShade,side*.135,2.755,.345).scale.set(1,.45,.45);
}

part(player,new THREE.BoxGeometry(.12,.12,.10),blackMat,-.33,2.82,.02);
part(player,new THREE.BoxGeometry(.12,.12,.10),blackMat,.33,2.82,.02);
// plate carrier, front plates, segmented shoulder protection
part(player,new THREE.BoxGeometry(.86,.92,.46),vestMat,0,1.91,.10);
part(player,new THREE.BoxGeometry(.67,.65,.10),armorMat,0,1.99,.36);
part(player,new THREE.BoxGeometry(.56,.13,.075),blackMat,0,2.30,.425);
part(player,new THREE.BoxGeometry(.48,.09,.07),metalMat,0,1.73,.425);
for(let side of [-1,1]){
  let shoulder=part(player,new THREE.SphereGeometry(.27,18,14),armorMat,side*.53,2.18,.02);shoulder.scale.set(1,.78,1.12);
  let upper=part(player,new THREE.CapsuleGeometry(.145,.48,7,12),camo,side*.68,1.78,.03);upper.rotation.z=side*-.16;playerLimbs.arms.push({mesh:upper,side});
  part(player,new THREE.SphereGeometry(.16,14,12),blackMat,side*.72,1.48,.11);
  let fore=part(player,new THREE.CapsuleGeometry(.12,.43,7,12),camo,side*.69,1.27,.19);fore.rotation.x=-.16;fore.rotation.z=side*.10;playerLimbs.forearms.push({mesh:fore,side});
  part(player,new THREE.BoxGeometry(.20,.16,.19),rubber,side*.69,1.00,.22);
  part(player,new THREE.BoxGeometry(.28,.34,.18),vestMat,side*.28,1.48,.34);
  part(player,new THREE.BoxGeometry(.27,.30,.17),armorMat,side*.28,1.48,.44);
  part(player,new THREE.BoxGeometry(.13,.48,.10),blackMat,side*.47,1.90,.31);
  // thigh cargo pockets and knee pads
  part(player,new THREE.BoxGeometry(.27,.35,.23),camo,side*.24,1.02,.02);
  part(player,new THREE.BoxGeometry(.26,.22,.12),armorMat,side*.24,.67,.16);
  let thigh=part(player,new THREE.CapsuleGeometry(.17,.48,7,12),camo,side*.24,.48,0);thigh.rotation.z=side*.025;playerLimbs.thighs.push({mesh:thigh,side});
  let shin=part(player,new THREE.CapsuleGeometry(.13,.43,7,12),blackMat,side*.24,.17,.02);playerLimbs.shins.push({mesh:shin,side});
  part(player,new THREE.BoxGeometry(.32,.20,.52),rubber,side*.24,.045,.12);
  part(player,new THREE.BoxGeometry(.30,.06,.12),armorMat,side*.24,.29,.15);
}
player.userData.limbs=playerLimbs;
// Anatomical silhouette pass: deltoids, biceps, forearm guards and articulated gloves.
const gloveMat=pbr(0x20292a,.95),skinDetail=pbr(0x9b785f,.94);
const detailMetal=mat(0x87949a,.42,.72);
for(let side of [-1,1]){
  let deltoid=part(player,new THREE.SphereGeometry(.205,18,14),camo,side*.62,2.02,.015);
  deltoid.scale.set(.92,1.08,.96);
  let bicep=part(player,new THREE.CapsuleGeometry(.125,.30,7,12),camo,side*.70,1.66,.08);
  bicep.rotation.z=side*-.12;
  let elbow=part(player,new THREE.SphereGeometry(.135,14,12),armorMat,side*.70,1.43,.16);
  elbow.scale.set(1,.85,.72);
  let bracer=part(player,new THREE.BoxGeometry(.22,.25,.10),blackMat,side*.69,1.19,.30);
  bracer.rotation.z=side*.08;
  let hand=part(player,new THREE.BoxGeometry(.19,.22,.15),gloveMat,side*.69,.91,.26);
  hand.rotation.x=-.12;
  for(let f=0;f<4;f++){
    let finger=part(player,new THREE.CapsuleGeometry(.025,.105,4,7),gloveMat,side*.69+(f-1.5)*.045,.79,.30);
    finger.rotation.x=-.12;
  }
  let thumb=part(player,new THREE.CapsuleGeometry(.027,.09,4,7),gloveMat,side*.60,.88,.34);
  thumb.rotation.z=side*.65;
  // Reinforced knee contour and boot laces.
  part(player,new THREE.SphereGeometry(.15,14,10),armorMat,side*.24,.68,.18).scale.set(1,.78,.45);
  for(let lace=0;lace<3;lace++)part(player,new THREE.BoxGeometry(.16,.018,.025),detailMetal,side*.24,.12+lace*.045,.385);
}

// Back pack, straps, buckles and radio antenna
part(player,new THREE.BoxGeometry(.58,.80,.30),vestMat,0,1.92,-.36);
part(player,new THREE.BoxGeometry(.48,.28,.33),camo,0,2.38,-.36);
for(let side of [-1,1]){part(player,new THREE.BoxGeometry(.10,.84,.10),armorMat,side*.28,1.93,-.18);part(player,new THREE.BoxGeometry(.18,.20,.18),blackMat,side*.39,1.65,-.34);}
part(player,new THREE.CylinderGeometry(.018,.018,.55,8),blackMat,-.20,2.60,-.43);
// Rifle silhouette with handguard, optic, magazine and stock
part(player,new THREE.BoxGeometry(.15,.17,1.24),blackMat,.48,1.94,.73);
part(player,new THREE.BoxGeometry(.13,.12,.52),armorMat,.48,1.94,1.08);
part(player,new THREE.BoxGeometry(.18,.23,.28),metalMat,.48,2.10,.68);
part(player,new THREE.BoxGeometry(.13,.32,.17),blackMat,.48,1.70,.70);
// Character visual pass: helmet rails, NVG mount, visor, comms headset and detailed chest rig.
const glowBlue=new THREE.MeshStandardMaterial({color:0x6ad9e8,emissive:0x167b91,emissiveIntensity:.65,roughness:.25});
part(player,new THREE.SphereGeometry(.39,24,16,0,Math.PI*2,0,Math.PI*.52),camo,0,2.82,0);
part(player,new THREE.BoxGeometry(.48,.07,.42),blackMat,0,2.65,.02);
part(player,new THREE.BoxGeometry(.34,.10,.07),detailMetal,0,2.77,.37);
part(player,new THREE.BoxGeometry(.18,.12,.10),glowBlue,0,2.78,.415);
for(let side of [-1,1]){
  part(player,new THREE.CylinderGeometry(.12,.12,.07,16),blackMat,side*.37,2.38,0).rotation.z=Math.PI/2;
  part(player,new THREE.BoxGeometry(.12,.19,.11),detailMetal,side*.39,2.37,.04);
  part(player,new THREE.BoxGeometry(.16,.20,.10),armorMat,side*.47,2.19,.02);
  part(player,new THREE.BoxGeometry(.19,.23,.09),blackMat,side*.19,1.99,.45);
  part(player,new THREE.BoxGeometry(.16,.18,.10),detailMetal,side*.19,1.99,.51);
  part(player,new THREE.BoxGeometry(.13,.09,.06),glowBlue,side*.19,2.02,.57);
  part(player,new THREE.BoxGeometry(.22,.20,.16),camo,side*.24,.98,-.13);
}
for(let i=0;i<5;i++){
  part(player,new THREE.BoxGeometry(.105,.24,.11),blackMat,-.22+i*.11,1.82,.47);
  part(player,new THREE.BoxGeometry(.07,.035,.025),detailMetal,-.22+i*.11,1.88,.535);
}
part(player,new THREE.BoxGeometry(.12,.20,.08),glowBlue,-.40,2.02,.28);
part(player,new THREE.CylinderGeometry(.018,.018,.24,8),detailMetal,.43,2.55,.02);

// Free-Fire-inspired hero detail pass: expressive face, layered tactical tailoring and premium gear.
const eyeWhite=pbr(0xd8d0bf,.42),irisMat=new THREE.MeshStandardMaterial({color:0x4a665e,roughness:.28,metalness:.05}),browMat=pbr(0x302820,.95),stitchMat=pbr(0xb2ad8e,.9),strapMat=pbr(0x202a29,.88);
// Visible eyes and sculpted facial planes beneath the helmet/visor.
for(const side of [-1,1]){
  part(player,new THREE.SphereGeometry(.052,16,12),eyeWhite,side*.115,2.704,.354).scale.set(1,.68,.42);
  part(player,new THREE.SphereGeometry(.024,12,10),irisMat,side*.115,2.704,.378).scale.set(.8,1,.5);
  part(player,new THREE.SphereGeometry(.011,10,8),blackMat,side*.115,2.704,.389);
  const brow=part(player,new THREE.CapsuleGeometry(.025,.105,5,8),browMat,side*.115,2.765,.352);brow.rotation.z=side*-.10;
  part(player,new THREE.SphereGeometry(.09,14,10),faceSkin,side*.255,2.62,.18).scale.set(.65,.72,.55);
  part(player,new THREE.SphereGeometry(.105,14,10),faceShade,side*.19,2.58,.30).scale.set(.85,.35,.42);
  // Helmet-mounted side rails and ear protection.
  part(player,new THREE.BoxGeometry(.22,.045,.08),detailMetal,side*.34,2.96,.015);
  part(player,new THREE.CylinderGeometry(.105,.105,.10,16),blackMat,side*.39,2.68,.015).rotation.z=Math.PI/2;
  part(player,new THREE.CylinderGeometry(.067,.067,.105,16),detailMetal,side*.405,2.68,.02).rotation.z=Math.PI/2;
}
part(player,new THREE.CapsuleGeometry(.035,.12,5,10),faceSkin,0,2.635,.372);
part(player,new THREE.SphereGeometry(.028,10,8),faceShade,-.035,2.60,.373);
part(player,new THREE.SphereGeometry(.028,10,8),faceShade,.035,2.60,.373);
// Layered collar, shoulder seams, fabric folds and reinforced tactical harness.
part(player,new THREE.TorusGeometry(.205,.055,8,24),strapMat,0,2.42,.02).rotation.x=Math.PI/2;
for(const side of [-1,1]){
  const seam=part(player,new THREE.BoxGeometry(.035,.62,.018),stitchMat,side*.405,1.92,.338);seam.rotation.z=side*-.10;
  part(player,new THREE.BoxGeometry(.19,.055,.035),detailMetal,side*.30,2.29,.455);
  part(player,new THREE.BoxGeometry(.12,.08,.04),glowBlue,side*.30,2.29,.48);
  // Reinforced forearm fabric bands and utility clips.
  part(player,new THREE.TorusGeometry(.125,.025,6,16),detailMetal,side*.69,1.30,.19).rotation.x=Math.PI/2;
  part(player,new THREE.BoxGeometry(.12,.07,.035),stitchMat,side*.69,1.16,.36);
  // Cargo trouser seams and boot side panels.
  part(player,new THREE.BoxGeometry(.025,.48,.018),stitchMat,side*.37,.47,.105);
  part(player,new THREE.BoxGeometry(.12,.12,.055),armorMat,side*.37,.22,.31);
}
for(let i=0;i<4;i++){
  part(player,new THREE.BoxGeometry(.018,.22,.02),stitchMat,-.27+i*.18,1.55,.247);
  part(player,new THREE.BoxGeometry(.10,.045,.035),detailMetal,-.25+i*.17,1.67,.455);
}
// Small fabric folds around waist and upper legs add a less blocky silhouette.
for(const side of [-1,1]){
  const fold=part(player,new THREE.CapsuleGeometry(.018,.32,4,7),strapMat,side*.36,1.13,.14);fold.rotation.z=side*.16;
  part(player,new THREE.BoxGeometry(.22,.055,.025),stitchMat,side*.24,.84,.145);
}

part(player,new THREE.BoxGeometry(.18,.18,.30),vestMat,.48,1.96,.08);
part(player,new THREE.CylinderGeometry(.035,.035,.32,10),metalMat,.48,2.20,1.36).rotation.x=Math.PI/2;

// PREMIUM HERO OUTFIT PASS: layered street-tactical styling, shaped armor and fine tailoring.
const heroAccent=pbr(0xc58b42,.38,.48),heroFabric=pbr(0x202b32,.92,0,fabricTexture('#26343b',101)),heroLeather=pbr(0x342b27,.82,.08,fabricTexture('#3b3029',107)),heroLight=new THREE.MeshStandardMaterial({color:0x8ceaff,emissive:0x2384a0,emissiveIntensity:1.15,roughness:.24});
// High collar and segmented upper chest plates.
part(player,new THREE.CylinderGeometry(.235,.27,.22,12),heroFabric,0,2.38,.015);
for(let side of [-1,1]){
  const p=part(player,new THREE.SphereGeometry(.255,20,14),heroFabric,side*.37,2.20,.16);p.scale.set(.92,.58,.48);
  const pa=part(player,new THREE.BoxGeometry(.23,.30,.075),heroAccent,side*.30,2.08,.435);pa.rotation.z=side*-.10;
  part(player,new THREE.BoxGeometry(.16,.045,.025),heroLight,side*.30,2.12,.478);
  // Shoulder insignia and layered sleeve bands.
  const patch=part(player,new THREE.BoxGeometry(.19,.14,.025),heroLeather,side*.57,2.12,.205);patch.rotation.z=side*-.12;
  part(player,new THREE.BoxGeometry(.11,.035,.018),heroAccent,side*.57,2.13,.222);
  for(let band=0;band<2;band++){
    const b=part(player,new THREE.TorusGeometry(.145-band*.012,.018,6,18),heroAccent,side*.69,1.54-band*.08,.13);b.rotation.x=Math.PI/2;
  }
  // Sculpted thigh cargo panels with fasteners and stitched edges.
  const cargo=part(player,new THREE.BoxGeometry(.24,.31,.10),heroFabric,side*.24,.99,.16);cargo.rotation.z=side*.06;
  part(player,new THREE.BoxGeometry(.17,.045,.025),heroAccent,side*.24,1.08,.218);
  for(let k=0;k<2;k++)part(player,new THREE.SphereGeometry(.018,8,6),metalMat,side*.24+(k?-.07:.07),.91,.22);
  // Boot toe caps and ankle straps.
  part(player,new THREE.BoxGeometry(.27,.10,.22),heroLeather,side*.24,.075,.31);
  const ankle=part(player,new THREE.TorusGeometry(.135,.018,6,16),heroAccent,side*.24,.24,.02);ankle.rotation.x=Math.PI/2;
}
// Front harness buckles, small utility labels and a central chest emblem.
for(let i=0;i<3;i++){
  const x=-.18+i*.18;
  part(player,new THREE.BoxGeometry(.105,.13,.035),heroLeather,x,1.96,.505);
  part(player,new THREE.BoxGeometry(.065,.018,.014),heroAccent,x,1.99,.527);
}
const emblem=part(player,new THREE.CylinderGeometry(.095,.095,.025,6),heroAccent,0,2.20,.49);emblem.rotation.x=Math.PI/2;
part(player,new THREE.CylinderGeometry(.045,.045,.012,6),heroLight,0,2.20,.51).rotation.x=Math.PI/2;
// Backpack silhouette: padded upper roll, side pockets and reflective piping.
part(player,new THREE.SphereGeometry(.31,16,12),heroFabric,0,2.36,-.48).scale.set(1,.55,.62);
for(let side of [-1,1]){
  part(player,new THREE.BoxGeometry(.17,.43,.19),heroLeather,side*.34,1.91,-.43);
  part(player,new THREE.BoxGeometry(.12,.035,.025),heroAccent,side*.34,1.96,-.325);
}
// Small facial definition and helmet-mounted camera lens.
for(let side of [-1,1]){
  part(player,new THREE.SphereGeometry(.012,8,6),heroLight,side*.115,2.704,.397);
  part(player,new THREE.CapsuleGeometry(.012,.075,4,6),faceShade,side*.17,2.57,.366).rotation.z=side*.25;
}
part(player,new THREE.BoxGeometry(.13,.09,.08),heroLeather,0,3.02,-.22);
part(player,new THREE.SphereGeometry(.035,10,8),heroLight,0,3.02,-.27);
// ELITE OPERATOR MODEL PASS: more human silhouette, layered fabric, articulated gear.
const eliteFabric=pbr(0x18232b,.94,0,fabricTexture('#202b32',137));
const eliteLeather=pbr(0x332820,.86,.04,fabricTexture('#392e27',143));
const eliteMetal=pbr(0x77858a,.34,.72);
const eliteRubber=pbr(0x111719,.98,0);
// Anatomical neck, jawline and hair visible below the helmet rim.
part(player,new THREE.CylinderGeometry(.105,.13,.20,14),faceSkin,0,2.49,.015);
part(player,new THREE.SphereGeometry(.115,14,10),faceShade,0,2.575,.285).scale.set(1,.58,.52);
const hair=part(player,new THREE.SphereGeometry(.205,16,10),eliteFabric,0,2.84,-.015);hair.scale.set(1.05,.40,1.0);
for(const side of [-1,1]){
  // Sculpted ear cups, helmet strap and side buckles.
  part(player,new THREE.SphereGeometry(.065,12,10),faceSkin,side*.31,2.66,.015);
  part(player,new THREE.BoxGeometry(.035,.15,.035),eliteLeather,side*.28,2.56,.13);
  part(player,new THREE.BoxGeometry(.07,.035,.025),eliteMetal,side*.29,2.51,.16);
  // Elbow guards and reinforced gloves.
  const elbow=part(player,new THREE.SphereGeometry(.145,14,10),eliteRubber,side*.70,1.42,.12);elbow.scale.set(1,.76,1.12);
  part(player,new THREE.BoxGeometry(.17,.10,.06),eliteMetal,side*.70,1.43,.205);
  part(player,new THREE.BoxGeometry(.18,.12,.17),eliteLeather,side*.72,.99,.40);
  for(let finger=0;finger<4;finger++){
    const f=part(player,new THREE.CapsuleGeometry(.018,.075,4,6),eliteRubber,side*.72+(finger-1.5)*.045,.925,.475);
    f.rotation.x=-.22;
  }
  // Knee pads with metal rivets and boot lace bars.
  const knee=part(player,new THREE.SphereGeometry(.16,14,10),eliteRubber,side*.23,.61,.17);knee.scale.set(1,.78,.55);
  part(player,new THREE.BoxGeometry(.13,.035,.025),eliteMetal,side*.23,.62,.257);
  for(let lace=0;lace<3;lace++)part(player,new THREE.BoxGeometry(.13,.018,.018),eliteMetal,side*.24,.16+lace*.035,.425);
  // Thigh holster and side utility pouch.
  const holster=part(player,new THREE.BoxGeometry(.19,.28,.13),eliteLeather,side*.39,1.02,-.015);holster.rotation.z=side*.12;
  part(player,new THREE.BoxGeometry(.22,.055,.15),eliteMetal,side*.39,1.14,-.005);
  part(player,new THREE.BoxGeometry(.15,.18,.10),eliteFabric,side*.43,1.69,-.12);
}
// Chest rig: individually shaped magazine pouches, buckles and radio controls.
for(let i=0;i<4;i++){
  const x=-.255+i*.17;
  const pouch=part(player,new THREE.BoxGeometry(.135,.23,.105),eliteLeather,x,1.83,.48);pouch.rotation.z=(i-1.5)*-.035;
  part(player,new THREE.BoxGeometry(.105,.025,.018),eliteMetal,x,1.91,.538);
  part(player,new THREE.BoxGeometry(.045,.055,.018),eliteFabric,x,1.78,.54);
}
part(player,new THREE.BoxGeometry(.16,.25,.10),eliteFabric,-.43,2.18,-.39);
part(player,new THREE.BoxGeometry(.10,.08,.035),eliteMetal,-.43,2.25,-.325);
part(player,new THREE.CylinderGeometry(.025,.025,.13,10),eliteMetal,-.43,2.37,-.37);
// Backpack frame, rolled bedroll and a compact radio antenna.
part(player,new THREE.BoxGeometry(.48,.52,.22),eliteFabric,0,1.96,-.49);
part(player,new THREE.CylinderGeometry(.105,.105,.48,12),eliteLeather,0,2.31,-.62).rotation.z=Math.PI/2;
part(player,new THREE.CylinderGeometry(.012,.012,.34,8),eliteMetal,.19,2.60,-.50);
for(let side of [-1,1]){
  part(player,new THREE.BoxGeometry(.12,.30,.16),eliteLeather,side*.29,1.90,-.49);
  part(player,new THREE.BoxGeometry(.14,.045,.025),eliteMetal,side*.29,1.92,-.395);
}
// Subtle stitching on the vest and reinforced belt segments.
for(let i=0;i<7;i++)part(player,new THREE.BoxGeometry(.018,.018,.012),stitchMat,-.27+i*.09,1.43,.31);
for(let side of [-1,1]){
  part(player,new THREE.TorusGeometry(.12,.022,6,16),eliteLeather,side*.24,1.20,.02).rotation.x=Math.PI/2;
  part(player,new THREE.BoxGeometry(.12,.065,.045),eliteMetal,side*.24,1.20,.255);
}

// UPDATE 16 — premium silhouette and extra operator outfit detailing.
const u16Carbon=pbr(0x101820,.62,.34),u16Fabric=pbr(0x26343c,.9,0,fabricTexture('#283840',181)),u16Trim=new THREE.MeshStandardMaterial({color:0x63d9ef,emissive:0x167b91,emissiveIntensity:1.25,metalness:.35,roughness:.22}),u16Gold=pbr(0xc59b52,.34,.68);
// Layered shoulder shells, illuminated rank tabs and asymmetric shoulder beacon.
for(const side of [-1,1]){
 const shell=part(player,new THREE.SphereGeometry(.255,20,14),u16Carbon,side*.56,2.20,.12);shell.scale.set(1.18,.74,1.12);
 part(player,new THREE.BoxGeometry(.22,.045,.035),u16Gold,side*.56,2.25,.29);
 part(player,new THREE.BoxGeometry(.12,.08,.025),u16Trim,side*.56,2.15,.31);
 // Upper-arm segmented protective bands and wrist display.
 for(let n=0;n<3;n++)part(player,new THREE.BoxGeometry(.16,.035,.035),u16Gold,side*.70,1.76-n*.12,.20);
 const wrist=part(player,new THREE.BoxGeometry(.16,.10,.06),u16Carbon,side*.69,1.22,.37);wrist.rotation.z=side*.08;
 part(player,new THREE.BoxGeometry(.085,.045,.018),u16Trim,side*.69,1.23,.408);
 // Extra cargo and side armor plates.
 const plate=part(player,new THREE.BoxGeometry(.20,.26,.07),u16Carbon,side*.39,1.00,.23);plate.rotation.z=side*.09;
 part(player,new THREE.BoxGeometry(.14,.035,.025),u16Gold,side*.39,1.09,.273);
}
// Multi-lens night-vision module on helmet front, with raised mount and small status LEDs.
part(player,new THREE.BoxGeometry(.22,.12,.10),u16Carbon,0,3.04,.30);
for(let side of [-1,1]){
 const lens=part(player,new THREE.CylinderGeometry(.045,.045,.035,16),u16Trim,side*.07,2.99,.37);lens.rotation.x=Math.PI/2;
 part(player,new THREE.BoxGeometry(.045,.025,.02),u16Gold,side*.14,3.055,.30);
}
// Sculpted segmented abdominal armor, belt buckle and compact utility tools.
for(let row=0;row<3;row++){
 const y=1.58-row*.13;
 part(player,new THREE.BoxGeometry(.48-row*.04,.095,.055),u16Carbon,0,y,.31);
 part(player,new THREE.BoxGeometry(.28,.018,.018),u16Gold,0,y+.025,.345);
}
part(player,new THREE.BoxGeometry(.15,.13,.06),u16Gold,0,1.36,.35);
part(player,new THREE.BoxGeometry(.08,.07,.025),u16Trim,0,1.36,.39);
// Reinforced backpack side rails, hydration hose and clipped utility cylinder.
for(let side of [-1,1]){
 part(player,new THREE.BoxGeometry(.045,.66,.045),u16Gold,side*.30,1.98,-.57);
 part(player,new THREE.BoxGeometry(.14,.22,.14),u16Carbon,side*.36,2.30,-.48);
}
const hose=part(player,new THREE.TorusGeometry(.12,.025,8,20),u16Fabric,.24,2.38,-.28);hose.rotation.y=Math.PI/2;
part(player,new THREE.CylinderGeometry(.055,.055,.25,12),u16Carbon,-.40,1.78,-.46);
part(player,new THREE.BoxGeometry(.11,.045,.03),u16Trim,-.40,1.88,-.42);
// Distinct long coat-like rear armor panels add a stronger silhouette without hiding limbs.
for(let side of [-1,1]){
 const panel=part(player,new THREE.BoxGeometry(.19,.48,.055),u16Fabric,side*.17,1.48,-.48);panel.rotation.z=side*.08;
 part(player,new THREE.BoxGeometry(.13,.035,.02),u16Gold,side*.17,1.68,-.445);
}

// Zombie variants: mottled skin, worn layered clothing, asymmetry and articulated-looking joints.
const zombies=[];
const dustMat=new THREE.MeshStandardMaterial({color:0x7d817a,roughness:1});
const rubbleMat=mat(0x454b49,.98);
// Street-level debris and tactical cover add scale and visual depth.
for(let i=0;i<95;i++){const x=(Math.random()-.5)*700,z=(Math.random()-.5)*700;if(Math.abs(x%100)<18||Math.abs(z%100)<18)continue;const size=.35+Math.random()*1.1;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(size,0),i%3? rubbleMat:dustMat);rock.position.set(x,size*.42,z);rock.rotation.set(Math.random(),Math.random()*3,Math.random());rock.scale.y=.45;rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);}
function addDetail(g,geo,m,x,y,z,rx=0,ry=0,rz=0){const o=part(g,geo,m,x,y,z);o.rotation.set(rx,ry,rz);return o;}

// ELITE VISUAL PASS 2: layered fabric, stitched seams, tactical insignia and realistic gear accents.
const seamMat=pbr(0x9a9b82,.92,0),darkFabric=pbr(0x202a29,.98,0,fabricTexture('#202a29',211)),tanTrim=pbr(0x9a8158,.82,.18);
const patchMat=pbr(0x344b4b,.9,.08),lensMat=new THREE.MeshStandardMaterial({color:0x78c9d4,emissive:0x164d59,emissiveIntensity:.35,roughness:.22});
 // Neck gaiter and layered collar sit beneath the helmet and plate carrier.
const gaiter=part(player,new THREE.TorusGeometry(.205,.095,10,24),darkFabric,0,2.43,.015);gaiter.rotation.x=Math.PI/2;
part(player,new THREE.BoxGeometry(.54,.16,.40),camo,0,2.34,.015);
 // Chest rig: segmented magazine tops, retention straps and small utility buckles.
for(let side of [-1,1]){
  for(let p=0;p<2;p++){
    const mag=part(player,new THREE.BoxGeometry(.105,.23,.075),darkFabric,side*(.12+p*.16),1.78,.49);
    mag.rotation.z=side*.035;
    part(player,new THREE.BoxGeometry(.11,.025,.082),tanTrim,side*(.12+p*.16),1.89,.50);
  }
  part(player,new THREE.BoxGeometry(.07,.36,.035),tanTrim,side*.40,1.92,.28).rotation.z=side*.10;
  // Shoulder unit patch with a restrained insignia stripe.
  part(player,new THREE.BoxGeometry(.19,.13,.035),patchMat,side*.55,2.22,.19);
  part(player,new THREE.BoxGeometry(.10,.025,.018),tanTrim,side*.55,2.22,.213);
  // Utility thigh straps and side pouch hardware.
  for(let band=0;band<2;band++){
    part(player,new THREE.BoxGeometry(.31,.045,.25),darkFabric,side*.24,.91-band*.22,.015);
    part(player,new THREE.BoxGeometry(.07,.055,.035),detailMetal,side*.24,.91-band*.22,.15);
  }
  part(player,new THREE.BoxGeometry(.18,.23,.12),vestMat,side*.43,1.43,-.10);
  part(player,new THREE.BoxGeometry(.10,.035,.025),tanTrim,side*.43,1.49,-.025);
  // Reinforced boot panels and ankle straps.
  part(player,new THREE.BoxGeometry(.34,.075,.46),darkFabric,side*.24,.08,.14);
  part(player,new THREE.BoxGeometry(.28,.025,.035),detailMetal,side*.24,.22,.34);
}
 // Central chest ID plate and small fasteners.
part(player,new THREE.BoxGeometry(.22,.12,.045),patchMat,0,2.16,.435);
part(player,new THREE.BoxGeometry(.08,.025,.02),tanTrim,0,2.16,.462);
for(let row=0;row<3;row++)for(let side of [-1,1]){
  part(player,new THREE.SphereGeometry(.018,8,6),detailMetal,side*.31,1.70+row*.12,.445);
}
 // Radio cable follows the vest edge; compact shoulder microphone.
const cable=part(player,new THREE.TorusGeometry(.18,.018,6,18,Math.PI),blackMat,-.38,2.28,.10);
cable.rotation.set(Math.PI/2,0,Math.PI/2);
part(player,new THREE.BoxGeometry(.08,.11,.055),detailMetal,-.48,2.27,.19);
 // Helmet side rails and paired fasteners add a more finished equipment silhouette.
for(let side of [-1,1]){
  part(player,new THREE.BoxGeometry(.25,.045,.07),blackMat,side*.30,2.94,.02);
  for(let bolt=0;bolt<3;bolt++)part(player,new THREE.SphereGeometry(.014,8,6),detailMetal,side*(.22+bolt*.07),2.965,.065);
}

const skinA=pbr(0x71806b,.98,0,fabricTexture('#66735d',19));
const skinB=pbr(0x8b8068,.98,0,fabricTexture('#786e5b',23));
const rotten=pbr(0x3e5144,.96,0,fabricTexture('#39483c',31));
const shirtA=pbr(0x3c4943,.98,0,fabricTexture('#38423d',41));
const shirtB=pbr(0x625447,.98,0,fabricTexture('#55483c',53));
const pantsMat=pbr(0x343c37,.98,0,fabricTexture('#303833',61));
const tornMat=pbr(0x252d29,.98,0,fabricTexture('#252a27',67));
const eyeMat=new THREE.MeshStandardMaterial({color:0xff674d,emissive:0x7b160d,emissiveIntensity:1.25,roughness:.25});
const mouthMat=pbr(0x171412,.98),toothMat=pbr(0xc8c0a5,.65);
// COMMANDER SKIN DETAIL UPDATE: layered harness, sculpted utility gear and readable human silhouette.
const operatorTrim=pbr(0xd2a45d,.42,.55),operatorCloth=pbr(0x29343a,.93,0,fabricTexture('#303b3e',211)),operatorRubber=pbr(0x11191c,.88,.04);
// Cross-body harness straps follow the torso front and back.
for(const side of [-1,1]){
  const harness=part(player,new THREE.BoxGeometry(.075,.92,.055),operatorCloth,side*.25,1.93,.39);
  harness.rotation.z=side*.30;
  const rearHarness=part(player,new THREE.BoxGeometry(.075,.88,.055),operatorCloth,side*.25,1.93,-.405);
  rearHarness.rotation.z=-side*.30;
  part(player,new THREE.BoxGeometry(.12,.09,.045),operatorTrim,side*.25,1.91,.435);
  // Shoulder radio cable and compact antenna base.
  const cable=part(player,new THREE.TorusGeometry(.095,.018,6,16),operatorRubber,side*.48,2.26,-.02);
  cable.rotation.y=Math.PI/2;
  // Hip holster, thigh strap and hard-shell utility case.
  const holster=part(player,new THREE.BoxGeometry(.19,.30,.18),operatorRubber,side*.48,1.22,-.015);
  holster.rotation.z=side*-.10;
  part(player,new THREE.BoxGeometry(.22,.055,.20),operatorTrim,side*.48,1.32,-.005);
  part(player,new THREE.BoxGeometry(.25,.075,.19),operatorCloth,side*.25,1.30,.04);
  // Sculpted boot side reinforcement and heel guard.
  part(player,new THREE.BoxGeometry(.075,.22,.27),operatorRubber,side*.39,.12,-.02);
  part(player,new THREE.BoxGeometry(.29,.055,.11),operatorTrim,side*.24,.035,.26);
}
// Chest-mounted radio, stitched ID patch and small metal fasteners.
part(player,new THREE.BoxGeometry(.16,.23,.09),operatorRubber,-.43,2.02,-.10);
part(player,new THREE.BoxGeometry(.12,.09,.025),operatorTrim,-.43,2.12,-.045);
part(player,new THREE.CylinderGeometry(.012,.012,.30,8),operatorTrim,-.43,2.28,-.12);
part(player,new THREE.BoxGeometry(.18,.12,.025),operatorCloth,.39,2.04,.39);
part(player,new THREE.BoxGeometry(.10,.025,.018),operatorTrim,.39,2.06,.412);
for(let i=0;i<6;i++){
  const rivet=part(player,new THREE.SphereGeometry(.018,8,6),operatorTrim,-.28+i*.112,1.73,.49);
}
// Reinforced neck guard and layered fabric hem.
part(player,new THREE.TorusGeometry(.225,.035,7,20),operatorRubber,0,2.36,.015).rotation.x=Math.PI/2;
for(let i=0;i<4;i++){
  const hem=part(player,new THREE.BoxGeometry(.13,.045,.035),operatorCloth,-.195+i*.13,1.43,.255);
  hem.rotation.z=(i-1.5)*.045;
}

// ELITE OPERATOR VISUAL PASS 3: tailored armor silhouette, layered fabric and premium gear.
const elitePlate=pbr(0x35434a,.34,.62),eliteEdge=pbr(0xb78d50,.38,.68),eliteGlow=new THREE.MeshStandardMaterial({color:0x72d9e8,emissive:0x176276,emissiveIntensity:1.05,metalness:.25,roughness:.28});
// Segmented front carrier: overlapping plates, seams and restrained illuminated ID details.
for(let side of [-1,1]){
  const p=part(player,new THREE.BoxGeometry(.27,.36,.075),elitePlate,side*.18,1.91,.465);p.rotation.z=side*-.08;
  part(player,new THREE.BoxGeometry(.235,.025,.018),eliteEdge,side*.18,2.075,.512);
  part(player,new THREE.BoxGeometry(.19,.045,.025),eliteFabric,side*.18,1.72,.50);
  for(let k=0;k<3;k++)part(player,new THREE.SphereGeometry(.014,8,6),metalMat,side*(.12+k*.055),1.80,.515);
  // Reinforced shoulder caps with layered edge trim.
  const cap=part(player,new THREE.SphereGeometry(.255,18,12),elitePlate,side*.55,2.20,.015);cap.scale.set(1.12,.76,1.18);
  const capMark=part(player,new THREE.BoxGeometry(.19,.055,.025),eliteEdge,side*.55,2.24,.245);capMark.rotation.z=side*.12;
  // Armoured knee shells and side hinges.
  const knee=part(player,new THREE.BoxGeometry(.30,.23,.16),elitePlate,side*.24,.69,.205);knee.rotation.x=-.08;
  part(player,new THREE.BoxGeometry(.22,.035,.025),eliteEdge,side*.24,.79,.292);
  part(player,new THREE.CylinderGeometry(.045,.045,.07,12),metalMat,side*.405,.69,.18).rotation.z=Math.PI/2;
  // Tactical forearm bracer and wrist closure.
  const bracer=part(player,new THREE.BoxGeometry(.22,.34,.18),elitePlate,side*.70,1.39,.19);bracer.rotation.z=side*-.08;
  part(player,new THREE.BoxGeometry(.235,.045,.19),eliteEdge,side*.70,1.53,.19);
  part(player,new THREE.BoxGeometry(.18,.06,.16),eliteRubber,side*.70,1.20,.19);
  // Boot toe cap and ankle articulation.
  part(player,new THREE.BoxGeometry(.22,.12,.13),elitePlate,side*.24,.10,.30);
  part(player,new THREE.BoxGeometry(.12,.045,.025),eliteEdge,side*.24,.17,.37);
}
// Central chest command plate and a small luminous unit patch.
part(player,new THREE.BoxGeometry(.22,.19,.055),elitePlate,0,1.96,.535);
part(player,new THREE.BoxGeometry(.12,.075,.018),eliteGlow,0,1.97,.568);
part(player,new THREE.BoxGeometry(.16,.025,.02),eliteEdge,0,1.84,.568);
// Utility belt with articulated buckle and segmented side pouches.
part(player,new THREE.BoxGeometry(.72,.12,.48),eliteRubber,0,1.37,0);
part(player,new THREE.BoxGeometry(.18,.14,.045),eliteEdge,0,1.37,.255);
part(player,new THREE.BoxGeometry(.10,.07,.02),elitePlate,0,1.37,.285);
for(let side of [-1,1])for(let row=0;row<2;row++){
  const pouch=part(player,new THREE.BoxGeometry(.15,.18,.13),eliteFabric,side*(.43+row*.045),1.43-row*.04,.19);
  pouch.rotation.z=side*-.08;
  part(player,new THREE.BoxGeometry(.11,.025,.018),eliteEdge,side*(.43+row*.045),1.51-row*.04,.26);
}
// Back-mounted compact pack with padded channels, top handle and side canisters.
part(player,new THREE.BoxGeometry(.55,.68,.25),eliteFabric,0,1.94,-.34);
part(player,new THREE.BoxGeometry(.43,.39,.09),elitePlate,0,1.98,-.49);
for(let side of [-1,1]){
  part(player,new THREE.BoxGeometry(.13,.42,.15),eliteRubber,side*.34,1.91,-.36);
  part(player,new THREE.CylinderGeometry(.055,.055,.28,12),metalMat,side*.34,1.91,-.45);
  part(player,new THREE.BoxGeometry(.16,.045,.08),eliteEdge,side*.18,2.32,-.39);
}
part(player,new THREE.BoxGeometry(.20,.055,.10),eliteRubber,0,2.32,-.34);
// Fabric seam piping and small fasteners finish the uniform without changing gameplay.
for(let side of [-1,1]){
  for(let k=0;k<5;k++)part(player,new THREE.SphereGeometry(.012,7,5),metalMat,side*(.31+k*.018),1.56-k*.055,.255);
  part(player,new THREE.BoxGeometry(.035,.28,.025),eliteEdge,side*.37,1.91,.455).rotation.z=side*.08;
}


// ELITE OPERATOR APPEARANCE PASS 4: refined helmet hardware, layered tactical fabric and readable gear.
const p4Dark=pbr(0x10191d,.78,.18),p4Fabric=pbr(0x344044,.96,0,fabricTexture('#303b3e',317)),p4Steel=pbr(0x9ba6a3,.32,.72),p4Amber=new THREE.MeshStandardMaterial({color:0xd9a65d,emissive:0x573414,emissiveIntensity:.42,metalness:.55,roughness:.34});
// Helmet side rails, hinge discs, rear retention band and a compact front optics mount.
for(const side of [-1,1]){
  const rail=part(player,new THREE.BoxGeometry(.055,.30,.075),p4Dark,side*.405,2.91,.015);rail.rotation.z=side*.12;
  part(player,new THREE.CylinderGeometry(.065,.065,.045,16),p4Steel,side*.405,2.84,.045).rotation.z=Math.PI/2;
  part(player,new THREE.BoxGeometry(.11,.075,.06),p4Fabric,side*.43,2.99,-.015);
  part(player,new THREE.BoxGeometry(.10,.035,.055),p4Amber,side*.43,2.99,.025);
  const elbow=part(player,new THREE.SphereGeometry(.17,14,10),p4Dark,side*.70,1.48,.16);elbow.scale.set(1.05,.78,.72);
  part(player,new THREE.BoxGeometry(.18,.045,.025),p4Steel,side*.70,1.49,.285);
  const thigh=part(player,new THREE.BoxGeometry(.25,.34,.20),p4Fabric,side*.24,1.00,.10);thigh.rotation.z=side*-.035;
  part(player,new THREE.BoxGeometry(.18,.045,.025),p4Amber,side*.24,1.11,.215);
  for(let k=0;k<3;k++)part(player,new THREE.BoxGeometry(.12,.018,.018),p4Steel,side*.24,.22+k*.035,.375);
  part(player,new THREE.BoxGeometry(.24,.055,.20),p4Dark,side*.24,.30,.04);
}
part(player,new THREE.BoxGeometry(.18,.10,.08),p4Dark,0,3.015,.18);
part(player,new THREE.CylinderGeometry(.045,.045,.035,14),p4Steel,0,3.02,.235).rotation.x=Math.PI/2;
part(player,new THREE.SphereGeometry(.025,12,8),glow,0,3.02,.26);
part(player,new THREE.BoxGeometry(.28,.105,.045),p4Dark,0,2.49,.365);
for(let k=0;k<5;k++)part(player,new THREE.BoxGeometry(.018,.055,.012),p4Steel,-.07+k*.035,2.49,.392);
for(const side of [-1,1]){
  part(player,new THREE.BoxGeometry(.16,.065,.035),p4Amber,side*.55,2.19,.205);
  part(player,new THREE.BoxGeometry(.11,.035,.018),p4Steel,side*.55,2.19,.228);
  for(let k=0;k<3;k++)part(player,new THREE.BoxGeometry(.11,.025,.025),p4Amber,side*.43,1.43-k*.07,.275);
  const strap=part(player,new THREE.BoxGeometry(.09,.66,.045),p4Dark,side*.19,2.00,-.475);strap.rotation.z=side*-.20;
  part(player,new THREE.BoxGeometry(.22,.18,.12),p4Fabric,side*.22,1.66,-.50);
  part(player,new THREE.BoxGeometry(.13,.035,.025),p4Steel,side*.22,1.70,-.565);
}
part(player,new THREE.BoxGeometry(.24,.12,.06),p4Dark,0,2.34,-.49);
for(let k=0;k<3;k++)part(player,new THREE.BoxGeometry(.06,.018,.018),p4Steel,-.06+k*.06,2.34,-.525);

function makeZombie(x,z,index=0){
  const g=new THREE.Group();scene.add(g);const skin=index%2?skinA:skinB,shirt=index%3?shirtA:shirtB;const limbs={arms:[],forearms:[],legs:[]};
  const torso=part(g,new THREE.CapsuleGeometry(.39,.78,8,16),shirt.clone(),0,1.43,0);torso.rotation.x=-.12;
  part(g,new THREE.BoxGeometry(.72,.58,.42),shirt,0,1.77,.015);
  // layered ragged shoulder and chest panels
  for(let side of [-1,1]){let sh=part(g,new THREE.SphereGeometry(.22,16,12),tornMat,side*.48,1.92,.015);sh.scale.set(1,.8,1.2);part(g,new THREE.BoxGeometry(.20,.40,.08),shirt,side*.28,1.51,.245).rotation.z=side*.08;}
  part(g,new THREE.BoxGeometry(.40,.22,.08),tornMat,0,1.83,.245);
  // head, ears, brow, nose, jaw and visible worn teeth
  part(g,new THREE.CylinderGeometry(.12,.15,.22,12),skin,0,2.23,.02);
  part(g,new THREE.SphereGeometry(.34,24,18),skin,0,2.55,.035);
  part(g,new THREE.BoxGeometry(.52,.12,.11),rotten,0,2.72,.29);
  part(g,new THREE.SphereGeometry(.09,12,10),skin,0,2.51,.33).scale.set(.7,1,.7);
  part(g,new THREE.BoxGeometry(.35,.15,.12),mouthMat,0,2.34,.32);
  // More lifelike facial planes beneath the decayed skin.
  part(g,new THREE.SphereGeometry(.235,20,14),skin,0,2.39,.12).scale.set(1,.72,.8);
  part(g,new THREE.SphereGeometry(.075,12,10),skin,0,2.49,.34).scale.set(.75,1.35,.7);
  part(g,new THREE.BoxGeometry(.19,.045,.035),rotten,0,2.30,.385);
  for(let side of [-1,1]){
    let cheek=part(g,new THREE.SphereGeometry(.12,14,10),skin,side*.22,2.43,.25);
    cheek.scale.set(1,.72,.55);
    let brow=part(g,new THREE.CapsuleGeometry(.045,.12,4,8),rotten,side*.13,2.69,.32);
    brow.rotation.z=side*.12;
    part(g,new THREE.SphereGeometry(.035,10,8),mouthMat,side*.34,2.53,.09);
  }

  for(let j=0;j<5;j++)part(g,new THREE.BoxGeometry(.035,.065,.025),toothMat,-.13+j*.065,2.39,.39);
  for(let side of [-1,1]){
    part(g,new THREE.SphereGeometry(.065,12,10),eyeMat,side*.135,2.59,.315);
    part(g,new THREE.SphereGeometry(.025,8,6),mouthMat,side*.135,2.59,.365);
    part(g,new THREE.SphereGeometry(.12,12,10),skin,side*.34,2.53,.015);
  }
  // torn sleeves, forearms and hands reaching forward
  for(let side of [-1,1]){
    let upper=part(g,new THREE.CapsuleGeometry(.14,.48,7,12),skin,side*.59,1.62,.15);upper.rotation.z=side*-.48;upper.rotation.x=-.20;limbs.arms.push({mesh:upper,side});
    part(g,new THREE.BoxGeometry(.23,.22,.28),shirt,side*.59,1.90,.12).rotation.z=side*-.42;
    let fore=part(g,new THREE.CapsuleGeometry(.115,.42,7,12),skin,side*.78,1.30,.35);fore.rotation.z=side*-.15;fore.rotation.x=-.30;limbs.forearms.push({mesh:fore,side});
    part(g,new THREE.SphereGeometry(.13,12,10),rotten,side*.80,1.05,.40);
    for(let k=0;k<3;k++){let finger=part(g,new THREE.CapsuleGeometry(.025,.13,4,7),skin,side*.80+(k-1)*.065,.96,.49);finger.rotation.x=-.45;}
    let leg=part(g,new THREE.CapsuleGeometry(.16,.52,7,12),pantsMat,side*.22,.55,0);leg.rotation.z=side*.07;limbs.legs.push({mesh:leg,side});
    part(g,new THREE.BoxGeometry(.28,.16,.40),tornMat,side*.22,.16,.11);
    // ripped cloth strips hanging from one hip
    if(side===-1){part(g,new THREE.BoxGeometry(.12,.36,.055),tornMat,-.39,1.26,.25).rotation.z=-.2;part(g,new THREE.BoxGeometry(.08,.24,.05),skin,-.30,1.10,.29).rotation.z=.3;}
  }
  part(g,new THREE.BoxGeometry(.24,.12,.34),tornMat,0,1.12,.04);
  // Extra layered wounds/cloth patches are stylized, non-graphic surface details.
  for(let side of [-1,1]){addDetail(g,new THREE.BoxGeometry(.19,.12,.025),tornMat,side*.22,1.58,.27,0,0,side*.16);addDetail(g,new THREE.BoxGeometry(.11,.08,.035),metalMat,side*.31,1.79,.22,0,0,side*.25);}
  addDetail(g,new THREE.BoxGeometry(.16,.09,.035),mouthMat,0,2.28,.34);
  // Cloth folds, torn seams and layered waist fabric create a less toy-like silhouette.
  for(let side of [-1,1]){
    let fold=addDetail(g,new THREE.CapsuleGeometry(.025,.34,4,7),tornMat,side*.30,1.46,.235,0,0,side*.18);
    fold.scale.set(1,1,.55);
    addDetail(g,new THREE.BoxGeometry(.20,.07,.045),shirt,side*.25,1.20,.20,0,0,side*.18);
  }
  // Neck tendons, belt and worn boot cuffs.
  addDetail(g,new THREE.TorusGeometry(.28,.035,7,16),tornMat,0,1.12,0,Math.PI/2,0,0);
  for(let side of [-1,1])addDetail(g,new THREE.BoxGeometry(.29,.055,.34),rubber,side*.22,.105,.12);
  // Distinct silhouette kits: scavenged helmets, hoods, shoulder pads and utility belts.
  const variant=index%4;
  if(variant===0){
    part(g,new THREE.SphereGeometry(.37,18,12,0,Math.PI*2,0,Math.PI*.55),tornMat,0,2.73,.02);
    part(g,new THREE.BoxGeometry(.62,.07,.15),metalMat,0,2.66,.08);
  }else if(variant===1){
    const hood=part(g,new THREE.SphereGeometry(.40,18,14),shirt.clone(),0,2.55,-.02);hood.scale.set(1.08,1.12,1.02);
    part(g,new THREE.BoxGeometry(.14,.28,.09),tornMat,.27,2.48,.18);
  }else if(variant===2){
    part(g,new THREE.BoxGeometry(.48,.16,.13),shirt,0,2.78,.02);
    part(g,new THREE.BoxGeometry(.16,.12,.10),metalMat,.20,2.77,.09);
  }else{
    part(g,new THREE.BoxGeometry(.56,.12,.13),tornMat,0,2.79,.02);
    part(g,new THREE.BoxGeometry(.12,.28,.09),shirt,-.29,2.58,.02);
  }
  // Extra character-readability pass: layered collars, cloth seams and distinct facial expression.
  const zombieEye=new THREE.MeshStandardMaterial({color:0xff8a68,emissive:0x8d2418,emissiveIntensity:.75,roughness:.3});
  for(let side of [-1,1]){
    part(g,new THREE.SphereGeometry(.043,12,9),zombieEye,side*.13,2.59,.365);
    part(g,new THREE.CapsuleGeometry(.025,.12,4,7),rotten,side*.13,2.69,.32).rotation.z=side*.14;
    part(g,new THREE.BoxGeometry(.035,.40,.022),tornMat,side*.36,1.55,.23).rotation.z=side*.12;
    part(g,new THREE.BoxGeometry(.16,.06,.035),shirt,side*.27,1.29,.235);
  }
  part(g,new THREE.TorusGeometry(.25,.035,6,18),tornMat,0,1.13,.01).rotation.x=Math.PI/2;
  for(let seam=0;seam<3;seam++)part(g,new THREE.BoxGeometry(.10,.025,.025),metalMat,-.10+seam*.10,1.18,.27);
  for(let side of [-1,1]){
    part(g,new THREE.BoxGeometry(.22,.18,.16),variant===2?metalMat:tornMat,side*.48,1.88,.16);
    part(g,new THREE.BoxGeometry(.12,.20,.10),shirt,side*.25,1.12,.20);
  }
  for(let i=0;i<3;i++)part(g,new THREE.BoxGeometry(.12,.14,.08),tornMat,-.18+i*.18,1.18,.23);
  // Distinct premium infected silhouettes: layered streetwear scraps, straps and weathered armor.
  const infectedAccent=pbr(index%2?0x9a7044:0x596b61,.86,.12),infectedCloth=pbr(index%2?0x292d31:0x343b34,.98,0,fabricTexture(index%2?'#292d31':'#343b34',121+index));
  // Uneven hood/neck wrap and chest harness.
  const wrap=part(g,new THREE.TorusGeometry(.235,.075,8,18),infectedCloth,0,2.18,.015);wrap.rotation.x=Math.PI/2;
  for(let side of [-1,1]){
    const shoulderGuard=part(g,new THREE.SphereGeometry(.24,14,10),index%3===0?infectedAccent:tornMat,side*.49,1.91,.04);
    shoulderGuard.scale.set(1,.65,1.15);
    const strap=part(g,new THREE.BoxGeometry(.075,.58,.045),infectedCloth,side*.24,1.58,.30);strap.rotation.z=side*.18;
    part(g,new THREE.BoxGeometry(.13,.09,.035),infectedAccent,side*.24,1.72,.33);
    // Ragged wrist wraps and asymmetrical forearm plates.
    const wrist=part(g,new THREE.TorusGeometry(.12,.025,6,14),infectedAccent,side*.78,1.16,.35);wrist.rotation.x=Math.PI/2;
    if(side===-1){const plate=part(g,new THREE.BoxGeometry(.18,.24,.07),infectedCloth,side*.77,1.36,.39);plate.rotation.z=-.25;}
  }
  // Belt buckle and torn layered waist panels.
  part(g,new THREE.BoxGeometry(.20,.10,.045),infectedAccent,0,1.14,.245);
  for(let panel=0;panel<3;panel++){
    const flap=part(g,new THREE.BoxGeometry(.13,.28,.045),panel===1?infectedCloth:tornMat,-.25+panel*.25,1.00,.18);
    flap.rotation.z=(panel-1)*.12;
  }
  // Subtle dirt-darkened facial scars and uneven eye sockets, kept stylized.
  for(let side of [-1,1]){
    const socket=part(g,new THREE.SphereGeometry(.072,10,8),mouthMat,side*.135,2.59,.333);socket.scale.set(1,.75,.45);
    part(g,new THREE.BoxGeometry(.075,.025,.018),infectedAccent,side*.20,2.46,.34).rotation.z=side*.18;
  }
  // Torn shoulder cloth strips create a more varied silhouette between infected.
  if(variant===1||variant===3){
    for(let k=0;k<2;k++){
      const strip=part(g,new THREE.BoxGeometry(.07,.34+k*.08,.035),tornMat,.43+k*.07,1.55-k*.08,.10);
      strip.rotation.z=-.18-k*.12;
    }
  }
  // Individualized scavenger details: torn hood seams, chest pockets and knee wraps.
  const scavengerTrim=pbr(index%2?0x8a704e:0x53645a,.9,.08);
  for(let side of [-1,1]){
    part(g,new THREE.BoxGeometry(.16,.20,.07),infectedCloth,side*.29,1.73,.29);
    part(g,new THREE.BoxGeometry(.12,.025,.018),scavengerTrim,side*.29,1.80,.33);
    const kneeWrap=part(g,new THREE.TorusGeometry(.145,.025,6,14),scavengerTrim,side*.22,.47,.015);kneeWrap.rotation.x=Math.PI/2;
    part(g,new THREE.BoxGeometry(.22,.08,.24),infectedCloth,side*.22,.14,.13);
    part(g,new THREE.BoxGeometry(.09,.16,.035),tornMat,side*.51,1.37,.10).rotation.z=side*.2;
  }
  part(g,new THREE.BoxGeometry(.18,.10,.05),scavengerTrim,0,1.13,.27);
  // Uneven fabric hood folds around the back of the skull.
  if(index%3===0){
    const hoodFold=part(g,new THREE.TorusGeometry(.28,.045,6,16),infectedCloth,0,2.52,-.10);hoodFold.rotation.x=Math.PI/2;
  }
  g.position.set(x,0,z);g.userData={alive:true,hp:3,phase:Math.random()*6,torso,baseY:0,limbs,variant};zombies.push(g);
}
for(let i=0;i<18;i++)makeZombie((Math.random()-.5)*330,(Math.random()-.5)*330,i);
const keys={w:false,a:false,s:false,d:false,shift:false};
let yaw=0,cameraPitch=.10,moveX=0,moveY=0,aimOffsetX=0,aimOffsetY=0,score=0,hp=100,armor=0,ammo=30,started=false,paused=false,vy=0,lastShot=0,drag=false,lastX=0,lastY=0,fireHeld=false;
let waveNumber=1,waveBreak=-1,kills=0,weaponLevel=1,weaponDamage=1,fireDelay=180;
// UPDATE 30: rotating battlefield protocols add tactical variety to every wave.
let waveProtocol='STANDARD',waveProtocolBonus=0;
// UPDATE 31: kill-chain rewards and adaptive battlefield protocols.
let dodgeUntil=0,dodgeCooldownUntil=0,dodgeVX=0,dodgeVZ=0,damageInvulnerableUntil=0;
let stamina=100;const staminaBar=$('staminaBar');const staminaValue=$('staminaValue');function updateStaminaUI(){if(staminaBar)staminaBar.style.width=stamina.toFixed(1)+'%';if(staminaValue)staminaValue.textContent=Math.round(stamina)+'%';}
let empReadyAt=0;
const arsenal=[{name:'RIFLE',mag:30,damage:1,delay:180,range:95,spread:.91},{name:'SHOTGUN',mag:8,damage:0.8,delay:620,range:24,spread:.68},{name:'SNIPER',mag:5,damage:4,delay:900,range:155,spread:.985}];let weaponIndex=0;function currentWeapon(){return arsenal[weaponIndex]}
function switchWeapon(){weaponIndex=(weaponIndex+1)%arsenal.length;ammo=Math.min(ammo,currentWeapon().mag);showToast('ĐÃ CHỌN '+currentWeapon().name+' · '+currentWeapon().mag+' VIÊN/BĂNG');updateHud();}
const supplies=[];let toastUntil=0;
function applyDamage(amount){let remaining=amount;if(armor>0){const absorbed=Math.min(armor,remaining);armor-=absorbed;remaining-=absorbed;}if(remaining>0)hp=Math.max(0,hp-remaining);updateHud();}
function showToast(message){const el=$('supplyToast');el.textContent=message;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');toastUntil=performance.now()+1900;}
// COMBAT STREAK: chain eliminations for escalating score bonuses.
let streakCount=0,streakUntil=0,credits=0;
function registerKill(basePoints){const now=performance.now();streakCount=now<streakUntil?streakCount+1:1;streakUntil=now+5200;operatorRecords.totalKills=(operatorRecords.totalKills||0)+1;operatorRecords.bestStreak=Math.max(operatorRecords.bestStreak||0,streakCount);checkCareerMedals();credits+=25;const bonus=streakCount>=2?(streakCount-1)*50:0;const chainCredit=streakCount>=5?Math.min(150,(streakCount-4)*25):0;credits+=chainCredit;score+=basePoints+bonus;if(chainCredit&&streakCount%3===2)showToast('KILL CHAIN x'+streakCount+' · +'+chainCredit+' CR');const panel=$('streakHud');if(panel){panel.style.display=streakCount>=2?'block':'none';$('streakCount').textContent='x'+streakCount;$('streakBonus').textContent=bonus?('+'+bonus+' BONUS'):'COMBO';}updateHud();}
function dropSupply(x,z,type){const g=new THREE.Group();const color=type==='med'?0x55ff9b:type==='armor'?0x62c9ff:0xffc45c;const core=new THREE.Mesh(new THREE.BoxGeometry(.72,.62,.62),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.75,metalness:.25,roughness:.32}));core.castShadow=true;g.add(core);const ring=new THREE.Mesh(new THREE.TorusGeometry(.68,.045,8,24),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8}));ring.rotation.x=Math.PI/2;ring.position.y=-.25;g.add(ring);const cross=new THREE.Mesh(new THREE.BoxGeometry(.12,.48,.08),new THREE.MeshBasicMaterial({color:0x102019}));g.add(cross);if(type==='med'){const bar=cross.clone();bar.geometry=new THREE.BoxGeometry(.48,.12,.08);g.add(bar);}else if(type==='armor'){const plate=new THREE.Mesh(new THREE.BoxGeometry(.42,.48,.10),new THREE.MeshStandardMaterial({color:0x193c54,metalness:.7,roughness:.28}));plate.position.z=.12;g.add(plate);const stripe=new THREE.Mesh(new THREE.BoxGeometry(.30,.055,.025),new THREE.MeshBasicMaterial({color:0xb9efff}));stripe.position.set(0,.12,.19);g.add(stripe);}g.position.set(x,.75,z);g.userData={type,phase:Math.random()*6};scene.add(g);supplies.push(g);}
function updateBossHud(){const boss=zombies.find(z=>z.userData.alive&&z.userData.boss);const panel=$('bossHud');if(!panel)return;panel.style.display=boss?'block':'none';if(boss){$('bossHealth').style.width=Math.max(0,boss.userData.hp/boss.userData.maxHp*100)+'%';$('bossHpText').textContent=Math.max(0,boss.userData.hp)+' / '+boss.userData.maxHp;}}
function bossShockwave(x,z){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.12,8,48),new THREE.MeshBasicMaterial({color:0xff633e,transparent:true,opacity:.9}));
  ring.rotation.x=-Math.PI/2;ring.position.set(x,.18,z);scene.add(ring);let radius=1,opacity=.9;
  const tick=()=>{radius+=.19;opacity-=.035;ring.scale.setScalar(radius);ring.material.opacity=Math.max(0,opacity);if(opacity<=0){scene.remove(ring);ring.geometry.dispose();ring.material.dispose();}else requestAnimationFrame(tick);};requestAnimationFrame(tick);
}
function triggerBossSlam(boss){
  const now=performance.now();if(boss.userData.slamReadyAt&&now<boss.userData.slamReadyAt)return;
  boss.userData.slamReadyAt=now+3600;boss.userData.slamWindupUntil=now+850;const sx=boss.position.x,sz=boss.position.z;
  showToast('⚠ BOSS ĐANG NẠP ĐÒN — NÉ RA XA!');bossShockwave(sx,sz);
  setTimeout(()=>{if(!started||!boss.userData.alive)return;const distance=Math.hypot(player.position.x-sx,player.position.z-sz);if(distance<6.5&&performance.now()>damageInvulnerableUntil){applyDamage(18);damageFx.classList.remove('pulse');void damageFx.offsetWidth;damageFx.classList.add('pulse');showToast('TRÚNG CHẤN ĐỘNG BOSS -18 HP');updateHud();}},850);
}
function spawnBoss(){const a=Math.random()*Math.PI*2,r=78;const boss=makeZombie(player.position.x+Math.cos(a)*r,player.position.z+Math.sin(a)*r,99+waveNumber);boss.scale.setScalar(1.72);boss.userData.boss=true;boss.userData.hp=Math.round((75+waveNumber*5)*difficultyProfiles[missionDifficulty].hp);boss.userData.maxHp=boss.userData.hp;boss.userData.speed=0.72;boss.userData.phase=Math.random()*6;boss.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){if(o.material===skinA||o.material===skinB){o.material=o.material.clone();o.material.color.setHex(0x46534a);}if(o.material===shirtA||o.material===shirtB){o.material=o.material.clone();o.material.color.setHex(0x292d35);}}});const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),new THREE.MeshStandardMaterial({color:0x342b2b,metalness:.5,roughness:.45}));crown.position.set(0,3.15,.02);crown.castShadow=true;boss.add(crown);for(let side of [-1,1]){const pa=new THREE.Mesh(new THREE.BoxGeometry(.18,.72,.18),new THREE.MeshStandardMaterial({color:0x9a633d,metalness:.55}));pa.position.set(side*.52,2.05,.02);pa.rotation.z=side*-.28;boss.add(pa);}showToast('⚠ BOSS ĐỘT BIẾN ĐÃ XUẤT HIỆN');$('wave').textContent=`ĐỢT ${waveNumber} — BOSS ĐỘT BIẾN ĐANG TẤN CÔNG`;updateBossHud();}
function launchNextWave(){operatorRecords.wave=Math.max(operatorRecords.wave||1,waveNumber+1);checkCareerMedals();saveOperatorRecords();const clearReward=Math.round(100*difficultyProfiles[missionDifficulty].reward);credits+=clearReward;showToast('KHU VỰC AN TOÀN · +'+clearReward+' CR');waveNumber++;const protocols=[{name:'OVERDRIVE',hp:1,speed:1.32,bonus:75,color:0xff5638,fog:.00125},{name:'FORTIFIED',hp:1.7,speed:.82,bonus:125,color:0x458dff,fog:.00085},{name:'SWARM',hp:.78,speed:1.12,bonus:100,color:0x72e64c,fog:.00105},{name:'ION STORM',hp:1.12,speed:1.08,bonus:150,color:0x8a55ff,fog:.0013},{name:'STANDARD',hp:1,speed:1,bonus:50,color:0x48e6d2,fog:.00065}];const protocol=protocols[(waveNumber-2)%protocols.length];waveProtocol=protocol.name;waveProtocolBonus=protocol.bonus;scene.fog=new THREE.FogExp2(protocol.color,protocol.fog);
if(protocol.name==='ION STORM'){for(let z of zombies){if(z.userData.alive&&!z.userData.boss){z.userData.hp*=1.12;z.userData.speed=(z.userData.speed||1.25)*1.08;z.userData.specialType=z.userData.specialType||'IONIZED';}}}showToast('BATTLEFIELD PROTOCOL: '+waveProtocol+' · THREAT MODIFIER');const count=Math.min(Math.round((8+waveNumber*3)*difficultyProfiles[missionDifficulty].count),44);for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,r=58+Math.random()*48;const z=makeZombie(player.position.x+Math.cos(a)*r,player.position.z+Math.sin(a)*r,i+waveNumber);z.userData.hp=3+Math.floor((waveNumber-1)/3);
// UPDATE 14: wave-based special infected with distinct silhouettes, speed and durability.
if(i%9===5){z.userData.specialType='BRUTE';z.userData.hp*=3.2;z.userData.speed=.72;z.scale.setScalar(1.34);z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x4c2630),.58);if(o.material.emissive)o.material.emissive.setHex(0x26050b);}});}
else if(i%7===3){z.userData.specialType='RUNNER';z.userData.hp=Math.max(2,z.userData.hp*.75);z.userData.speed=2.65;z.scale.setScalar(.88);z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x6a8d42),.48);}});}
else if(i%11===8){z.userData.specialType='GLOW';z.userData.hp*=1.65;z.userData.speed=1.05;z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x247f79),.5);if(o.material.emissive){o.material.emissive.setHex(0x064c42);o.material.emissiveIntensity=.42;}}});}
// UPDATE 29: PHASER infected — armored flankers that strafe, then surge toward the player.
else if(i%13===10){z.userData.specialType='PHASER';z.userData.hp*=1.9;z.userData.speed=1.42;z.userData.phaseSide=(i%2?1:-1);z.userData.phaseShift=0;z.scale.setScalar(1.08);z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x253c62),.68);if(o.material.emissive){o.material.emissive.setHex(0x103d9b);o.material.emissiveIntensity=.75;}}});const blade=new THREE.Mesh(new THREE.BoxGeometry(.13,.62,.12),new THREE.MeshStandardMaterial({color:0x1d5eea,emissive:0x155dff,emissiveIntensity:1.4,metalness:.65}));blade.position.set(.48,1.75,.02);blade.rotation.z=-.35;z.add(blade);}
else if(i%17===12){z.userData.specialType='TOXIC';z.userData.hp*=1.55;z.userData.speed=.92;z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x45c77a),.72);if(o.material.emissive){o.material.emissive.setHex(0x0b6b38);o.material.emissiveIntensity=.8;}}});const sacs=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),new THREE.MeshStandardMaterial({color:0x62ef9a,emissive:0x16864c,emissiveIntensity:1}));sacs.position.set(.42,1.7,.02);z.add(sacs);}
else if(i%19===14){z.userData.specialType='STALKER';z.userData.hp*=1.2;z.userData.speed=2.05;z.scale.setScalar(.92);z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x263d49),.7);o.material.transparent=true;o.material.opacity=.88;}});}
else if(i%23===17){z.userData.specialType='SAPPER';z.userData.hp*=1.15;z.userData.speed=1.85;z.userData.blastRadius=7;z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x8a4b20),.72);}});const charge=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),new THREE.MeshStandardMaterial({color:0xff8a26,emissive:0xff4b08,emissiveIntensity:1.8}));charge.position.set(0,1.72,-.35);z.add(charge);}
else if(i%29===21){z.userData.specialType='TANK';z.userData.hp*=5.2;z.userData.speed=.58;z.scale.setScalar(1.48);z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x4c555b),.72);}});const plate=new THREE.Mesh(new THREE.BoxGeometry(.9,.52,.22),new THREE.MeshStandardMaterial({color:0x28363e,metalness:.72,roughness:.38}));plate.position.set(0,1.95,.30);z.add(plate);}
else if(i%31===26){z.userData.specialType='MEDIC';z.userData.hp*=1.35;z.userData.speed=.88;z.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0x5b9a6c),.62);}});const cross=new THREE.Mesh(new THREE.BoxGeometry(.16,.62,.08),new THREE.MeshStandardMaterial({color:0x8affad,emissive:0x20aa55,emissiveIntensity:1.3}));cross.position.set(0,2.12,.38);z.add(cross);}}// UPDATE 27: elite infected roster, scaling and clear visual identity.
for(let i=0;i<zombies.length;i++){const z=zombies[i];if(!z.userData.alive||z.userData.boss||z.userData.waveElite)continue;if(i%13===waveNumber%13){z.userData.waveElite=true;z.userData.hp*=2.35;z.userData.speed=(z.userData.speed||1.25)*.82;z.userData.specialType='ELITE';z.userData.elitePulse=new THREE.MeshStandardMaterial({color:0x542d68,emissive:0x8d35d0,emissiveIntensity:1.4,metalness:.35,roughness:.25});const crest=new THREE.Mesh(new THREE.BoxGeometry(.46,.16,.12),z.userData.elitePulse);crest.position.set(0,2.85,.18);crest.rotation.z=.12;z.add(crest);const shoulder=new THREE.Mesh(new THREE.BoxGeometry(.72,.22,.20),z.userData.elitePulse);shoulder.position.set(0,2.10,0);z.add(shoulder);}}
// Apply wave-wide protocol after special infected and elite tagging.
for(const z of zombies){if(!z.userData.alive||z.userData.boss)continue;z.userData.hp=Math.max(1,Math.round(z.userData.hp*protocol.hp*difficultyProfiles[missionDifficulty].hp));z.userData.maxHp=z.userData.hp;z.userData.speed=(z.userData.speed||1.25)*protocol.speed*difficultyProfiles[missionDifficulty].speed;z.userData.protocol=waveProtocol;}
if(waveNumber%5===0)spawnBoss();else $('wave').textContent=`ĐỢT ${waveNumber} — ${count} INFECTED · ELITE / RUNNER / BRUTE / GLOW`;if(waveNumber>1)showToast('⚠ THREAT ROSTER: RUNNER · BRUTE · GLOW · PHASER · ION STORM');updateHud();}
function updateHud(){$('score').textContent=String(score).padStart(4,'0');if($('credits'))$('credits').textContent=String(credits).padStart(3,'0');if($('waveNum'))$('waveNum').textContent=String(waveNumber).padStart(2,'0');$('zombies').textContent=zombies.filter(z=>z.userData.alive).length;$('ammo').textContent=ammo+' / ∞';$('healthbar').style.width=hp+'%';if($('armorbar'))$('armorbar').style.width=armor/60*100+'%';if($('weaponLevel'))$('weaponLevel').textContent=currentWeapon().name+' · LV.'+weaponLevel;$('ammo').textContent=ammo+' / '+currentWeapon().mag;}
function reload(){ammo=currentWeapon().mag;showToast(currentWeapon().name+' ĐÃ NẠP ĐẠN');updateHud();}
const flashMat=new THREE.MeshBasicMaterial({color:0xffd58a});const flash=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),flashMat);flash.visible=false;scene.add(flash);const muzzleLight=new THREE.PointLight(0xffa34b,0,9,2);scene.add(muzzleLight);let flashUntil=0,shotKick=0;

// UPDATE 13: floating damage readout + impact sparks for clearer combat feedback.
function damagePopup(target, amount, critical=false){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=96;
  const ctx=canvas.getContext('2d');ctx.font='900 48px Arial';ctx.textAlign='center';ctx.lineWidth=8;ctx.strokeStyle='#101820';ctx.strokeText(critical?'CRIT '+Math.round(amount):'-'+Math.round(amount),128,62);ctx.fillStyle=critical?'#ffd45b':'#f4fbff';ctx.fillText(critical?'CRIT '+Math.round(amount):'-'+Math.round(amount),128,62);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sprite.scale.set(3.1,1.15,1);sprite.position.copy(target.position);sprite.position.y+=3.35;scene.add(sprite);sprite.userData.life=0.85;sprite.userData.startY=sprite.position.y;damageSprites.push(sprite);
  const burst=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshBasicMaterial({color:critical?0xffc34b:0x8ef5ff,transparent:true,opacity:.8}));burst.position.copy(target.position);burst.position.y+=1.7;scene.add(burst);burst.userData.life=.24;impactBursts.push(burst);
}
const damageSprites=[],impactBursts=[];
function shoot(){if(!started||ammo<=0)return;const gun=currentWeapon();let now=performance.now();if(now-lastShot<gun.delay)return;lastShot=now;ammo--;updateHud();flash.position.set(player.position.x+Math.sin(yaw)*1.7,player.position.y+2.05,player.position.z+Math.cos(yaw)*1.7);flash.visible=true;flash.scale.setScalar(gun.name==='SHOTGUN'?1.5:.7+Math.random()*.8);muzzleLight.position.copy(flash.position);muzzleLight.intensity=gun.name==='SNIPER'?7:4.5;shotKick=gun.name==='SHOTGUN'?.24:.12;flashUntil=now+65;let aimYaw=yaw+aimOffsetX*.72;let aimPitch=-aimOffsetY*.62;let dir=new THREE.Vector3(Math.sin(aimYaw)*Math.cos(aimPitch),Math.sin(aimPitch),Math.cos(aimYaw)*Math.cos(aimPitch)).normalize();let target=null,best=gun.range;for(let z of zombies){if(!z.userData.alive)continue;let to=z.position.clone().sub(player.position);to.y-=2.05;let dist=to.length();to.normalize();if(dir.dot(to)>(z.userData.boss?Math.max(.58,gun.spread-.12):gun.spread)&&dist<best){best=dist;target=z;}}if(target){const isHeadshot=aimPitch>.075&&gun.name!=='SHOTGUN';const reticle=$('aimReticle');if(reticle){reticle.classList.remove('hit-confirm','head-confirm');void reticle.offsetWidth;reticle.classList.add(isHeadshot?'head-confirm':'hit-confirm');setTimeout(()=>reticle.classList.remove('hit-confirm','head-confirm'),180);}const multiplier=(gun.name==='SHOTGUN'?5:1)*(isHeadshot?2.25:1);const dealt=weaponDamage*gun.damage*multiplier;damagePopup(target,dealt,isHeadshot);target.userData.hp-=dealt;target.userData.hitUntil=now+160;if(isHeadshot)showToast('🎯 HEADSHOT! · SÁT THƯƠNG X2.25');target.position.addScaledVector(dir,target.userData.boss?.35:gun.name==='SHOTGUN'?.65:1.4);if(target.userData.hp<=0){target.userData.alive=false;target.visible=false;registerKill(target.userData.boss?2500:(target.userData.waveElite?650:(isHeadshot?250:100)));if(target.userData.protocol&&target.userData.protocol!=='STANDARD'&&Math.random()<.12){credits+=waveProtocolBonus;showToast('PROTOCOL BONUS · +'+waveProtocolBonus+' CR');}kills++;if(target.userData.waveElite){credits+=35;showToast('ELITE INFECTED ELIMINATED · +35 CR');}if(isHeadshot&&!target.userData.boss)credits+=10;if(target.userData.boss){weaponLevel=Math.min(5,weaponLevel+1);weaponDamage=weaponLevel;armor=Math.min(60,armor+20);ammo=Math.min(currentWeapon().mag,ammo+Math.min(30,currentWeapon().mag));showToast('BOSS ĐÃ BỊ HẠ! +2500 ĐIỂM · SÚNG LÊN LV.'+weaponLevel);updateHud();const blast=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xffa34a,transparent:true,opacity:.85}));blast.position.copy(target.position);blast.position.y=2;scene.add(blast);let scale=1;const boom=()=>{scale+=.22;blast.scale.setScalar(scale);blast.material.opacity=Math.max(0,blast.material.opacity-.07);if(blast.material.opacity<=0){scene.remove(blast);blast.geometry.dispose();blast.material.dispose();}else requestAnimationFrame(boom);};requestAnimationFrame(boom);}else if(kills%6===0){dropSupply(target.position.x,target.position.z,'armor');showToast('TIẾP TẾ GIÁP XUẤT HIỆN');}else if(kills%4===0){dropSupply(target.position.x,target.position.z,(kills/4)%2?'ammo':'med');showToast((kills/4)%2?'TIẾP TẾ ĐẠN XUẤT HIỆN':'TÚI CỨU THƯƠNG XUẤT HIỆN');}}updateHud();updateBossHud();}}

function jump(){if(player.position.y<.05)vy=8;}
function dodge(){const now=performance.now();if(!started||now<dodgeCooldownUntil)return;const forward=new THREE.Vector3(-Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(forward.z,0,-forward.x);let v=forward.multiplyScalar(-moveY).add(right.multiplyScalar(moveX));if(v.length()<.18)v=forward.clone();const len=v.length()||1;dodgeVX=v.x/len;dodgeVZ=v.z/len;dodgeUntil=now+430;dodgeCooldownUntil=now+2600;damageInvulnerableUntil=now+520;showToast('LĂN NÉ! MIỄN NHIỄM SÁT THƯƠNG');const b=$('dodge');if(b)b.classList.add('cooldown');}

function empPulse(){
 const now=performance.now();if(!started||paused||now<empReadyAt){if(now<empReadyAt)showToast('EMP ĐANG HỒI · 18 GIÂY');return;}empReadyAt=now+18000;
 let affected=0;for(const z of zombies){if(!z.userData.alive)continue;const d=Math.hypot(z.position.x-player.position.x,z.position.z-player.position.z);if(d<32){z.userData.slowUntil=now+(z.userData.boss?2600:4500);affected++;if(z.userData.boss){z.userData.hp=Math.max(1,z.userData.hp-8);updateBossHud();}else{z.userData.hp-=Math.max(1,Math.round(1.5+weaponDamage*.35));z.userData.hitUntil=now+500;if(z.userData.hp<=0){z.userData.alive=false;z.visible=false;registerKill(90);}}}}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.16,10,64),new THREE.MeshBasicMaterial({color:0x63dfff,transparent:true,opacity:.95}));ring.rotation.x=-Math.PI/2;ring.position.set(player.position.x,.22,player.position.z);scene.add(ring);
 let radius=1,opacity=.95;const pulseFx=()=>{radius+=1.2;opacity-=.035;ring.scale.setScalar(radius);ring.material.opacity=Math.max(0,opacity);if(opacity>0)requestAnimationFrame(pulseFx);else{scene.remove(ring);ring.geometry.dispose();ring.material.dispose();}};requestAnimationFrame(pulseFx);
 const b=$('emp');if(b)b.classList.add('cooldown');updateHud();showToast('EMP TITAN · '+affected+' ĐỊCH BỊ LÀM CHẬM · HỒI 18 GIÂY');
}
// FIX 39 — working skin palette; avoids undefined palette/material references.
const operatorLooks=[
{name:'VANGUARD',camo:0x9ca18b,vest:0x333e3d,armor:0x596565,accent:0x55e6ff},
{name:'SHADOW',camo:0x303943,vest:0x171f29,armor:0x263545,accent:0x6c9dff},
{name:'DESERT',camo:0xb7a078,vest:0x514332,armor:0x8d7956,accent:0xffc66b},
{name:'TOXIC',camo:0x586f50,vest:0x273a2d,armor:0x465b42,accent:0x7dff79},
{name:'CRIMSON',camo:0x765452,vest:0x35262b,armor:0x68404a,accent:0xff627d}];
let operatorSkin=0;
function cycleOperatorSkin(){operatorSkin=(operatorSkin+1)%operatorLooks.length;const look=operatorLooks[operatorSkin];
camo.color.setHex(look.camo);vestMat.color.setHex(look.vest);armorMat.color.setHex(look.armor);
u19Shell.color.setHex(look.armor);u19Ceramic.color.setHex(look.armor);u19Glow.color.setHex(look.accent);u19Glow.emissive.setHex(look.accent);
u28Titan.color.setHex(look.armor);u28Glow.color.setHex(look.accent);u28Glow.emissive.setHex(look.accent);
exoArmorMat.color.setHex(look.armor);exoEdgeMat.color.setHex(look.accent);exoEdgeMat.emissive.setHex(look.accent);
showToast('BỘ NGOẠI HÌNH: '+look.name);}

// UPDATE 17 — animated EXO operator cosmetic pass: chest reactor, visor status and shoulder beacon.
const exoCoreMat=new THREE.MeshStandardMaterial({color:0x5bd7ed,emissive:0x22b9d8,emissiveIntensity:1.4,metalness:.35,roughness:.22});
const exoCore=part(player,new THREE.SphereGeometry(.075,16,12),exoCoreMat,0,1.91,.515);
const visorGlow=part(player,new THREE.BoxGeometry(.24,.025,.025),exoCoreMat,0,2.47,.22);
const shoulderBeacons=[];for(const side of [-1,1]){const b=part(player,new THREE.SphereGeometry(.045,10,8),exoCoreMat,side*.58,2.30,.12);shoulderBeacons.push(b);}
const exoPulseParts=[exoCore,visorGlow,...shoulderBeacons];
// UPDATE 18 — EXO Mk-II silhouette cosmetics: rear stabilizer fins, plated knees and illuminated leg rails.
const exoArmorMat=new THREE.MeshStandardMaterial({color:0x202b39,metalness:.82,roughness:.24});
const exoEdgeMat=new THREE.MeshStandardMaterial({color:0x5bd7ed,emissive:0x16758a,emissiveIntensity:1.25,metalness:.5,roughness:.22});
const exoFins=[];
for(const side of [-1,1]){
  const fin=part(player,new THREE.BoxGeometry(.16,.48,.10),exoArmorMat,side*.48,2.02,-.30);fin.rotation.z=side*-.24;fin.rotation.x=-.18;exoFins.push(fin);
  const finEdge=part(player,new THREE.BoxGeometry(.025,.34,.025),exoEdgeMat,side*.52,2.03,-.245);finEdge.rotation.z=side*-.24;exoPulseParts.push(finEdge);
  const knee=part(player,new THREE.BoxGeometry(.22,.20,.10),exoArmorMat,side*.20,.79,.19);knee.rotation.z=side*.08;
  const kneeMark=part(player,new THREE.BoxGeometry(.11,.025,.025),exoEdgeMat,side*.20,.82,.25);exoPulseParts.push(kneeMark);
  const shinRail=part(player,new THREE.BoxGeometry(.035,.30,.035),exoEdgeMat,side*.25,.53,.20);shinRail.rotation.z=side*.06;exoPulseParts.push(shinRail);
}
const exoBackpack=part(player,new THREE.BoxGeometry(.38,.42,.20),exoArmorMat,0,2.05,-.25);
const exoBackVent=[];for(let i=0;i<4;i++){const v=part(player,new THREE.BoxGeometry(.24,.035,.025),exoEdgeMat,0,1.91+i*.09,-.365);exoBackVent.push(v);exoPulseParts.push(v);}
// UPDATE 27 — TOTAL OVERHAUL operator: layered chest plates, angular shoulder guards, thigh modules and reactor side rings.
const overhaulPlates=[];
for(const side of [-1,1]){
 const shoulderShell=part(player,new THREE.BoxGeometry(.34,.23,.28),exoArmorMat,side*.53,2.27,.02);shoulderShell.rotation.z=side*-.18;shoulderShell.rotation.x=-.12;
 const shoulderStripe=part(player,new THREE.BoxGeometry(.20,.035,.035),exoEdgeMat,side*.53,2.34,.17);shoulderStripe.rotation.z=side*-.18;overhaulPlates.push(shoulderStripe);
 const chestWing=part(player,new THREE.BoxGeometry(.20,.32,.12),exoArmorMat,side*.22,1.98,.40);chestWing.rotation.z=side*-.16;
 const thighModule=part(player,new THREE.BoxGeometry(.18,.28,.11),exoArmorMat,side*.20,.42,.15);thighModule.rotation.z=side*.08;
 const thighGlow=part(player,new THREE.BoxGeometry(.10,.025,.025),exoEdgeMat,side*.20,.48,.22);overhaulPlates.push(thighGlow);
 const reactorRing=part(player,new THREE.TorusGeometry(.115,.018,8,28),exoEdgeMat,side*.14,1.91,.52);reactorRing.rotation.y=.35;overhaulPlates.push(reactorRing);
}
const chestChevron=part(player,new THREE.BoxGeometry(.48,.055,.06),exoEdgeMat,0,2.12,.49);chestChevron.rotation.z=Math.PI*.0;overhaulPlates.push(chestChevron);
const helmetCrest=part(player,new THREE.BoxGeometry(.10,.20,.12),exoArmorMat,0,2.56,-.03);helmetCrest.rotation.x=-.22;



document.querySelectorAll('[data-map]').forEach(btn=>btn.addEventListener('click',()=>setMapTheme(btn.dataset.map)));setMapTheme('CITY');
document.querySelectorAll('[data-difficulty]').forEach(btn=>btn.addEventListener('click',()=>{missionDifficulty=btn.dataset.difficulty;document.querySelectorAll('[data-difficulty]').forEach(b=>b.classList.toggle('selected',b===btn));const info=$('difficultyInfo');if(info)info.textContent=difficultyProfiles[missionDifficulty].info+' · '+difficultyProfiles[missionDifficulty].label;}));
function begin(){started=true;paused=false;$('overlay').style.display='none';$('pauseOverlay').style.display='none';$('wave').textContent='ĐỢT 1 — ZOMBIE ĐANG TẤN CÔNG';showToast('CHIẾN DỊCH '+difficultyProfiles[missionDifficulty].label+' · SẴN SÀNG');}
gameBootReady=true;if(deployQueued){begin();}else if(deployButton){deployButton.disabled=false;deployButton.innerHTML='<span>▶</span> DEPLOY NOW';deployButton.style.opacity='1';}if(deployButton){deployButton.addEventListener('pointerup',()=>{if(gameBootReady&&!started)begin();});}
function togglePause(){if(!started)return;paused=!paused;fireHeld=false;moveX=moveY=0;knob.style.transform='translate(0,0)';$('pauseOverlay').style.display=paused?'grid':'none';$('pauseBtn').textContent=paused?'▶':'Ⅱ';}
$('pauseBtn').addEventListener('click',togglePause);$('skinBtn').addEventListener('click',cycleOperatorSkin);
$('settingsBtn').onclick=()=> $('settingsPanel').classList.toggle('open');
$('lookSensitivity').oninput=e=>{lookSensitivity=+e.target.value;$('lookValue').textContent=lookSensitivity.toFixed(1)+'×';};
$('reticleScale').oninput=e=>{const v=+e.target.value;reticle.style.transform='translate(-50%,-50%) scale('+v+')';$('reticleValue').textContent=v.toFixed(1)+'×';};
$('fovSlider').oninput=e=>{camera.fov=+e.target.value;camera.updateProjectionMatrix();$('fovValue').textContent=e.target.value+'°';};
$('resumeBtn').addEventListener('click',togglePause);
$('restartBtn').addEventListener('click',()=>location.reload());
$('gameRestartBtn').addEventListener('click',()=>location.reload());
$('shopToggle').onclick=()=>{$('shopPanel').classList.toggle('open');};$('shopClose').onclick=()=>{$('shopPanel').classList.remove('open');};document.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const item=btn.dataset.buy;const cost={med:120,armor:100,ammo:60,damage:250}[item];if(credits<cost){showToast('KHÔNG ĐỦ TÍN DỤNG');return;}if(item==='med'&&hp>=100){showToast('SỨC KHỎE ĐÃ ĐẦY');return;}if(item==='armor'&&armor>=60){showToast('GIÁP ĐÃ ĐẦY');return;}if(item==='damage'&&weaponLevel>=5){showToast('SÁT THƯƠNG ĐÃ ĐẠT CẤP TỐI ĐA');return;}credits-=cost;if(item==='med')hp=Math.min(100,hp+45);if(item==='armor')armor=Math.min(60,armor+35);if(item==='ammo')ammo=currentWeapon().mag;if(item==='damage'){weaponLevel=Math.min(5,weaponLevel+1);weaponDamage=weaponLevel;}showToast('ĐÃ MUA THÀNH CÔNG · '+cost+' CR');updateHud();}));
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true;try{$('fire').setPointerCapture(e.pointerId);}catch(_){}shoot();});$('fire').addEventListener('pointerup',e=>{e.preventDefault();fireHeld=false;});$('fire').addEventListener('pointercancel',()=>fireHeld=false);$('fire').addEventListener('lostpointercapture',()=>fireHeld=false);addEventListener('pointerup',()=>fireHeld=false);$('reload').onclick=reload;$('jump').onclick=jump;$('switchWeapon').onclick=switchWeapon;$('dodge').addEventListener('pointerdown',e=>{e.preventDefault();dodge();});$('emp').addEventListener('pointerdown',e=>{e.preventDefault();empPulse();});
const stick=$('stick'),knob=$('knob');let stickId=null;stick.style.touchAction='none';stick.addEventListener('pointerdown',e=>{e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(stickId);setStick(e);});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)setStick(e);});function setStick(e){let r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=Math.min(42,r.width*.34);if(len>max){dx=dx/len*max;dy=dy/len*max;}let mag=Math.min(1,len/max);if(mag<.10){moveX=moveY=0;dx=dy=0;}else{moveX=dx/max;moveY=dy/max;}knob.style.transform=`translate(${dx}px,${dy}px)`;}function resetStick(){stickId=null;moveX=moveY=0;knob.style.transform='translate(0,0)';}stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);stick.addEventListener('lostpointercapture',resetStick);addEventListener('pointerup',e=>{if(e.pointerId===stickId)resetStick();});
const map=$('map').getContext('2d');function drawMap(){map.clearRect(0,0,140,140);map.fillStyle='#15232a';map.fillRect(0,0,140,140);map.strokeStyle='#65716d';map.globalAlpha=.5;for(let i=0;i<140;i+=28){map.beginPath();map.moveTo(i,0);map.lineTo(i,140);map.moveTo(0,i);map.lineTo(140,i);map.stroke();}map.globalAlpha=1;for(let z of zombies){if(!z.userData.alive)continue;let x=70+(z.position.x-player.position.x)*.22,y=70+(z.position.z-player.position.z)*.22;if(x>2&&x<138&&y>2&&y<138){map.fillStyle='#ff775b';map.beginPath();map.arc(x,y,3,0,7);map.fill();}}map.fillStyle='#7cf5ff';map.beginPath();map.arc(70,70,4,0,7);map.fill();}
// SURVIVAL POLISH: reusable dust puffs, impact sparks and sprint feedback
const dustParticleMat=new THREE.PointsMaterial({color:0xb8a58a,size:.22,transparent:true,opacity:.48,depthWrite:false});
const dustGeo=new THREE.BufferGeometry();const dustPos=new Float32Array(90*3);dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dust=new THREE.Points(dustGeo,dustParticleMat);scene.add(dust);let dustTick=0;
const damageFx=document.createElement('div');damageFx.id='damageFx';document.body.appendChild(damageFx);
function updateSupportDrone(now,elapsed,dt){
  const targetPos=new THREE.Vector3(player.position.x+Math.sin(yaw+1.1)*2.4,player.position.y+3.8+Math.sin(elapsed*2.2)*.22,player.position.z-Math.cos(yaw+1.1)*2.4);
  supportDrone.position.lerp(targetPos,.075);supportDrone.rotation.y+=dt*.9;droneRing.rotation.z+=dt*1.8;
  if(now<droneNextShot||!started)return;
  let target=null,best=32;
  for(const z of zombies){if(!z.userData.alive||z.userData.boss)continue;const d=z.position.distanceTo(player.position);if(d<best){best=d;target=z;}}
  if(!target)return;droneNextShot=now+2850;target.userData.hp-=1.25;target.userData.hitUntil=now+180;
  const points=[supportDrone.position.clone(),new THREE.Vector3(target.position.x,1.8,target.position.z)];const beam=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x66eaff,transparent:true,opacity:.95}));scene.add(beam);
  setTimeout(()=>{scene.remove(beam);beam.geometry.dispose();beam.material.dispose();},115);
  if(target.userData.hp<=0){target.userData.alive=false;target.visible=false;registerKill(100);kills++;if(kills%6===0)dropSupply(target.position.x,target.position.z,'armor');else if(kills%4===0)dropSupply(target.position.x,target.position.z,(kills/4)%2?'ammo':'med');updateHud();}
}
// UPDATE 20 — TITAN AEGIS operator silhouette: extra layered armor, animated reactor vents and tactical holographic accents.
const titanArmor=pbr(0x202d37,.28,.78),titanGold=pbr(0xe0b45f,.32,.72),titanGlow=new THREE.MeshStandardMaterial({color:0x9cf7ff,emissive:0x2aa5c4,emissiveIntensity:1.45,metalness:.22,roughness:.22});
const titanPulse=[];
// Heavy collar and chest shield with glowing segmented reactor frame.
const collar=part(player,new THREE.BoxGeometry(.58,.16,.22),titanArmor,0,2.38,.04);collar.rotation.x=-.12;
for(let side of [-1,1]){
 const chestWing=part(player,new THREE.BoxGeometry(.16,.40,.12),titanArmor,side*.37,2.02,.43);chestWing.rotation.z=side*-.22;
 const wingStripe=part(player,new THREE.BoxGeometry(.045,.31,.035),titanGlow,side*.43,2.03,.50);wingStripe.rotation.z=side*-.22;titanPulse.push(wingStripe);
 // layered shoulder fins and armored forearm rails
 const fin=part(player,new THREE.BoxGeometry(.32,.10,.23),titanArmor,side*.60,2.31,-.02);fin.rotation.z=side*-.16;
 const finEdge=part(player,new THREE.BoxGeometry(.23,.025,.035),titanGold,side*.60,2.36,.105);finEdge.rotation.z=side*-.16;
 const foreRail=part(player,new THREE.BoxGeometry(.045,.38,.045),titanGlow,side*.72,1.28,.23);foreRail.rotation.z=side*.08;titanPulse.push(foreRail);
 // thigh side plates and ankle status lights
 const thighPlate=part(player,new THREE.BoxGeometry(.12,.35,.09),titanArmor,side*.34,1.08,.18);thighPlate.rotation.z=side*.10;
 const ankleLight=part(player,new THREE.BoxGeometry(.12,.035,.035),titanGlow,side*.24,.18,.24);titanPulse.push(ankleLight);
}
// Reactor halo, back-mounted stabilizer blades and segmented vent glow.
const reactorHalo=part(player,new THREE.TorusGeometry(.20,.025,8,24),titanGold,0,2.00,.535);reactorHalo.rotation.x=Math.PI/2;
const rearBladeL=part(player,new THREE.BoxGeometry(.10,.58,.12),titanArmor,-.34,2.13,-.39);rearBladeL.rotation.z=-.22;
const rearBladeR=part(player,new THREE.BoxGeometry(.10,.58,.12),titanArmor,.34,2.13,-.39);rearBladeR.rotation.z=.22;
for(let i=0;i<5;i++){const vent=part(player,new THREE.BoxGeometry(.22,.025,.025),titanGlow,0,1.94+i*.075,-.49);titanPulse.push(vent);}
const helmetAntenna=part(player,new THREE.CylinderGeometry(.018,.025,.28,8),titanGold,.20,2.77,-.08);helmetAntenna.rotation.z=-.20;
// UPDATE 21 — VANGUARD COLOSSUS: expanded silhouette, layered helmet and premium armor detailing.
const vanguardSteel=pbr(0x111c28,.22,.86),vanguardCeramic=pbr(0x647987,.38,.62),vanguardSignal=new THREE.MeshStandardMaterial({color:0x8df8ff,emissive:0x22b8d5,emissiveIntensity:1.6,metalness:.3,roughness:.2});
const vanguardAnim=[];
// Broad angular shoulder pauldrons with inset light strips.
for(const side of [-1,1]){
 const pauldron=part(player,new THREE.DodecahedronGeometry(.25,1),vanguardSteel,side*.61,2.28,.12);pauldron.scale.set(1.18,.72,1.05);
 const shoulderPlate=part(player,new THREE.BoxGeometry(.28,.20,.20),vanguardCeramic,side*.59,2.24,.23);shoulderPlate.rotation.z=side*-.15;
 const shoulderLine=part(player,new THREE.BoxGeometry(.22,.035,.035),vanguardSignal,side*.60,2.30,.34);shoulderLine.rotation.z=side*-.15;vanguardAnim.push(shoulderLine);
 // articulated hip guards and knee chevrons
 const hip=part(player,new THREE.BoxGeometry(.25,.24,.14),vanguardSteel,side*.31,1.43,.20);hip.rotation.z=side*.12;
 const hipStripe=part(player,new THREE.BoxGeometry(.16,.025,.025),titanGold,side*.31,1.39,.29);hipStripe.rotation.z=side*.12;
 const knee=part(player,new THREE.BoxGeometry(.20,.16,.12),vanguardCeramic,side*.25,.62,.22);knee.rotation.z=side*.08;
 const kneeMark=part(player,new THREE.BoxGeometry(.12,.025,.03),vanguardSignal,side*.25,.64,.30);vanguardAnim.push(kneeMark);
}
// Raised sternum shield, side-mounted power cells and segmented abdominal plates.
const sternum=part(player,new THREE.BoxGeometry(.24,.32,.10),vanguardCeramic,0,2.10,.49);sternum.rotation.x=-.12;
const sternumGlyph=part(player,new THREE.BoxGeometry(.10,.055,.025),vanguardSignal,0,2.12,.56);vanguardAnim.push(sternumGlyph);
for(let row=0;row<3;row++){const abs=part(player,new THREE.BoxGeometry(.42,.055,.06),vanguardSteel,0,1.79-row*.085,.40);abs.rotation.x=-.12;}
for(const side of [-1,1]){const cell=part(player,new THREE.CylinderGeometry(.07,.07,.24,10),titanGold,side*.43,1.95,.18);cell.rotation.z=Math.PI/2;const cellLamp=part(player,new THREE.SphereGeometry(.045,10,8),vanguardSignal,side*.53,1.95,.18);vanguardAnim.push(cellLamp);}
// Helmet brow, cheek guards and rear command antenna give a distinctly new profile.
const vanguardBrow=part(player,new THREE.BoxGeometry(.40,.075,.15),vanguardSteel,0,2.67,.24);
const faceShield=part(player,new THREE.BoxGeometry(.30,.045,.035),vanguardSignal,0,2.61,.34);vanguardAnim.push(faceShield);
for(const side of [-1,1]){const cheek=part(player,new THREE.BoxGeometry(.11,.20,.13),vanguardCeramic,side*.20,2.54,.20);cheek.rotation.z=side*-.12;}
const packTop=part(player,new THREE.BoxGeometry(.48,.18,.22),vanguardSteel,0,2.34,-.43);
const packBadge=part(player,new THREE.BoxGeometry(.20,.035,.025),vanguardSignal,0,2.36,-.56);vanguardAnim.push(packBadge);
// UPDATE 22 — AEGIS PHALANX: new silhouette accents, layered exo shields and animated thruster lights.
const phalanxMat=pbr(0x263746,.24,.84),phalanxCeramic=pbr(0x9aabb5,.34,.68),phalanxGlow=new THREE.MeshStandardMaterial({color:0x9dfaff,emissive:0x36c8e4,emissiveIntensity:1.7,metalness:.25,roughness:.2});
const phalanxAnim=[];
// Crown crest and reinforced side helmet plates.
const crown=part(player,new THREE.BoxGeometry(.34,.09,.18),phalanxMat,0,2.72,.12);crown.rotation.x=-.18;
const crownLight=part(player,new THREE.BoxGeometry(.20,.025,.025),phalanxGlow,0,2.76,.23);phalanxAnim.push(crownLight);
for(const side of [-1,1]){
 const shoulderShield=part(player,new THREE.BoxGeometry(.34,.23,.25),phalanxMat,side*.67,2.20,.10);shoulderShield.rotation.z=side*-.18;
 const shieldInset=part(player,new THREE.BoxGeometry(.20,.11,.04),phalanxCeramic,side*.67,2.21,.25);shieldInset.rotation.z=side*-.18;
 const shieldLamp=part(player,new THREE.BoxGeometry(.17,.025,.025),phalanxGlow,side*.67,2.25,.29);shieldLamp.rotation.z=side*-.18;phalanxAnim.push(shieldLamp);
 // Forearm gauntlet and outer shin guards.
 const gauntlet=part(player,new THREE.BoxGeometry(.18,.30,.13),phalanxMat,side*.49,1.68,.20);gauntlet.rotation.z=side*.08;
 const gauntletLine=part(player,new THREE.BoxGeometry(.12,.025,.025),phalanxGlow,side*.49,1.72,.28);phalanxAnim.push(gauntletLine);
 const shinGuard=part(player,new THREE.BoxGeometry(.13,.34,.12),phalanxMat,side*.34,.39,.18);shinGuard.rotation.z=side*.06;
 const shinLine=part(player,new THREE.BoxGeometry(.045,.22,.025),phalanxGlow,side*.34,.40,.25);phalanxAnim.push(shinLine);
}
// Broad chest cross-plate and dual compact back thruster housings.
const chestCross=part(player,new THREE.BoxGeometry(.52,.10,.10),phalanxCeramic,0,2.00,.48);
const crossCore=part(player,new THREE.BoxGeometry(.18,.055,.035),phalanxGlow,0,2.00,.55);phalanxAnim.push(crossCore);
for(const side of [-1,1]){const thruster=part(player,new THREE.CylinderGeometry(.075,.10,.22,10),phalanxMat,side*.25,2.12,-.48);thruster.rotation.x=Math.PI/2;const exhaust=part(player,new THREE.CircleGeometry(.055,12),phalanxGlow,side*.25,2.12,-.60);phalanxAnim.push(exhaust);}
// UPDATE 23 — OBSIDIAN WARDEN: heavy silhouette upgrade with layered plates and animated tactical lighting.
const wardenMat=pbr(0x151d29,.18,.9),wardenSteel=pbr(0x657887,.32,.72),wardenGlow=new THREE.MeshStandardMaterial({color:0xaffaff,emissive:0x32c8f2,emissiveIntensity:1.9,metalness:.3,roughness:.18});
const wardenPulse=[];
// Helmet side fins, angular brow and cheek guards.
for(const side of [-1,1]){const fin=part(player,new THREE.BoxGeometry(.12,.27,.20),wardenMat,side*.27,2.57,.04);fin.rotation.z=side*-.22;const cheek=part(player,new THREE.BoxGeometry(.13,.18,.15),wardenSteel,side*.20,2.43,.22);cheek.rotation.z=side*-.12;const cheekLamp=part(player,new THREE.BoxGeometry(.10,.025,.025),wardenGlow,side*.20,2.44,.31);wardenPulse.push(cheekLamp);}
const wardenBrow=part(player,new THREE.BoxGeometry(.42,.065,.10),wardenSteel,0,2.52,.26);const browLight=part(player,new THREE.BoxGeometry(.30,.025,.025),wardenGlow,0,2.53,.33);wardenPulse.push(browLight);
// Massive layered chest and abdomen armor, with a glowing central insignia.
const chestTop=part(player,new THREE.BoxGeometry(.56,.20,.16),wardenMat,0,2.20,.40);const chestLower=part(player,new THREE.BoxGeometry(.48,.17,.14),wardenSteel,0,2.04,.43);const abdomen=part(player,new THREE.BoxGeometry(.36,.20,.12),wardenMat,0,1.88,.38);
const wardenEmblem=part(player,new THREE.OctahedronGeometry(.095,0),wardenGlow,0,2.13,.53);wardenPulse.push(wardenEmblem);
// Reinforced hip plates, knee caps and shoulder-mounted signal bars.
for(const side of [-1,1]){const hip=part(player,new THREE.BoxGeometry(.20,.20,.16),wardenSteel,side*.30,1.72,.18);hip.rotation.z=side*.15;const knee=part(player,new THREE.BoxGeometry(.17,.15,.14),wardenMat,side*.17,.72,.20);const kneeMark=part(player,new THREE.BoxGeometry(.10,.025,.025),wardenGlow,side*.17,.73,.29);wardenPulse.push(kneeMark);const shoulderBar=part(player,new THREE.BoxGeometry(.12,.035,.035),wardenGlow,side*.70,2.32,.27);shoulderBar.rotation.z=side*-.12;wardenPulse.push(shoulderBar);}
// Twin back power cells with breathing glow.
for(const side of [-1,1]){const cell=part(player,new THREE.CylinderGeometry(.065,.08,.24,8),wardenMat,side*.31,2.18,-.47);cell.rotation.x=Math.PI/2;const cellLight=part(player,new THREE.CircleGeometry(.045,10),wardenGlow,side*.31,2.18,-.60);wardenPulse.push(cellLight);}

// UPDATE 24 — IRON SPECTRE: new layered silhouette details and animated armor signals.
const spectreMat=pbr(0x0b111b,.12,.94),spectreGun=pbr(0x354455,.38,.72),spectreLight=new THREE.MeshStandardMaterial({color:0xc5ffff,emissive:0x16b9f4,emissiveIntensity:2.1,metalness:.35,roughness:.2});
const spectrePulse=[];
// Raised collar, chest side guards and split abdominal plates.
const spectreCollar=part(player,new THREE.BoxGeometry(.34,.10,.18),spectreGun,0,2.34,.30);
for(const side of [-1,1]){const chestGuard=part(player,new THREE.BoxGeometry(.13,.26,.13),spectreMat,side*.36,2.13,.39);chestGuard.rotation.z=side*-.20;const rib=part(player,new THREE.BoxGeometry(.11,.13,.10),spectreGun,side*.25,1.94,.37);rib.rotation.z=side*.12;const shoulderCap=part(player,new THREE.BoxGeometry(.32,.16,.24),spectreMat,side*.66,2.26,.17);shoulderCap.rotation.z=side*-.16;const shoulderGlyph=part(player,new THREE.BoxGeometry(.18,.028,.035),spectreLight,side*.66,2.30,.30);shoulderGlyph.rotation.z=side*-.16;spectrePulse.push(shoulderGlyph);}
const overhaulChevron=part(player,new THREE.BoxGeometry(.34,.045,.035),spectreLight,0,2.18,.52);overhaulChevron.rotation.z=Math.PI/4;spectrePulse.push(overhaulChevron);
// Arm-mounted armor rails, utility belt and shin guards.
for(const side of [-1,1]){const armRail=part(player,new THREE.BoxGeometry(.07,.28,.08),spectreGun,side*.48,1.83,.24);armRail.rotation.z=side*-.10;const beltPod=part(player,new THREE.BoxGeometry(.13,.15,.12),spectreMat,side*.39,1.70,.20);const shin=part(player,new THREE.BoxGeometry(.13,.26,.12),spectreGun,side*.17,.48,.19);shin.rotation.z=side*.05;const shinLine=part(player,new THREE.BoxGeometry(.035,.18,.025),spectreLight,side*.17,.49,.27);spectrePulse.push(shinLine);}
// Compact segmented backpack and twin cyan status lights.
const pack=part(player,new THREE.BoxGeometry(.36,.38,.20),spectreMat,0,2.12,-.43);
for(const side of [-1,1]){const packRail=part(player,new THREE.BoxGeometry(.08,.34,.10),spectreGun,side*.22,2.13,-.48);const packLamp=part(player,new THREE.SphereGeometry(.045,10,8),spectreLight,side*.17,2.28,-.56);spectrePulse.push(packLamp);}

// UPDATE 25 — NOVA SENTINEL: fresh character silhouette upgrade, cosmetic only.
const novaMat=pbr(0x111a29,.22,.88),novaSteel=pbr(0x53677c,.34,.76),novaGlow=new THREE.MeshStandardMaterial({color:0x9ffaff,emissive:0x25c8ff,emissiveIntensity:2.25,metalness:.3,roughness:.18});
const novaPulse=[];
// Broad angular shoulder shields and layered chest plates.
for(const side of [-1,1]){const shield=part(player,new THREE.BoxGeometry(.38,.24,.30),novaMat,side*.67,2.29,.08);shield.rotation.z=side*-.18;shield.rotation.y=side*.16;const shoulderRidge=part(player,new THREE.BoxGeometry(.27,.035,.06),novaGlow,side*.67,2.40,.22);shoulderRidge.rotation.z=side*-.18;novaPulse.push(shoulderRidge);const chestPlate=part(player,new THREE.BoxGeometry(.18,.31,.10),novaSteel,side*.23,2.08,.46);chestPlate.rotation.z=side*-.10;const armChevron=part(player,new THREE.BoxGeometry(.09,.22,.07),novaGlow,side*.49,1.83,.30);armChevron.rotation.z=side*-.12;novaPulse.push(armChevron);const thighShell=part(player,new THREE.BoxGeometry(.20,.30,.12),novaMat,side*.22,1.08,.19);thighShell.rotation.z=side*.08;const shinShell=part(player,new THREE.BoxGeometry(.19,.29,.13),novaSteel,side*.17,.48,.22);shinShell.rotation.z=side*.04;const shinBeacon=part(player,new THREE.BoxGeometry(.045,.20,.035),novaGlow,side*.17,.49,.30);novaPulse.push(shinBeacon);}
const novaCore=part(player,new THREE.OctahedronGeometry(.14,1),novaGlow,0,2.12,.53);novaCore.rotation.z=Math.PI/4;novaPulse.push(novaCore);
const novaCollar=part(player,new THREE.BoxGeometry(.44,.13,.20),novaSteel,0,2.38,.18);
const novaPack=part(player,new THREE.BoxGeometry(.42,.46,.22),novaMat,0,2.12,-.45);
for(const side of [-1,1]){const pod=part(player,new THREE.CylinderGeometry(.075,.11,.36,8),novaSteel,side*.25,2.12,-.56);pod.rotation.x=Math.PI/2;const lamp=part(player,new THREE.SphereGeometry(.055,10,8),novaGlow,side*.25,2.28,-.58);novaPulse.push(lamp);}
const novaVisor=part(player,new THREE.BoxGeometry(.28,.055,.045),novaGlow,0,2.57,.25);novaPulse.push(novaVisor);
// UPDATE 26 — OVERDRIVE TITAN: major silhouette, animated hardpoints and reactive armor FX.
const overdriveMat=pbr(0x080e17,.12,.96),overdriveSteel=pbr(0x74899a,.42,.68),overdriveGlow=new THREE.MeshStandardMaterial({color:0xd4ffff,emissive:0x16d8ff,emissiveIntensity:2.6,metalness:.22,roughness:.16});
const overdrivePulse=[],overdriveParts=[];
// Large layered shoulder wings, angled forearm guards and torso side armor.
for(const side of [-1,1]){
 const wing=part(player,new THREE.BoxGeometry(.43,.30,.34),overdriveMat,side*.76,2.31,-.02);wing.rotation.z=side*-.24;wing.rotation.y=side*.2;overdriveParts.push(wing);
 const wingEdge=part(player,new THREE.BoxGeometry(.30,.045,.055),overdriveGlow,side*.77,2.43,.19);wingEdge.rotation.z=side*-.24;overdrivePulse.push(wingEdge);
 const bicepPlate=part(player,new THREE.BoxGeometry(.20,.29,.15),overdriveSteel,side*.49,1.98,.27);bicepPlate.rotation.z=side*-.1;
 const forearmGuard=part(player,new THREE.BoxGeometry(.19,.30,.18),overdriveMat,side*.49,1.67,.31);forearmGuard.rotation.z=side*.08;
 const forearmRail=part(player,new THREE.BoxGeometry(.055,.23,.035),overdriveGlow,side*.49,1.68,.42);overdrivePulse.push(forearmRail);
 const thighGuard=part(player,new THREE.BoxGeometry(.24,.34,.16),overdriveSteel,side*.22,1.05,.27);thighGuard.rotation.z=side*.07;
 const kneeShield=part(player,new THREE.BoxGeometry(.23,.18,.18),overdriveMat,side*.17,.72,.30);
 const kneeLamp=part(player,new THREE.BoxGeometry(.12,.035,.035),overdriveGlow,side*.17,.74,.40);overdrivePulse.push(kneeLamp);
 // rear stabilizer fins and small energy vents
 const fin=part(player,new THREE.BoxGeometry(.12,.48,.24),overdriveMat,side*.37,2.22,-.58);fin.rotation.z=side*.18;fin.rotation.y=side*.15;
 const vent=part(player,new THREE.BoxGeometry(.07,.24,.035),overdriveGlow,side*.37,2.23,-.72);overdrivePulse.push(vent);
}
// Multi-layer reactor frame, segmented waist and luminous chest insignia.
const reactorFrame=part(player,new THREE.TorusGeometry(.19,.035,8,24),overdriveSteel,0,2.12,.52);reactorFrame.rotation.x=Math.PI/2;
const reactorCore=part(player,new THREE.IcosahedronGeometry(.13,1),overdriveGlow,0,2.12,.56);overdrivePulse.push(reactorCore);
for(let i=0;i<3;i++){const plate=part(player,new THREE.BoxGeometry(.32-i*.055,.075,.10),i===1?overdriveSteel:overdriveMat,0,1.91-i*.09,.39);plate.rotation.z=(i-1)*.035;}
const collarSide=part(player,new THREE.BoxGeometry(.12,.18,.20),overdriveMat,0,2.40,-.02);
const backSpine=part(player,new THREE.BoxGeometry(.12,.44,.14),overdriveSteel,0,2.14,-.54);
const spineLight=part(player,new THREE.BoxGeometry(.045,.32,.035),overdriveGlow,0,2.15,-.63);overdrivePulse.push(spineLight);
// Ground-facing holographic status ring follows the operator, kept subtle for gameplay readability.
const operatorRing=new THREE.Mesh(new THREE.TorusGeometry(1.18,.025,6,48),new THREE.MeshBasicMaterial({color:0x35dfff,transparent:true,opacity:.36}));operatorRing.rotation.x=Math.PI/2;operatorRing.position.y=.07;player.add(operatorRing);
// CAMERA FIX: restore the missing third-person follow camera used by the game loop.
function cameraUpdate(){
  const forward=new THREE.Vector3(-Math.sin(yaw),0,Math.cos(yaw));
  const target=new THREE.Vector3(player.position.x,player.position.y+1.55,player.position.z).addScaledVector(forward,2.6);
  const desired=new THREE.Vector3(player.position.x+Math.sin(yaw)*7.8,player.position.y+4.15+cameraPitch,player.position.z-Math.cos(yaw)*7.8);
  camera.position.lerp(desired,0.22);
  camera.lookAt(target);
}
cameraUpdate();
// FIX 39 — drag camera look on touch and mouse, unlimited 360-degree horizontal turn.
let lookSensitivity=0.72,lookPointerId=null,lookLastX=0,lookLastY=0;
renderer.domElement.style.touchAction='none';
renderer.domElement.addEventListener('pointerdown',e=>{lookPointerId=e.pointerId;lookLastX=e.clientX;lookLastY=e.clientY;try{renderer.domElement.setPointerCapture(e.pointerId);}catch(_){}});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointerId)return;const dx=e.clientX-lookLastX,dy=e.clientY-lookLastY;lookLastX=e.clientX;lookLastY=e.clientY;yaw-=dx*.0065*lookSensitivity;cameraPitch=THREE.MathUtils.clamp(cameraPitch-dy*.006*lookSensitivity,-1.15,1.25);});
function stopLook(e){if(e.pointerId===lookPointerId)lookPointerId=null;}
renderer.domElement.addEventListener('pointerup',stopLook);renderer.domElement.addEventListener('pointercancel',stopLook);renderer.domElement.addEventListener('lostpointercapture',stopLook);

const clock=new THREE.Clock();let shadowRefresh=0,mapRefresh=0;function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);const exoPulse=.75+Math.sin(clock.elapsedTime*2.6)*.45;exoCoreMat.emissiveIntensity=exoPulse;for(let i=0;i<titanPulse.length;i++)titanPulse[i].material.emissiveIntensity=.65+Math.sin(clock.elapsedTime*3.4+i*.65)*.85;for(let i=0;i<vanguardAnim.length;i++)vanguardAnim[i].material.emissiveIntensity=1.0+Math.sin(clock.elapsedTime*4.1+i*.8)*.8;for(let i=0;i<phalanxAnim.length;i++)phalanxAnim[i].material.emissiveIntensity=1.15+Math.sin(clock.elapsedTime*4.8+i*.55)*.9;for(let i=0;i<wardenPulse.length;i++)wardenPulse[i].material.emissiveIntensity=1.25+Math.sin(clock.elapsedTime*5.2+i*.7)*1.0;for(let i=0;i<spectrePulse.length;i++)spectrePulse[i].material.emissiveIntensity=1.4+Math.sin(clock.elapsedTime*5.8+i*.6)*1.1;for(let i=0;i<novaPulse.length;i++)novaPulse[i].material.emissiveIntensity=1.65+Math.sin(clock.elapsedTime*6.4+i*.72)*1.25;novaCore.rotation.y=clock.elapsedTime*1.15;for(let i=0;i<overdrivePulse.length;i++)overdrivePulse[i].material.emissiveIntensity=1.6+Math.sin(clock.elapsedTime*7.1+i*.8)*1.35;for(let i=0;i<overhaulPlates.length;i++)overhaulPlates[i].material.emissiveIntensity=1.1+Math.sin(clock.elapsedTime*5.7+i*.6)*.9;reactorCore.rotation.y=clock.elapsedTime*1.8;reactorCore.rotation.x=clock.elapsedTime*.7;operatorRing.rotation.z=clock.elapsedTime*.32;reactorHalo.rotation.z=clock.elapsedTime*.45;exoEdgeMat.emissiveIntensity=.65+Math.sin(clock.elapsedTime*3.1)*.55;for(let i=0;i<exoFins.length;i++)exoFins[i].rotation.y=Math.sin(clock.elapsedTime*1.8+i)*.035;exoCore.scale.setScalar(.92+Math.sin(clock.elapsedTime*2.6)*.08);visorGlow.material=exoCoreMat;for(let i=damageSprites.length-1;i>=0;i--){const o=damageSprites[i];o.userData.life-=dt;o.position.y+=dt*1.35;o.material.opacity=Math.max(0,o.userData.life/.85);if(o.userData.life<=0){scene.remove(o);o.material.map.dispose();o.material.dispose();damageSprites.splice(i,1);}}for(let i=impactBursts.length-1;i>=0;i--){const o=impactBursts[i];o.userData.life-=dt;o.scale.multiplyScalar(1+dt*8);o.material.opacity=Math.max(0,o.userData.life/.24);if(o.userData.life<=0){scene.remove(o);o.geometry.dispose();o.material.dispose();impactBursts.splice(i,1);}}if(flash.visible&&performance.now()>flashUntil){flash.visible=false;muzzleLight.intensity=0;}if(started&&!paused){if(fireHeld)shoot();if(streakCount&&performance.now()>streakUntil){streakCount=0;const sh=$('streakHud');if(sh)sh.style.display='none';}let f=-moveY-(keys.w?1:0)+(keys.s?1:0),s=moveX+(keys.d?1:0)-(keys.a?1:0);let forward=new THREE.Vector3(-Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(forward.z,0,-forward.x);let move=forward.multiplyScalar(f).add(right.multiplyScalar(s));if(move.length()>1)move.normalize();const sprint=!!(keys.shift&&move.length()>.05&&stamina>0.5);if(sprint){stamina=Math.max(0,stamina-27*dt);}else{stamina=Math.min(100,stamina+19*dt);}updateStaminaUI();const dodging=performance.now()<dodgeUntil;if(dodging){move.set(dodgeVX,0,dodgeVZ);player.position.addScaledVector(move,19*dt);}else{player.position.addScaledVector(move,(sprint?9.2:7)*dt);}player.userData.walkPhase=(player.userData.walkPhase||0)+(move.length()>.05?dt*(sprint?14:10):dt*1.8);if(move.length()>.05){dustTick+=dt*(sprint?18:9);if(dustTick>1){dustTick=0;const a=dust.geometry.attributes.position;for(let q=0;q<90;q+=3){a.array[q]=(Math.random()-.5)*1.8+player.position.x;a.array[q+1]=Math.random()*.65+.05;a.array[q+2]=(Math.random()-.5)*1.8+player.position.z;}a.needsUpdate=true;}}const gait=Math.sin(player.userData.walkPhase)*(move.length()>.05?.62:.035);for(const a of playerLimbs.arms)a.mesh.rotation.x=gait*a.side*.85;for(const a of playerLimbs.forearms)a.mesh.rotation.x=-.16-gait*a.side*.28;for(const l of playerLimbs.thighs)l.mesh.rotation.x=-gait*l.side;for(const l of playerLimbs.shins)l.mesh.rotation.x=Math.max(0,gait*l.side)*.75;player.position.x=THREE.MathUtils.clamp(player.position.x,-520,520);player.position.z=THREE.MathUtils.clamp(player.position.z,-520,520);vy-=19*dt;player.position.y=Math.max(0,player.position.y+vy*dt);if(player.position.y===0)vy=0;player.rotation.y=-yaw;player.rotation.x=THREE.MathUtils.lerp(player.rotation.x,dodging?-.22:sprint?-.055:0,.12);if(performance.now()>dodgeCooldownUntil){const db=$('dodge');if(db)db.classList.remove('cooldown');}for(let z of zombies){if(!z.userData.alive)continue;const phase=clock.elapsedTime*5+z.userData.phase;z.userData.torso.rotation.z=Math.sin(phase)*.055;z.userData.torso.rotation.x=-.12+Math.sin(phase*.5)*.045;for(const a of z.userData.limbs.arms)a.mesh.rotation.x=-.20+Math.sin(phase+a.side)*.28;for(const a of z.userData.limbs.forearms)a.mesh.rotation.x=-.30+Math.sin(phase*1.1+a.side)*.20;for(const l of z.userData.limbs.legs)l.mesh.rotation.x=Math.sin(phase+l.side*Math.PI)*.34;z.position.y=.035+Math.abs(Math.sin(phase))*((z.position.distanceTo(player.position)<55)?.055:.018);z.rotation.z=Math.sin(phase*.5)*.035;if(z.userData.hitUntil&&performance.now()<z.userData.hitUntil){z.userData.torso.material.emissive.setHex(0x5b2018);z.userData.torso.material.emissiveIntensity=.7;}else{z.userData.torso.material.emissive.setHex(0x000000);z.userData.torso.material.emissiveIntensity=0;}let d=z.position.distanceTo(player.position);
if(z.userData.specialType==='MEDIC'&&performance.now()>(z.userData.healAt||0)){z.userData.healAt=performance.now()+850;for(const ally of zombies){if(ally!==z&&ally.userData.alive&&ally.position.distanceTo(z.position)<11&&ally.userData.hp<(ally.userData.maxHp||ally.userData.hp)){ally.userData.hp=Math.min(ally.userData.maxHp||ally.userData.hp,ally.userData.hp+2.2);}}}
if(z.userData.specialType==='SAPPER'&&d<z.userData.blastRadius&&performance.now()>(z.userData.detonateAt||0)){z.userData.detonateAt=performance.now()+999999;z.userData.alive=false;scene.remove(z);if(performance.now()>damageInvulnerableUntil)applyDamage(13);showToast('⚠ SAPPER BLAST — LÙI RA!');}
if(z.userData.boss){const ratio=z.userData.hp/z.userData.maxHp;if(ratio<.5&&!z.userData.enraged){z.userData.enraged=true;z.userData.speed*=1.42;z.userData.slamReadyAt=0;showToast('⚠ BOSS ENRAGED — TỐC ĐỘ VÀ SÁT THƯƠNG TĂNG!');z.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive){o.material=o.material.clone();o.material.emissive.setHex(0x8b160f);o.material.emissiveIntensity=1.25;}});}if(d<10){triggerBossSlam(z);}}if(d<55){let dir=player.position.clone().sub(z.position);dir.y=0;dir.normalize();let moveSpeed=(z.userData.speed||(1.25+Math.min(waveNumber*.06,.8)))*(z.userData.slowUntil&&performance.now()<z.userData.slowUntil?.28:1);if(z.userData.specialType==='IONIZED'&&d<24){moveSpeed*=1.22;}if(z.userData.specialType==='PHASER'){const side=new THREE.Vector3(dir.z,0,-dir.x).multiplyScalar(z.userData.phaseSide||1);const strafe=d>13?Math.sin(clock.elapsedTime*2.4+z.userData.phase)*.85:.22;dir.addScaledVector(side,strafe).normalize();if(d<18)moveSpeed*=1.38;}z.position.addScaledVector(dir,moveSpeed*dt);z.lookAt(player.position.x,0,player.position.z);if(d<2.5&&Math.random()<.012&&performance.now()>damageInvulnerableUntil){applyDamage(z.userData.specialType==='PHASER'?6:z.userData.specialType==='TOXIC'?7:z.userData.specialType==='STALKER'?5:z.userData.specialType==='TANK'?10:z.userData.specialType==='SAPPER'?8:4);damageFx.classList.remove('pulse');void damageFx.offsetWidth;damageFx.classList.add('pulse');updateHud();}}}for(let i=supplies.length-1;i>=0;i--){const item=supplies[i];item.rotation.y+=dt*1.25;item.position.y=.78+Math.sin(clock.elapsedTime*2.8+item.userData.phase)*.13;if(item.position.distanceTo(player.position)<2.7){if(item.userData.type==='med'){const before=hp;hp=Math.min(100,hp+30);showToast(hp>before?'ĐÃ NHẬN TÚI CỨU THƯƠNG +'+(hp-before)+' HP':'MÁU ĐÃ ĐẦY');}else if(item.userData.type==='armor'){const before=armor;armor=Math.min(60,armor+35);showToast(armor>before?'ĐÃ NHẬN GIÁP +'+(armor-before):'GIÁP ĐÃ ĐẦY');}else{ammo=Math.min(60,ammo+30);showToast('ĐÃ NHẬN ĐẠN TIẾP TẾ +30');}scene.remove(item);supplies.splice(i,1);updateHud();}}if(hp<=0){$('wave').textContent='NHIỆM VỤ THẤT BẠI';started=false;paused=false;fireHeld=false;$('finalWave').textContent=String(waveNumber).padStart(2,'0');$('finalScore').textContent=String(score).padStart(4,'0');operatorRecords.score=Math.max(operatorRecords.score,score);operatorRecords.wave=Math.max(operatorRecords.wave,waveNumber);saveOperatorRecords();$('bestScore').textContent=String(operatorRecords.score).padStart(4,'0');const dossier=$('dossierStats');if(dossier)dossier.innerHTML='<span>HẠ GỤC TỔNG <b>'+operatorRecords.totalKills+'</b></span><span>COMBO KỶ LỤC <b>x'+operatorRecords.bestStreak+'</b></span><span>CẤP CHIẾN DỊCH <b>'+(operatorRecords.wave>=20?'TITAN':operatorRecords.wave>=10?'VETERAN':operatorRecords.wave>=5?'ELITE':'ROOKIE')+'</b></span><span>HUY HIỆU <b>'+operatorRecords.medals.length+'/'+careerMedals.length+'</b></span>';  $('gameOverOverlay').style.display='grid';$('pauseBtn').style.display='none';}const remaining=zombies.filter(z=>z.userData.alive).length;if(remaining===0){if(waveBreak<0){waveBreak=clock.elapsedTime+3;$('wave').textContent='KHU VỰC ĐÃ SẠCH — ĐỢT TIẾP THEO ĐANG ĐẾN';}else if(clock.elapsedTime>=waveBreak){waveBreak=-1;launchNextWave();}}else{waveBreak=-1;}updateSupportDrone(performance.now(),clock.elapsedTime,dt);cameraUpdate();mapRefresh+=dt;if(mapRefresh>.085){mapRefresh=0;drawMap();}updateBossHud();}shadowRefresh+=dt;if(shadowRefresh>1.25){shadowRefresh=0;renderer.shadowMap.needsUpdate=true;}renderer.render(scene,camera);}animate();updateHud();if($('bestScore'))$('bestScore').textContent=String(operatorRecords.score).padStart(4,'0');
// UPDATE 34: release held controls after Safari tab switches, calls or app interruptions.
function releaseAllControls(){fireHeld=false;drag=false;moveX=0;moveY=0;for(const key of Object.keys(keys))keys[key]=false;const stick=$('stick'),knob=$('knob');if(knob)knob.style.transform='translate(0,0)';}
const keyboardMap={w:'w',a:'a',s:'s',d:'d',arrowup:'w',arrowleft:'a',arrowdown:'s',arrowright:'d',shift:'shift'};
addEventListener('keydown',event=>{const key=keyboardMap[event.key.toLowerCase()];if(key){keys[key]=true;if(event.key.startsWith('Arrow'))event.preventDefault();}if(event.key.toLowerCase()==='p'||event.key==='Escape'){if(!event.repeat)togglePause();}});
addEventListener('keyup',event=>{const key=keyboardMap[event.key.toLowerCase()];if(key)keys[key]=false;});
addEventListener('blur',releaseAllControls);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAllControls();});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

