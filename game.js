import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8295a0);scene.fog=new THREE.Fog(0x8295a0,115,560);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.autoUpdate=true;renderer.info.autoReset=true;document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9e8f0,0x303b36,1.5));
const sun=new THREE.DirectionalLight(0xffe1b4,2.8);sun.position.set(-90,140,70);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.camera.left=-180;sun.shadow.camera.right=180;sun.shadow.camera.top=180;sun.shadow.camera.bottom=-180;scene.add(sun);
const fill=new THREE.DirectionalLight(0x86b7d7,.85);fill.position.set(80,45,-80);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffb36a,.65);rim.position.set(15,22,95);scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff,.18));
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),mat(0x59645d));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const road=mat(0x303b40,.95);function cube(w,h,d,x,y,z,m){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
for(let i=-2;i<=2;i++){cube(13,.06,1100,i*100,.04,0,road);cube(1100,.06,13,0,.04,i*100,road);for(let z=-520;z<520;z+=24)cube(.18,.08,7,i*100,.09,z,mat(0xd1b777));}
const buildingM=[mat(0x7a8586),mat(0x697a80),mat(0x8c8170),mat(0x52636b)];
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
part(player,new THREE.BoxGeometry(.58,.25,.055),glassMat,0,2.70,.365);
part(player,new THREE.BoxGeometry(.62,.045,.065),blackMat,0,2.84,.37);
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
part(player,new THREE.BoxGeometry(.18,.18,.30),vestMat,.48,1.96,.08);
part(player,new THREE.CylinderGeometry(.035,.035,.32,10),metalMat,.48,2.20,1.36).rotation.x=Math.PI/2;
// Zombie variants: mottled skin, worn layered clothing, asymmetry and articulated-looking joints.
const zombies=[];
const dustMat=new THREE.MeshStandardMaterial({color:0x7d817a,roughness:1});
const rubbleMat=mat(0x454b49,.98);
// Street-level debris and tactical cover add scale and visual depth.
for(let i=0;i<95;i++){const x=(Math.random()-.5)*700,z=(Math.random()-.5)*700;if(Math.abs(x%100)<18||Math.abs(z%100)<18)continue;const size=.35+Math.random()*1.1;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(size,0),i%3? rubbleMat:dustMat);rock.position.set(x,size*.42,z);rock.rotation.set(Math.random(),Math.random()*3,Math.random());rock.scale.y=.45;rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);}
function addDetail(g,geo,m,x,y,z,rx=0,ry=0,rz=0){const o=part(g,geo,m,x,y,z);o.rotation.set(rx,ry,rz);return o;}
const skinA=pbr(0x71806b,.98,0,fabricTexture('#66735d',19));
const skinB=pbr(0x8b8068,.98,0,fabricTexture('#786e5b',23));
const rotten=pbr(0x3e5144,.96,0,fabricTexture('#39483c',31));
const shirtA=pbr(0x3c4943,.98,0,fabricTexture('#38423d',41));
const shirtB=pbr(0x625447,.98,0,fabricTexture('#55483c',53));
const pantsMat=pbr(0x343c37,.98,0,fabricTexture('#303833',61));
const tornMat=pbr(0x252d29,.98,0,fabricTexture('#252a27',67));
const eyeMat=new THREE.MeshStandardMaterial({color:0xff674d,emissive:0x7b160d,emissiveIntensity:1.25,roughness:.25});
const mouthMat=pbr(0x171412,.98),toothMat=pbr(0xc8c0a5,.65);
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
  // Neck tendons, belt and worn boot cuffs.
  addDetail(g,new THREE.TorusGeometry(.28,.035,7,16),tornMat,0,1.12,0,Math.PI/2,0,0);
  for(let side of [-1,1])addDetail(g,new THREE.BoxGeometry(.29,.055,.34),rubber,side*.22,.105,.12);
  g.position.set(x,0,z);g.userData={alive:true,hp:3,phase:Math.random()*6,torso,baseY:0,limbs};zombies.push(g);
}
for(let i=0;i<18;i++)makeZombie((Math.random()-.5)*330,(Math.random()-.5)*330,i);
let yaw=0,cameraPitch=.10,moveX=0,moveY=0,score=0,hp=100,armor=0,ammo=30,started=false,vy=0,lastShot=0,drag=false,lastX=0,lastY=0;
let waveNumber=1,waveBreak=-1,kills=0,weaponLevel=1,weaponDamage=1,fireDelay=180;
let dodgeUntil=0,dodgeCooldownUntil=0,dodgeVX=0,dodgeVZ=0,damageInvulnerableUntil=0;
let empReadyAt=0;
const arsenal=[{name:'RIFLE',mag:30,damage:1,delay:180,range:95,spread:.91},{name:'SHOTGUN',mag:8,damage:0.8,delay:620,range:24,spread:.68},{name:'SNIPER',mag:5,damage:4,delay:900,range:155,spread:.985}];let weaponIndex=0;function currentWeapon(){return arsenal[weaponIndex]}
function switchWeapon(){weaponIndex=(weaponIndex+1)%arsenal.length;ammo=Math.min(ammo,currentWeapon().mag);showToast('ĐÃ CHỌN '+currentWeapon().name+' · '+currentWeapon().mag+' VIÊN/BĂNG');updateHud();}
const supplies=[];let toastUntil=0;
function applyDamage(amount){let remaining=amount;if(armor>0){const absorbed=Math.min(armor,remaining);armor-=absorbed;remaining-=absorbed;}if(remaining>0)hp=Math.max(0,hp-remaining);updateHud();}
function showToast(message){const el=$('supplyToast');el.textContent=message;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');toastUntil=performance.now()+1900;}
// COMBAT STREAK: chain eliminations for escalating score bonuses.
let streakCount=0,streakUntil=0,credits=0;
function registerKill(basePoints){const now=performance.now();streakCount=now<streakUntil?streakCount+1:1;streakUntil=now+5200;credits+=25;const bonus=streakCount>=2?(streakCount-1)*50:0;score+=basePoints+bonus;const panel=$('streakHud');if(panel){panel.style.display=streakCount>=2?'block':'none';$('streakCount').textContent='x'+streakCount;$('streakBonus').textContent=bonus?('+'+bonus+' BONUS'):'COMBO';}updateHud();}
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
function spawnBoss(){const a=Math.random()*Math.PI*2,r=78;const boss=makeZombie(player.position.x+Math.cos(a)*r,player.position.z+Math.sin(a)*r,99+waveNumber);boss.scale.setScalar(1.72);boss.userData.boss=true;boss.userData.hp=75+waveNumber*5;boss.userData.maxHp=boss.userData.hp;boss.userData.speed=0.72;boss.userData.phase=Math.random()*6;boss.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){if(o.material===skinA||o.material===skinB){o.material=o.material.clone();o.material.color.setHex(0x46534a);}if(o.material===shirtA||o.material===shirtB){o.material=o.material.clone();o.material.color.setHex(0x292d35);}}});const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),new THREE.MeshStandardMaterial({color:0x342b2b,metalness:.5,roughness:.45}));crown.position.set(0,3.15,.02);crown.castShadow=true;boss.add(crown);for(let side of [-1,1]){const pa=new THREE.Mesh(new THREE.BoxGeometry(.18,.72,.18),new THREE.MeshStandardMaterial({color:0x9a633d,metalness:.55}));pa.position.set(side*.52,2.05,.02);pa.rotation.z=side*-.28;boss.add(pa);}showToast('⚠ BOSS ĐỘT BIẾN ĐÃ XUẤT HIỆN');$('wave').textContent=`ĐỢT ${waveNumber} — BOSS ĐỘT BIẾN ĐANG TẤN CÔNG`;updateBossHud();}
function launchNextWave(){credits+=100;showToast('KHU VỰC AN TOÀN · +100 CR');waveNumber++;const count=Math.min(8+waveNumber*3,36);for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,r=58+Math.random()*48;const z=makeZombie(player.position.x+Math.cos(a)*r,player.position.z+Math.sin(a)*r,i+waveNumber);z.userData.hp=3+Math.floor((waveNumber-1)/3);}if(waveNumber%5===0)spawnBoss();else $('wave').textContent=`ĐỢT ${waveNumber} — ${count} ZOMBIE ĐANG TẤN CÔNG`;updateHud();}
const $=id=>document.getElementById(id);function updateHud(){$('score').textContent=String(score).padStart(4,'0');if($('credits'))$('credits').textContent=String(credits).padStart(3,'0');if($('waveNum'))$('waveNum').textContent=String(waveNumber).padStart(2,'0');$('zombies').textContent=zombies.filter(z=>z.userData.alive).length;$('ammo').textContent=ammo+' / ∞';$('healthbar').style.width=hp+'%';if($('armorbar'))$('armorbar').style.width=armor/60*100+'%';if($('weaponLevel'))$('weaponLevel').textContent=currentWeapon().name+' · LV.'+weaponLevel;$('ammo').textContent=ammo+' / '+currentWeapon().mag;}
function reload(){ammo=currentWeapon().mag;showToast(currentWeapon().name+' ĐÃ NẠP ĐẠN');updateHud();}
const flashMat=new THREE.MeshBasicMaterial({color:0xffd58a});const flash=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),flashMat);flash.visible=false;scene.add(flash);const muzzleLight=new THREE.PointLight(0xffa34b,0,9,2);scene.add(muzzleLight);let flashUntil=0,shotKick=0;

