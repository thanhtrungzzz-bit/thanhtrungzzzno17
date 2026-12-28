import * as THREE from 'three';

const mount=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x071321); scene.fog=new THREE.Fog(0x071321,180,720);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,1600);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.18; mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9cecff,0x18243c,2.0));
const sun=new THREE.DirectionalLight(0xc4f4ff,2.2); sun.position.set(-18,32,15); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const glow1=new THREE.PointLight(0x18cfff,35,90); glow1.position.set(0,8,0); scene.add(glow1);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(2000,2000),new THREE.MeshStandardMaterial({color:0x172b3c,roughness:.88,metalness:.15}));
floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const grid=new THREE.GridHelper(2000,200,0x237b91,0x24465a); grid.position.y=.015; grid.material.transparent=true; grid.material.opacity=.28; scene.add(grid);
const mat=(color,emissive=0x000000,rough=.5)=>new THREE.MeshStandardMaterial({color,emissive,emissiveIntensity:1.1,roughness:rough,metalness:.35});
const cyan=mat(0x1c9db4,0x087d9a), dark=mat(0x14263c), pink=mat(0xc12f68,0x4b0924), leaf=mat(0x174d49,0x062b27);
function box(x,y,z,sx,sy,sz,m){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
// Thế giới mở 2 km x 2 km: phố, rừng và các căn cứ.
const roadMat=mat(0x263746), roadLine=mat(0x48d8e8,0x124b59);
for(let k=-4;k<=4;k++){
 const road1=new THREE.Mesh(new THREE.PlaneGeometry(2000,18),roadMat);road1.rotation.x=-Math.PI/2;road1.position.set(0,.025,k*220);scene.add(road1);
 const road2=new THREE.Mesh(new THREE.PlaneGeometry(18,2000),roadMat);road2.rotation.x=-Math.PI/2;road2.position.set(k*220,.026,0);scene.add(road2);
}
let seed=94721;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
for(let i=0;i<520;i++){
 const x=(rand()-.5)*1800,z=(rand()-.5)*1800;
 if(rand()<.58){
  const w=8+rand()*18,d=8+rand()*18,h=7+rand()*34;
  box(x,h/2,z,w,h,d,dark);
  if(rand()>.35)box(x,h+.12,z,w+.5,.24,d+.5,cyan);
  if(rand()>.55)box(x,h*.55,z+d/2+.04,w*.45,1.2,.08,pink);
 }else{
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,4,7),dark);trunk.position.set(x,2,z);scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.5+rand()*1.5,1),leaf);crown.position.set(x,5,z);crown.castShadow=true;scene.add(crown);
 }
}
for(const [x,z,c] of [[-650,-620,0x25d9ff],[650,-620,0xff4d8d],[-650,650,0x9cff72],[650,650,0xffc15c]]){
 const beacon=new THREE.Mesh(new THREE.CylinderGeometry(2,2,32,12),mat(c,c));beacon.position.set(x,16,z);scene.add(beacon);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(5,.25,8,32),mat(c,c));halo.rotation.x=Math.PI/2;halo.position.set(x,.3,z);scene.add(halo);
}
function makeHero(){
 const g=new THREE.Group();
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.72,5,10),mat(0x1c9bc0,0x07516e));torso.position.y=1.35;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),mat(0xd6f8ff));head.position.y=2.05;g.add(head);
 const visor=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.12),mat(0x071b31,0x19dfff));visor.position.set(0,2.08,.27);g.add(visor);
 for(const s of [-1,1]){let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.55,4,8),cyan);arm.position.set(s*.53,1.4,0);arm.rotation.z=s*.18;g.add(arm);let leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.55,4,8),dark);leg.position.set(s*.22,.55,0);g.add(leg)}
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.58,.035,8,28),mat(0x45eaff,0x1acfff));ring.rotation.x=Math.PI/2;ring.position.y=.08;g.add(ring);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g);return g;
}
const hero=makeHero(); hero.position.set(0,0,0);
const enemies=[];
function makeEnemy(x,z){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.IcosahedronGeometry(.68,1),pink);body.position.y=.85;g.add(body);
 const core=new THREE.Mesh(new THREE.SphereGeometry(.25,14,12),mat(0xffd5e7,0xff267c));core.position.set(0,.9,.55);g.add(core);
 for(let i=0;i<4;i++){let a=i*Math.PI/2;let spike=new THREE.Mesh(new THREE.ConeGeometry(.16,.65,6),dark);spike.position.set(Math.cos(a)*.62,.82,Math.sin(a)*.62);spike.rotation.z=Math.cos(a)*.7;spike.rotation.x=Math.sin(a)*.7;g.add(spike)}
 g.position.set(x,0,z);g.userData={hp:3,phase:Math.random()*6,hit:0};scene.add(g);enemies.push(g);
}
for(let i=0;i<24;i++){let a=i*2.4,r=35+(i%6)*12;makeEnemy(Math.cos(a)*r,Math.sin(a)*r)}
const bolts=[];const boltMat=mat(0x8effff,0x36dfff);
function shoot(){if(!playing||cooldown>0)return;cooldown=.22;const dir=new THREE.Vector3();camera.getWorldDirection(dir);const start=hero.position.clone().add(new THREE.Vector3(0,1.55,0));const mesh=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),boltMat);mesh.position.copy(start);scene.add(mesh);bolts.push({mesh,vel:dir.normalize().multiplyScalar(36),life:1.5})}
let playing=false,score=0,hp=100,cooldown=0,clock=new THREE.Clock(),joy={x:0,y:0},keys={},yaw=0,pitch=.15,velocityY=0;
const scoreEl=document.querySelector('#score'),remainEl=document.querySelector('#remaining'),healthFill=document.querySelector('#healthFill');
function updateHud(){scoreEl.textContent=score;remainEl.textContent=enemies.length;healthFill.style.width=hp+'%'}
const mapCanvas=document.querySelector('#minimap'),mapCtx=mapCanvas.getContext('2d');
function drawMap(){
 const c=mapCtx,w=180,h=180,scale=180/420;
 c.clearRect(0,0,w,h);c.fillStyle='#0b1e2b';c.fillRect(0,0,w,h);
 c.strokeStyle='#34566a';c.lineWidth=5;
 for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(w/2+k*55,0);c.lineTo(w/2+k*55,h);c.stroke();c.beginPath();c.moveTo(0,h/2+k*55);c.lineTo(w,h/2+k*55);c.stroke()}
 const ox=hero.position.x,oz=hero.position.z;
 for(const e of enemies){let x=w/2+(e.position.x-ox)*scale,y=h/2+(e.position.z-oz)*scale;if(x>0&&x<w&&y>0&&y<h){c.fillStyle='#ff568e';c.beginPath();c.arc(x,y,3.2,0,Math.PI*2);c.fill()}}
 c.fillStyle='#7df7ff';c.beginPath();c.arc(w/2,h/2,5,0,Math.PI*2);c.fill();
 c.strokeStyle='#7df7ff';c.lineWidth=2;c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2-Math.sin(yaw)*13,h/2-Math.cos(yaw)*13);c.stroke();
}

