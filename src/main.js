import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const brands={
 'Lamborghini':[['Aventador',1.35,.86,'#e3b91b'],['Huracán',1.2,1.02,'#c72c25'],['Urus',1.05,1.1,'#263b4a']],
 'Iran Khodro':[['Samand LX',.9,.92,'#d9dce0'],['Dena Plus',.98,1,'#243b55'],['Peugeot 405',.82,.88,'#aeb4bb']],
 'Porsche':[['911 Carrera',1.18,1.2,'#b52c25'],['Cayenne',1.05,1.05,'#202326'],['Taycan',1.24,1.12,'#7c8e9b']],
 'BMW':[['M3',1.22,1.12,'#2364a5'],['M5',1.28,1.05,'#25282b'],['X5',1.08,1.08,'#a9adb1']],
 'Mercedes-Benz':[['AMG GT',1.3,1.1,'#33383d'],['C-Class',.98,1.02,'#b7b9ba'],['G-Class',1.02,.92,'#586b54']],
 'Toyota':[['Supra',1.16,1.12,'#d63b22'],['Land Cruiser',1.02,.9,'#c6c1b6'],['Camry',.94,1.04,'#d7d9dc']]
};
let selected={brand:'Lamborghini',model:'Aventador',power:1.35,handling:.86,color:'#e3b91b'};
let gas=0,brake=0,steer=0,speed=0,yaw=0,cockpit=false,menuOpen=true,isDriving=false;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9dbdc9);scene.fog=new THREE.Fog(0x9dbdc9,170,760);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,1200);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe4f5ff,0x59644b,2));
const sun=new THREE.DirectionalLight(0xffedcf,2.2);sun.position.set(-90,140,60);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(color,rough=.8)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),mat('#6c895e'));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const roadMat=mat('#30383d'),lineMat=mat('#d7d2b8'),sideMat=mat('#999d99');
function box(parent,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function makeCity(){
 // Large connected grid: broad avenues, blocks, sidewalks, street trees and varied buildings.
 for(let i=-5;i<=5;i++){
  const p=i*105;
  const r1=new THREE.Mesh(new THREE.PlaneGeometry(22,1100),roadMat);r1.rotation.x=-Math.PI/2;r1.position.set(p,.015,0);scene.add(r1);
  const r2=new THREE.Mesh(new THREE.PlaneGeometry(1100,22),roadMat);r2.rotation.x=-Math.PI/2;r2.position.set(0,.02,p);scene.add(r2);
  for(let n=-5;n<=5;n++){
   const z=n*105;
   box(scene,2,.05,1100,p+13,.05,0,sideMat);box(scene,2,.05,1100,p-13,.05,0,sideMat);
   box(scene,1100,.05,2,0,.05,z+13,sideMat);box(scene,1100,.05,2,0,.05,z-13,sideMat);
   if(i<5&&n<5)buildBlock(p+52.5,z+52.5);
  }
 }
 // dashed lane markers
 for(let i=-5;i<=5;i++)for(let z=-540;z<540;z+=18){box(scene,.22,.025,7,i*105,.09,z,lineMat);box(scene,7,.025,.22,z,.09,i*105,lineMat);}
 // distant rolling hills
 for(let i=0;i<34;i++){const a=i/34*Math.PI*2;const h=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat(i%2?'#718b62':'#81966b'));h.position.set(Math.cos(a)*680,22,Math.sin(a)*680);h.scale.set(115,38,150);scene.add(h);}
}
function buildBlock(cx,cz){
 for(let k=0;k<4;k++){
  const x=cx+(k%2?24:-24),z=cz+(k<2?-24:24),h=10+Math.random()*40,w=18+Math.random()*17,d=17+Math.random()*17;
  const colors=['#9caaa9','#b5a995','#7d929b','#c0b9a8','#8d969b'];
  const b=box(scene,w,h,d,x,h/2,z,mat(colors[Math.floor(Math.random()*colors.length)]));
  for(let y=3;y<h-2;y+=4)for(let q=-1;q<=1;q++)box(scene,2.5,1.3,.08,x+q*5,y,z-d/2-.05,mat('#385361',.3));
  if(Math.random()>.35){const trunk=box(scene,.7,3,.7,x+17,1.5,z+16,mat('#70553a'));const crown=new THREE.Mesh(new THREE.SphereGeometry(3.2,8,7),mat('#356343'));crown.position.set(x+17,4.2,z+16);scene.add(crown);}
 }
}
makeCity();