function shoot(){if(!started||ammo<=0)return;const gun=currentWeapon();let now=performance.now();if(now-lastShot<gun.delay)return;lastShot=now;ammo--;updateHud();flash.position.set(player.position.x+Math.sin(yaw)*1.7,player.position.y+2.05,player.position.z+Math.cos(yaw)*1.7);flash.visible=true;flash.scale.setScalar(gun.name==='SHOTGUN'?1.5:.7+Math.random()*.8);muzzleLight.position.copy(flash.position);muzzleLight.intensity=gun.name==='SNIPER'?7:4.5;shotKick=gun.name==='SHOTGUN'?.24:.12;flashUntil=now+65;let dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));let target=null,best=gun.range;for(let z of zombies){if(!z.userData.alive)continue;let to=z.position.clone().sub(player.position);let dist=to.length();to.y=0;to.normalize();if(dir.dot(to)>(z.userData.boss?Math.max(.58,gun.spread-.12):gun.spread)&&dist<best){best=dist;target=z;}}if(target){const multiplier=gun.name==='SHOTGUN'?5:1;target.userData.hp-=weaponDamage*gun.damage*multiplier;target.userData.hitUntil=now+160;target.position.addScaledVector(dir,target.userData.boss?.35:gun.name==='SHOTGUN'?.65:1.4);if(target.userData.hp<=0){target.userData.alive=false;target.visible=false;registerKill(target.userData.boss?2500:100);kills++;if(target.userData.boss){weaponLevel=Math.min(5,weaponLevel+1);weaponDamage=weaponLevel;armor=Math.min(60,armor+20);ammo=Math.min(currentWeapon().mag,ammo+Math.min(30,currentWeapon().mag));showToast('BOSS ĐÃ BỊ HẠ! +2500 ĐIỂM · SÚNG LÊN LV.'+weaponLevel);updateHud();const blast=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xffa34a,transparent:true,opacity:.85}));blast.position.copy(target.position);blast.position.y=2;scene.add(blast);let scale=1;const boom=()=>{scale+=.22;blast.scale.setScalar(scale);blast.material.opacity=Math.max(0,blast.material.opacity-.07);if(blast.material.opacity<=0){scene.remove(blast);blast.geometry.dispose();blast.material.dispose();}else requestAnimationFrame(boom);};requestAnimationFrame(boom);}else if(kills%6===0){dropSupply(target.position.x,target.position.z,'armor');showToast('TIẾP TẾ GIÁP XUẤT HIỆN');}else if(kills%4===0){dropSupply(target.position.x,target.position.z,(kills/4)%2?'ammo':'med');showToast((kills/4)%2?'TIẾP TẾ ĐẠN XUẤT HIỆN':'TÚI CỨU THƯƠNG XUẤT HIỆN');}}updateHud();updateBossHud();}}
function jump(){if(player.position.y<.05)vy=8;}
function dodge(){const now=performance.now();if(!started||now<dodgeCooldownUntil)return;let dx=moveX,dz=-moveY;if(Math.hypot(dx,dz)<.18){dx=Math.sin(yaw);dz=Math.cos(yaw);}else{const c=Math.cos(yaw),si=Math.sin(yaw),x=dx*c+dz*si,z=-dx*si+dz*c;dx=x;dz=z;}const len=Math.hypot(dx,dz)||1;dodgeVX=dx/len;dodgeVZ=dz/len;dodgeUntil=now+430;dodgeCooldownUntil=now+2600;damageInvulnerableUntil=now+520;showToast('LĂN NÉ! MIỄN NHIỄM SÁT THƯƠNG');const b=$('dodge');if(b)b.classList.add('cooldown');}