function finish(win){playing=false;document.querySelector('#end').style.display='grid';document.querySelector('#endTitle').textContent=win?'CHIẾN THẮNG!':'HẾT NĂNG LƯỢNG';document.querySelector('#endText').textContent=`Điểm của bạn: ${score}. ${win?'Bạn đã dọn sạch đấu trường!':'Thử lại và di chuyển liên tục nhé.'}`}
function start(){score=0;hp=100;for(const e of enemies)scene.remove(e);enemies.length=0;for(let i=0;i<24;i++){let a=i*2.4,r=35+(i%6)*12;makeEnemy(Math.cos(a)*r,Math.sin(a)*r)}bolts.forEach(b=>scene.remove(b.mesh));bolts.length=0;hero.position.set(0,0,0);yaw=0;pitch=.15;playing=true;document.querySelector('#start').style.display='none';document.querySelector('#end').style.display='none';updateHud()}
document.querySelector('#play').onclick=start;document.querySelector('#again').onclick=start;
document.querySelector('#fire').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();if(playing&&hero.position.y<.05)velocityY=7.5});
document.querySelector('#dash').addEventListener('pointerdown',e=>{e.preventDefault();if(playing){let f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));hero.position.addScaledVector(f,3.5)}});
const stickArea=document.querySelector('#stickArea'),stick=document.querySelector('#stick');let stickId=null;
stickArea.addEventListener('pointerdown',e=>{stickId=e.pointerId;stickArea.setPointerCapture(stickId);moveStick(e)});
stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});
function moveStick(e){const r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),m=42;if(l>m){dx=dx/l*m;dy=dy/l*m}joy.x=dx/m;joy.y=dy/m;stick.style.transform=`translate(${dx}px,${dy}px)`}
function resetStick(){stickId=null;joy.x=joy.y=0;stick.style.transform='translate(0,0)'}
stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'&&playing&&hero.position.y<.05)velocityY=7.5});
addEventListener('keyup',e=>keys[e.code]=false);
let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX;lastY=e.clientY}});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{if(dragging){yaw-=(e.clientX-lastX)*.005;pitch=Math.max(-.05,Math.min(.65,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY}});
renderer.domElement.addEventListener('click',e=>{if(e.pointerType==='mouse'&&playing)shoot()});
function loop(){
 requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);cooldown=Math.max(0,cooldown-dt);
 if(playing){
  const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,side=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
  const move=new THREE.Vector3(-Math.sin(yaw)*forward+Math.cos(yaw)*side,0,-Math.cos(yaw)*forward-Math.sin(yaw)*side);
  if(move.length()>1)move.normalize();hero.position.addScaledVector(move,dt*8);
  hero.position.x=THREE.MathUtils.clamp(hero.position.x,-950,950);hero.position.z=THREE.MathUtils.clamp(hero.position.z,-950,950);
  if(move.length()>.05)hero.rotation.y=Math.atan2(move.x,move.z);
  velocityY-=18*dt;hero.position.y=Math.max(0,hero.position.y+velocityY*dt);if(hero.position.y===0)velocityY=0;
  for(const e of [...enemies]){
   e.userData.phase+=dt*3;e.position.y=.12+Math.sin(e.userData.phase)*.16;
   const to=hero.position.clone().sub(e.position);to.y=0;const dist=to.length();
   if(dist>1.7){to.normalize();e.position.addScaledVector(to,dt*(2.1+Math.min(score*.015,1.5)));e.rotation.y=Math.atan2(to.x,to.z)}
   else {hp-=dt*9;if(hp<=0){hp=0;updateHud();finish(false);break}}
  }
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.mesh.position.addScaledVector(b.vel,dt);b.life-=dt;let hit=null;for(const e of enemies){if(e.position.distanceTo(b.mesh.position)<.95){hit=e;break}}
   if(hit){hit.userData.hp--;scene.remove(b.mesh);bolts.splice(i,1);if(hit.userData.hp<=0){scene.remove(hit);enemies.splice(enemies.indexOf(hit),1);score+=100;updateHud();if(!enemies.length)finish(true)}continue}
   if(b.life<=0){scene.remove(b.mesh);bolts.splice(i,1)}
  }
  updateHud();drawMap();
 }
 const target=hero.position.clone().add(new THREE.Vector3(0,1.3,0));
 const offset=new THREE.Vector3(Math.sin(yaw)*8,3.8+pitch*3,Math.cos(yaw)*8);
 camera.position.lerp(target.clone().add(offset),.12);camera.lookAt(target);
 glow1.position.set(hero.position.x,7,hero.position.z);
 renderer.render(scene,camera);
}
loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