const car=new THREE.Group();scene.add(car);
let carPaint=mat(selected.color,.28);
const carBody=box(car,1.9,.55,4.1,0,.72,0,carPaint);
box(car,1.55,.72,1.95,0,1.32,-.22,mat('#263e4b',.25));
box(car,1.7,.15,.65,0,1.05,1.48,mat('#151c20'));
const wheels=[];
for(const x of [-1,1])for(const z of [-1.35,1.35]){
 const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.24,16),mat('#171a1d'));w.rotation.z=Math.PI/2;w.position.set(x,.38,z);car.add(w);wheels.push(w);
}
const cabin=new THREE.Group();car.add(cabin);
box(cabin,1.45,.12,.8,0,1.42,.25,mat('#101a20'));
box(cabin,.12,.48,.12,0,1.16,.65,mat('#222a2e'));
const cockpitAnchor=new THREE.Object3D();cockpitAnchor.position.set(0,1.53,.65);car.add(cockpitAnchor);
let cameraMode=true;
function chooseCar(){
 carPaint.color.set(selected.color);document.querySelector('#carname').textContent=selected.model;document.querySelector('#brandname').textContent=selected.brand;document.querySelector('#menuCar').textContent=selected.model;document.querySelector('#menuBrand').textContent=selected.brand;
}
function buildModelOptions(){
 const b=document.querySelector('#brand'),m=document.querySelector('#model');
 b.innerHTML=Object.keys(brands).map(x=>'<option>'+x+'</option>').join('');b.value=selected.brand;
 const refresh=()=>{m.innerHTML=brands[b.value].map(x=>'<option>'+x[0]+'</option>').join('');};
 b.onchange=refresh;refresh();
 m.onchange=()=>{const v=brands[b.value].find(x=>x[0]===m.value);document.querySelector('#carStats').innerHTML='<div class="choice">قدرت<br><b>'+Math.round(v[1]*100)+'</b></div><div class="choice">فرمان‌پذیری<br><b>'+Math.round(v[2]*100)+'</b></div>';};
 m.onchange();
 document.querySelector('#selectCar').onclick=()=>{const v=brands[b.value].find(x=>x[0]===m.value);selected={brand:b.value,model:v[0],power:v[1],handling:v[2],color:v[3]};chooseCar();show('#mainPanel');};
}
buildModelOptions();
function show(id){document.querySelectorAll('.panel').forEach(p=>p.style.display='none');document.querySelector(id).style.display='flex';menuOpen=true;document.querySelector('#driveHud').style.display='none';isDriving=false;}
function hidePanels(){document.querySelectorAll('.panel').forEach(p=>p.style.display='none');menuOpen=false;}
function startDriving(){hidePanels();isDriving=true;cockpit=true;document.querySelector('#driveHud').style.display='block';}
document.querySelector('#driveBtn').onclick=startDriving;
document.querySelector('#garageBtn').onclick=()=>show('#garagePanel');
document.querySelector('#settingsBtn').onclick=()=>show('#settingsPanel');
document.querySelector('#settingsTab').onclick=()=>show('#settingsPanel');
document.querySelector('#settingsBack').onclick=()=>show('#mainPanel');
document.querySelector('#backHome').onclick=()=>show('#settingsPanel');
document.querySelector('#garageBack').onclick=()=>show('#mainPanel');
document.querySelector('#menuBtn')?.addEventListener('click',()=>show('#mainPanel'));
document.querySelector('#pauseBtn').onclick=()=>show('#mainPanel');
document.querySelector('#cameraBtn').onclick=()=>{cockpit=!cockpit;};
document.querySelector('#resetBtn').onclick=()=>{car.position.set(0,0,0);car.rotation.y=0;yaw=0;speed=0;};
document.querySelector('#applySettings').onclick=()=>{
 const q=document.querySelector('#quality').value, fps=Number(document.querySelector('#fps').value);
 renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?.75:q==='medium'?1:q==='high'?1.5:2));
 renderer.shadowMap.enabled=q!=='low';renderer.shadowMap.type=q==='ultra'?THREE.PCFSoftShadowMap:THREE.BasicShadowMap;
 renderer.setSize(innerWidth,innerHeight);renderer.info.autoReset=true;window.__fps=fps;show('#mainPanel');
};
function bindHold(id,down,up){const el=document.querySelector(id);el.addEventListener('pointerdown',e=>{e.preventDefault();down();el.setPointerCapture(e.pointerId);});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();up();}));}
bindHold('#gas',()=>gas=1,()=>gas=0);bindHold('#brake',()=>brake=1,()=>brake=0);bindHold('#left',()=>steer=-1,()=>{if(steer<0)steer=0;});bindHold('#right',()=>steer=1,()=>{if(steer>0)steer=0;});
addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='w')gas=1;if(e.key==='ArrowDown'||e.key==='s')brake=1;if(e.key==='ArrowLeft'||e.key==='a')steer=-1;if(e.key==='ArrowRight'||e.key==='d')steer=1;if(e.key==='Escape')show('#mainPanel');if(e.key.toLowerCase()==='c')cockpit=!cockpit;});
addEventListener('keyup',e=>{if(['ArrowUp','w'].includes(e.key))gas=0;if(['ArrowDown','s'].includes(e.key))brake=0;if(['ArrowLeft','a','ArrowRight','d'].includes(e.key))steer=0;});
let last=performance.now(),displaySpeed=0;
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 const accel=gas*18*selected.power-brake*27-Math.sign(speed)*Math.abs(speed)*.34;
 speed=THREE.MathUtils.clamp(speed+accel*dt,-9,48*selected.power);
 yaw+=steer*speed*.0065*selected.handling*dt;
 car.rotation.y=yaw;car.position.x+=Math.sin(yaw)*speed*dt;car.position.z+=Math.cos(yaw)*speed*dt;
 wheels.forEach(w=>w.rotation.x+=speed*dt*1.7);
 let desiredPos,desiredLook;
 if(!isDriving){desiredPos=car.position.clone().add(new THREE.Vector3(7,4,8));desiredLook=car.position.clone().add(new THREE.Vector3(0,1,0));}
 else if(cockpit){desiredPos=cockpitAnchor.getWorldPosition(new THREE.Vector3());desiredLook=desiredPos.clone().add(new THREE.Vector3(Math.sin(yaw),-.02,Math.cos(yaw)).multiplyScalar(15));}
 else{desiredPos=car.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*8,3.6,-Math.cos(yaw)*8));desiredLook=car.position.clone().add(new THREE.Vector3(0,1,0));}
 camera.position.lerp(desiredPos,1-Math.exp(-dt*8));camera.lookAt(desiredLook);
 const speedEl=document.querySelector('#speed');if(speedEl)speedEl.textContent=Math.round(Math.abs(speed)*3.6);
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
chooseCar();show('#mainPanel');
// Simple showroom carousel and model navigation.
let carIndex=0;const carEntries=Object.entries(brands);
function pickEntry(dir){carIndex=(carIndex+dir+carEntries.length)%carEntries.length;const [brand,models]=carEntries[carIndex];const b=document.querySelector('#brand'),m=document.querySelector('#model');b.value=brand;b.dispatchEvent(new Event('change'));m.value=models[0][0];m.dispatchEvent(new Event('change'));}
document.querySelector('#prevCar').onclick=()=>pickEntry(-1);document.querySelector('#nextCar').onclick=()=>pickEntry(1);
document.querySelector('#prevModel').onclick=()=>{const m=document.querySelector('#model');m.selectedIndex=(m.selectedIndex-1+m.options.length)%m.options.length;m.dispatchEvent(new Event('change'));};
document.querySelector('#nextModel').onclick=()=>{const m=document.querySelector('#model');m.selectedIndex=(m.selectedIndex+1)%m.options.length;m.dispatchEvent(new Event('change'));};
document.querySelector('#tuningBtn').onclick=()=>show('#settingsPanel');document.querySelector('#customBtn').onclick=()=>show('#garagePanel');
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