function empPulse(){
  const now=performance.now();if(!started||now<empReadyAt)return;empReadyAt=now+14000;
  let affected=0;for(const z of zombies){if(!z.userData.alive)continue;const d=Math.hypot(z.position.x-player.position.x,z.position.z-player.position.z);if(d<38){z.userData.slowUntil=now+4200;affected++;}}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.16,10,64),new THREE.MeshBasicMaterial({color:0x63dfff,transparent:true,opacity:.95}));ring.rotation.x=-Math.PI/2;ring.position.set(player.position.x,.22,player.position.z);scene.add(ring);
  let radius=1,opacity=.95;const pulseFx=()=>{radius+=1.15;opacity-=.035;ring.scale.setScalar(radius);ring.material.opacity=Math.max(0,opacity);if(opacity<=0){scene.remove(ring);ring.geometry.dispose();ring.material.dispose();}else requestAnimationFrame(pulseFx);};requestAnimationFrame(pulseFx);
  showToast(affected?`EMP KÍCH HOẠT — ${affected} ZOMBIE BỊ LÀM CHẬM`:'EMP KÍCH HOẠT — KHÔNG CÓ MỤC TIÊU TRONG VÙNG');const b=$('emp');if(b)b.classList.add('cooldown');
}
function cameraUpdate(){shotKick=THREE.MathUtils.lerp(shotKick,0,.22);let offset=new THREE.Vector3(0,4.6+cameraPitch*5.2,-10).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);const desired=player.position.clone().add(offset);desired.y+=Math.sin(player.userData.walkPhase||0)*.045-shotKick*.65;camera.position.lerp(desired,.18);camera.lookAt(player.position.x,2.05+cameraPitch*3.4-shotKick*.25,player.position.z+Math.cos(yaw)*3);}
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='r')reload();if(e.key.toLowerCase()==='q')switchWeapon();if(e.key.toLowerCase()==='e')dodge();if(e.key.toLowerCase()==='f')empPulse();if(e.code==='Space')jump();if(e.key==='Enter'&&!started)begin();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#controls'))return;drag=true;lastX=e.clientX;lastY=e.clientY;if(e.pointerType==='mouse')shoot();});addEventListener('pointerup',()=>drag=false);addEventListener('pointercancel',()=>drag=false);addEventListener('pointermove',e=>{if(drag&&(e.pointerType!=='mouse'||e.buttons===1)){let dx=e.clientX-lastX,dy=e.clientY-lastY;yaw-=dx*.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch-dy*.004,-.42,.72);lastX=e.clientX;lastY=e.clientY;}});
$('start').onclick=()=>begin();function begin(){started=true;$('overlay').style.display='none';$('wave').textContent='ĐỢT 1 — ZOMBIE ĐANG TẤN CÔNG';}
$('shopToggle').onclick=()=>{$('shopPanel').classList.toggle('open');};$('shopClose').onclick=()=>{$('shopPanel').classList.remove('open');};document.querySelectorAll('[data-buy]').forEach(btn=>btn.addEventListener('click',()=>{const item=btn.dataset.buy;const cost={med:120,armor:100,ammo:60,damage:250}[item];if(credits<cost){showToast('KHÔNG ĐỦ TÍN DỤNG');return;}if(item==='med'&&hp>=100){showToast('SỨC KHỎE ĐÃ ĐẦY');return;}if(item==='armor'&&armor>=60){showToast('GIÁP ĐÃ ĐẦY');return;}if(item==='damage'&&weaponLevel>=5){showToast('SÁT THƯƠNG ĐÃ ĐẠT CẤP TỐI ĐA');return;}credits-=cost;if(item==='med')hp=Math.min(100,hp+45);if(item==='armor')armor=Math.min(60,armor+35);if(item==='ammo')ammo=currentWeapon().mag;if(item==='damage'){weaponLevel=Math.min(5,weaponLevel+1);weaponDamage=weaponLevel;}showToast('ĐÃ MUA THÀNH CÔNG · '+cost+' CR');updateHud();}));
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();shoot();});$('reload').onclick=reload;$('jump').onclick=jump;$('switchWeapon').onclick=switchWeapon;$('dodge').addEventListener('pointerdown',e=>{e.preventDefault();dodge();});$('emp').addEventListener('pointerdown',e=>{e.preventDefault();empPulse();});
const stick=$('stick'),knob=$('knob');let stickId=null;stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);setStick(e);});stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)setStick(e);});function setStick(e){let r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=42;if(len>max){dx=dx/len*max;dy=dy/len*max;}moveX=dx/max;moveY=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;}function resetStick(){stickId=null;moveX=moveY=0;knob.style.transform='translate(0,0)';}stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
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
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);if(flash.visible&&performance.now()>flashUntil){flash.visible=false;muzzleLight.intensity=0;}if(started){if(streakCount&&performance.now()>streakUntil){streakCount=0;const sh=$('streakHud');if(sh)sh.style.display='none';}let f=moveY-(keys.w?1:0)+(keys.s?1:0),s=moveX+(keys.d?1:0)-(keys.a?1:0);let forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(forward.z,0,-forward.x);let move=forward.multiplyScalar(-f).add(right.multiplyScalar(s));if(move.length()>1)move.normalize();const sprint=!!(keys.shift&&move.length()>.05);const dodging=performance.now()<dodgeUntil;if(dodging){move.set(dodgeVX,0,dodgeVZ);player.position.addScaledVector(move,19*dt);}else{player.position.addScaledVector(move,(sprint?9.2:7)*dt);}player.userData.walkPhase=(player.userData.walkPhase||0)+(move.length()>.05?dt*(sprint?14:10):dt*1.8);if(move.length()>.05){dustTick+=dt*(sprint?18:9);if(dustTick>1){dustTick=0;const a=dust.geometry.attributes.position;for(let q=0;q<90;q+=3){a.array[q]=(Math.random()-.5)*1.8+player.position.x;a.array[q+1]=Math.random()*.65+.05;a.array[q+2]=(Math.random()-.5)*1.8+player.position.z;}a.needsUpdate=true;}}const gait=Math.sin(player.userData.walkPhase)*(move.length()>.05?.62:.035);for(const a of playerLimbs.arms)a.mesh.rotation.x=gait*a.side*.85;for(const a of playerLimbs.forearms)a.mesh.rotation.x=-.16-gait*a.side*.28;for(const l of playerLimbs.thighs)l.mesh.rotation.x=-gait*l.side;for(const l of playerLimbs.shins)l.mesh.rotation.x=Math.max(0,gait*l.side)*.75;player.position.x=THREE.MathUtils.clamp(player.position.x,-520,520);player.position.z=THREE.MathUtils.clamp(player.position.z,-520,520);vy-=19*dt;player.position.y=Math.max(0,player.position.y+vy*dt);if(player.position.y===0)vy=0;player.rotation.y=yaw;player.rotation.x=THREE.MathUtils.lerp(player.rotation.x,dodging?-.22:sprint?-.055:0,.12);if(performance.now()>dodgeCooldownUntil){const db=$('dodge');if(db)db.classList.remove('cooldown');}if(performance.now()>empReadyAt){const eb=$('emp');if(eb)eb.classList.remove('cooldown');}for(let z of zombies){if(!z.userData.alive)continue;const phase=clock.elapsedTime*5+z.userData.phase;z.userData.torso.rotation.z=Math.sin(phase)*.055;z.userData.torso.rotation.x=-.12+Math.sin(phase*.5)*.045;for(const a of z.userData.limbs.arms)a.mesh.rotation.x=-.20+Math.sin(phase+a.side)*.28;for(const a of z.userData.limbs.forearms)a.mesh.rotation.x=-.30+Math.sin(phase*1.1+a.side)*.20;for(const l of z.userData.limbs.legs)l.mesh.rotation.x=Math.sin(phase+l.side*Math.PI)*.34;z.position.y=.035+Math.abs(Math.sin(phase))*((z.position.distanceTo(player.position)<55)?.055:.018);z.rotation.z=Math.sin(phase*.5)*.035;if(z.userData.hitUntil&&performance.now()<z.userData.hitUntil){z.userData.torso.material.emissive.setHex(0x5b2018);z.userData.torso.material.emissiveIntensity=.7;}else{z.userData.torso.material.emissive.setHex(0x000000);z.userData.torso.material.emissiveIntensity=0;}let d=z.position.distanceTo(player.position);if(z.userData.boss&&d<10){triggerBossSlam(z);}if(d<55){let dir=player.position.clone().sub(z.position);dir.y=0;dir.normalize();z.position.addScaledVector(dir,(z.userData.speed||(1.25+Math.min(waveNumber*.06,.8)))*(z.userData.slowUntil&&performance.now()<z.userData.slowUntil?.28:1)*dt);z.lookAt(player.position.x,0,player.position.z);if(d<2.5&&Math.random()<.012&&performance.now()>damageInvulnerableUntil){applyDamage(4);damageFx.classList.remove('pulse');void damageFx.offsetWidth;damageFx.classList.add('pulse');updateHud();}}}for(let i=supplies.length-1;i>=0;i--){const item=supplies[i];item.rotation.y+=dt*1.25;item.position.y=.78+Math.sin(clock.elapsedTime*2.8+item.userData.phase)*.13;if(item.position.distanceTo(player.position)<2.7){if(item.userData.type==='med'){const before=hp;hp=Math.min(100,hp+30);showToast(hp>before?'ĐÃ NHẬN TÚI CỨU THƯƠNG +'+(hp-before)+' HP':'MÁU ĐÃ ĐẦY');}else if(item.userData.type==='armor'){const before=armor;armor=Math.min(60,armor+35);showToast(armor>before?'ĐÃ NHẬN GIÁP +'+(armor-before):'GIÁP ĐÃ ĐẦY');}else{ammo=Math.min(60,ammo+30);showToast('ĐÃ NHẬN ĐẠN TIẾP TẾ +30');}scene.remove(item);supplies.splice(i,1);updateHud();}}if(hp<=0){$('wave').textContent='BẠN ĐÃ BỊ HẠ — TẢI LẠI TRANG ĐỂ CHƠI LẠI';started=false;}const remaining=zombies.filter(z=>z.userData.alive).length;if(remaining===0){if(waveBreak<0){waveBreak=clock.elapsedTime+3;$('wave').textContent='KHU VỰC ĐÃ SẠCH — ĐỢT TIẾP THEO ĐANG ĐẾN';}else if(clock.elapsedTime>=waveBreak){waveBreak=-1;launchNextWave();}}else{waveBreak=-1;}updateSupportDrone(performance.now(),clock.elapsedTime,dt);cameraUpdate();drawMap();updateBossHud();}renderer.render(scene,camera);}animate();updateHud();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
