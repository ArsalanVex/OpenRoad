import * as THREE from 'https://esm.sh/three@0.160.0';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const $=s=>document.querySelector(s), root=$('#game');
const catalog=[
 {brand:'Iran Khodro',logo:'IK',model:'Samand LX',kind:'sedan',url:'https://mint.gg/free-3d-models/download/black-car.glb',power:210,handling:68,color:'#dfe4e8'},
 {brand:'Iran Khodro',logo:'IK',model:'Dena Plus',kind:'sedan',url:'https://mint.gg/free-3d-models/download/realistic-modern-car.glb',power:215,handling:72,color:'#263e5c'},
 {brand:'Iran Khodro',logo:'IK',model:'Peugeot 405',kind:'classic',url:'https://mint.gg/free-3d-models/download/two-door-sedan.glb',power:160,handling:62,color:'#aeb5bd'},
 {brand:'Lamborghini',logo:'L',model:'Aventador',kind:'sport',url:'https://mint.gg/free-3d-models/download/gold-sports-car.glb',power:740,handling:86,color:'#e6bd20'},
 {brand:'Lamborghini',logo:'L',model:'Huracán',kind:'sport',url:'https://mint.gg/free-3d-models/download/supercar.glb',power:610,handling:88,color:'#c92b23'},
 {brand:'Porsche',logo:'P',model:'911 Carrera',kind:'sport',url:'https://mint.gg/free-3d-models/download/supercar.glb',power:385,handling:91,color:'#b52b25'},
 {brand:'BMW',logo:'B',model:'M3',kind:'sport',url:'https://mint.gg/free-3d-models/download/gold-sports-car.glb',power:510,handling:84,color:'#2364a5'},
 {brand:'Mercedes-Benz',logo:'M',model:'AMG GT',kind:'sport',url:'https://mint.gg/free-3d-models/download/supercar.glb',power:585,handling:82,color:'#30363b'},
 {brand:'Toyota',logo:'T',model:'Supra',kind:'sport',url:'https://mint.gg/free-3d-models/download/gold-sports-car.glb',power:382,handling:83,color:'#d63b22'}
];
let carIndex=0, selected=catalog[0], loadedCar=null, carGroup=new THREE.Group(), wheelDecor=[];
let gas=0,brake=0,steer=0,speed=0,yaw=0,cockpit=false,isDriving=false;
let config={traffic:'off',weather:'sun',time:'day'};
let custom={paint:'#dfe4e8',glass:'#18232d',rim:'#c6cbd0',rimStyle:'sport',light:'#fff4d6',height:0};
let upgrades={engine:0,turbo:0,brakes:0,suspension:0,gearbox:0};
let performance={power:1,braking:1,handling:1,top:1};
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9dbdc9);scene.fog=new THREE.Fog(0x9dbdc9,160,850);
const camera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.1,1800);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;root.appendChild(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xe4f5ff,0x59644b,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffedcf,2.3);sun.position.set(-90,140,60);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function box(p,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(2200,2200),mat('#6c895e'));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const roadMat=mat('#30383d'),lineMat=mat('#d7d2b8'),sideMat=mat('#999d99');
function buildBlock(cx,cz){
 for(let k=0;k<4;k++){const x=cx+(k%2?24:-24),z=cz+(k<2?-24:24),h=10+Math.random()*38,w=18+Math.random()*17,d=17+Math.random()*17;
 const colors=['#9caaa9','#b5a995','#7d929b','#c0b9a8','#8d969b'];box(scene,w,h,d,x,h/2,z,mat(colors[Math.floor(Math.random()*colors.length)]));
 for(let y=3;y<h-2;y+=4)for(let q=-1;q<=1;q++)box(scene,2.5,1.3,.08,x+q*5,y,z-d/2-.05,mat('#385361',.3));
 if(Math.random()>.35){box(scene,.7,3,.7,x+17,1.5,z+16,mat('#70553a'));const crown=new THREE.Mesh(new THREE.SphereGeometry(3.2,8,7),mat('#356343'));crown.position.set(x+17,4.2,z+16);scene.add(crown);}
 }}
function makeCity(){for(let i=-5;i<=5;i++){const p=i*105;const r1=new THREE.Mesh(new THREE.PlaneGeometry(22,1100),roadMat);r1.rotation.x=-Math.PI/2;r1.position.set(p,.015,0);scene.add(r1);const r2=new THREE.Mesh(new THREE.PlaneGeometry(1100,22),roadMat);r2.rotation.x=-Math.PI/2;r2.position.set(0,.02,p);scene.add(r2);
 for(let n=-5;n<=5;n++){const z=n*105;box(scene,2,.05,1100,p+13,.05,0,sideMat);box(scene,2,.05,1100,p-13,.05,0,sideMat);box(scene,1100,.05,2,0,.05,z+13,sideMat);box(scene,1100,.05,2,0,.05,z-13,sideMat);if(i<5&&n<5)buildBlock(p+52.5,z+52.5);}}
 for(let i=-5;i<=5;i++)for(let z=-540;z<540;z+=18){box(scene,.22,.025,7,i*105,.09,z,lineMat);box(scene,7,.025,.22,z,.09,i*105,lineMat);}
 for(let i=0;i<34;i++){const a=i/34*Math.PI*2,h=22;const hill=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat(i%2?'#718b62':'#81966b'));hill.position.set(Math.cos(a)*680,h,Math.sin(a)*680);hill.scale.set(115,38,150);scene.add(hill);}
}
makeCity();
scene.add(carGroup);carGroup.position.set(0,0,0);
const loader=new GLTFLoader();
const weatherGroup=new THREE.Group(),trafficGroup=new THREE.Group();scene.add(weatherGroup,trafficGroup);let weatherPositions=null,trafficCars=[];
function makeTrafficCar(color){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat(color,.35));body.scale.set(.9,.32,1.9);body.position.y=.58;g.add(body);const cabin=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),mat('#263b48',.2));cabin.scale.set(.68,.34,.82);cabin.position.set(0,.91,-.12);g.add(cabin);for(const x of [-.78,.78])for(const z of [-1.15,1.15]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.18,18),mat('#111315'));w.rotation.z=Math.PI/2;w.position.set(x,.31,z);g.add(w);}return g;}
function rebuildTraffic(){trafficGroup.clear();trafficCars=[];if(config.traffic!=='on')return;const palette=['#d7dce0','#b52d25','#243e59','#202326','#d7ad28','#e9e9e9'];for(let i=0;i<7;i++){const g=makeTrafficCar(palette[i%palette.length]);const lane=i%2?5.2:-5.2;const z=-100+i*34;g.position.set(lane,0,z);trafficGroup.add(g);trafficCars.push({group:g,speed:8+(i%3)*3,baseZ:z});}}
function rebuildWeather(){weatherGroup.clear();weatherPositions=null;if(config.weather!=='rain'&&config.weather!=='snow')return;const count=config.weather==='rain'?520:300;const arr=new Float32Array(count*3);for(let i=0;i<count;i++){arr[i*3]=(Math.random()-.5)*100;arr[i*3+1]=Math.random()*35+2;arr[i*3+2]=(Math.random()-.5)*100;}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(arr,3));let obj;if(config.weather==='rain'){const lines=[];for(let i=0;i<count;i++){lines.push(arr[i*3],arr[i*3+1],arr[i*3+2],arr[i*3]-.12,arr[i*3+1]-.9,arr[i*3+2]);}const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));obj=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xb8d8ef,transparent:true,opacity:.48}));weatherPositions=lg.attributes.position;}else{obj=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffffff,size:.16,transparent:true,opacity:.8}));weatherPositions=geo.attributes.position;}weatherGroup.add(obj);}
function fallbackCar(){const g=new THREE.Group();const bodyMat=mat(custom.paint,.27);const body=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),bodyMat);body.scale.set(1.02,.38,2.05);body.position.y=.66;g.add(body);
 const roof=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat('#18232d',.25));roof.scale.set(.73,.38,.9);roof.position.set(0,1.05,-.05);g.add(roof);
 for(const x of [-.88,.88])for(const z of [-1.25,1.25]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,.22,24),mat('#111315'));tire.rotation.z=Math.PI/2;tire.position.set(x,.38,z);g.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.235,24),mat(custom.rim,.3));rim.rotation.z=Math.PI/2;rim.position.copy(tire.position);g.add(rim);}
 return g;}
function makeVertexPaint(mesh){const geo=mesh.geometry;geo.computeBoundingBox();const b=geo.boundingBox, p=geo.attributes.position;const colors=[];const h=b.max.y-b.min.y,w=b.max.x-b.min.x;const body=new THREE.Color(custom.paint),glass=new THREE.Color(custom.glass),tire=new THREE.Color('#151719'),lamp=new THREE.Color(custom.light);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),yn=(y-b.min.y)/h,xn=Math.abs(x)/(w/2);let c=body;
 if(yn>.61&&xn<.82)c=glass;else if(yn<.25&&xn>.56)c=tire;else if(yn>.26&&((z>b.max.z*.83)||(z<b.min.z*.83))&&xn>.35)c=lamp;
 colors.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const material=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.31});
 mesh.material=material;mesh.castShadow=true;mesh.receiveShadow=true;
}
function addRimDecor(parent){wheelDecor.forEach(o=>parent.remove(o));wheelDecor=[];const positions=[[-.78,.42,1.25],[.78,.42,1.25],[-.78,.42,-1.25],[.78,.42,-1.25]];
 for(const [x,y,z] of positions){const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.035,custom.rimStyle==='multi'?24:custom.rimStyle==='classic'?8:12),mat(custom.rim,.24));hub.rotation.z=Math.PI/2;hub.position.set(x,y,z);parent.add(hub);wheelDecor.push(hub);}
}
function applyCustom(){if(loadedCar){loadedCar.traverse(o=>{if(o.isMesh)makeVertexPaint(o);});}addRimDecor(carGroup);}
function normalizeModel(model){const b=new THREE.Box3().setFromObject(model),size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());model.position.sub(center);const scale=4.2/Math.max(size.x,size.z);model.scale.setScalar(scale);const bb=new THREE.Box3().setFromObject(model);model.position.y-=bb.min.y-.04;model.rotation.y=Math.PI;return model;}
function loadVehicle(entry){selected=entry;$('#carname').textContent=entry.model;$('#brandname').textContent=entry.brand;$('#captionModel').textContent=entry.model;$('#captionBrand').textContent=entry.brand;$('#brandLogo').textContent=entry.logo;$('#brandMark').textContent=entry.logo;$('#statSpeed').style.width=Math.min(96,entry.power/8)+'%';$('#statPower').style.width=Math.min(96,entry.power/8)+'%';$('#statHandling').style.width=entry.handling+'%';$('#statBrake').style.width=(65+upgrades.brakes*6)+'%';
 if(loadedCar){carGroup.remove(loadedCar);loadedCar=null;}wheelDecor.forEach(o=>carGroup.remove(o));wheelDecor=[];
 loader.load(entry.url,g=>{if(selected!==entry)return;loadedCar=normalizeModel(g.scene);carGroup.add(loadedCar);applyCustom();},undefined,()=>{if(selected!==entry)return;loadedCar=fallbackCar();carGroup.add(loadedCar);});}
function updateCarUI(){const e=catalog[carIndex];$('#brandChoice').textContent=e.brand;$('#modelChoice').textContent=e.model;$('#showroomStatus').textContent=e.model+' · '+e.brand;}
function selectCatalog(i){carIndex=(i+catalog.length)%catalog.length;selected=catalog[carIndex];custom.paint=selected.color;updateCarUI();loadVehicle(selected);}
function openPanel(id){document.querySelectorAll('.panel').forEach(p=>p.classList.remove('show'));$(id).classList.add('show');$('#driveHud').style.display='none';isDriving=false;gas=brake=steer=0;}
function closePanels(){document.querySelectorAll('.panel').forEach(p=>p.classList.remove('show'));isDriving=false;$('#driveHud').style.display='none';}
$('#prevCar').onclick=()=>selectCatalog(carIndex-1);$('#nextCar').onclick=()=>selectCatalog(carIndex+1);$('#showroomBtn').onclick=$('#showroomTab').onclick=()=>{updateCarUI();openPanel('#showroomPanel');};
$('#brandPrev').onclick=()=>{let b=catalog[carIndex].brand;let brands=[...new Set(catalog.map(x=>x.brand))],i=brands.indexOf(b);let next=brands[(i-1+brands.length)%brands.length];selectCatalog(catalog.findIndex(x=>x.brand===next));updateCarUI();};
$('#brandNext').onclick=()=>{let b=catalog[carIndex].brand;let brands=[...new Set(catalog.map(x=>x.brand))],i=brands.indexOf(b);let next=brands[(i+1)%brands.length];selectCatalog(catalog.findIndex(x=>x.brand===next));updateCarUI();};
$('#modelPrev').onclick=()=>{const group=catalog.map((x,i)=>({x,i})).filter(v=>v.x.brand===selected.brand);const n=group.findIndex(v=>v.i===carIndex);selectCatalog(group[(n-1+group.length)%group.length].i);updateCarUI();};
$('#modelNext').onclick=()=>{const group=catalog.map((x,i)=>({x,i})).filter(v=>v.x.brand===selected.brand);const n=group.findIndex(v=>v.i===carIndex);selectCatalog(group[(n+1)%group.length].i);updateCarUI();};
$('#confirmCar').onclick=()=>openPanel('#mainPanel');
$('#startBtn').onclick=()=>openPanel('#startPanel');$('#customBtn').onclick=()=>openPanel('#customPanel');$('#upgradeBtn').onclick=()=>openPanel('#upgradePanel');$('#settingsBtn').onclick=()=>openPanel('#settingsPanel');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>openPanel('#mainPanel'));
document.querySelectorAll('.chip[data-group]').forEach(b=>b.onclick=()=>{const g=b.dataset.group;config[g]=b.dataset.value;document.querySelectorAll('.chip[data-group="'+g+'"]').forEach(x=>x.classList.toggle('active',x===b));});
$('#enterDrive').onclick=()=>{closePanels();isDriving=true;cockpit=true;$('#driveHud').style.display='block';applyEnvironment();if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});if(screen.orientation?.lock)screen.orientation.lock('landscape').catch(()=>{});};
$('#cameraBtn').onclick=()=>cockpit=!cockpit;$('#pauseBtn').onclick=()=>openPanel('#mainPanel');$('#resetBtn').onclick=()=>{carGroup.position.set(0,0,0);carGroup.rotation.y=0;yaw=0;speed=0;};
function applyEnvironment(){const night=config.time==='night';sun.intensity=night?.22:2.3;hemi.intensity=night?.35:2.1;scene.background=new THREE.Color(night?0x101a2d:config.weather==='fog'?0xb4bdc0:config.weather==='rain'?0x566879:config.weather==='snow'?0xbac7d1:0x9dbdc9);scene.fog.color.copy(scene.background);scene.fog.near=config.weather==='fog'?30:160;scene.fog.far=config.weather==='fog'?240:850;$('#driveNotice').textContent=(config.traffic==='on'?'ترافیک روشن':'ترافیک خاموش')+' · '+({sun:'آفتابی',rain:'بارانی',snow:'برفی',fog:'مه‌آلود'}[config.weather])+' · '+(night?'شب':'روز');rebuildWeather();rebuildTraffic();}
let activeCustomPick='paint';
const customLabels={paint:'رنگ بدنه',glass:'رنگ شیشه',rim:'رنگ رینگ',light:'رنگ چراغ',plate:'رنگ پلاک',height:'ارتفاع خودرو'};
const freePicker=$('#freeColorPicker'),control=$('#customControls'),controlBody=$('#customControlBody');
function refreshCustomPreview(){if(loadedCar){loadedCar.traverse(o=>{if(o.isMesh)makeVertexPaint(o);});}addRimDecor(carGroup);}
function showCustomControl(key){
 activeCustomPick=key;$('#customControlTitle').textContent=customLabels[key]||'شخصی‌سازی';control.classList.add('open');controlBody.innerHTML='';
 if(key==='height'){
  const wrap=document.createElement('div');wrap.style.width='100%';wrap.innerHTML='<label style="display:block;margin-bottom:8px">تنظیم ارتفاع خودرو</label><input class="custom-range" id="customHeightRange" type="range" min="-20" max="20" value="'+Math.round(custom.height*100)+'"><span id="heightValue">'+Math.round(custom.height*100)+'%</span>';
  controlBody.append(wrap);wrap.querySelector('input').oninput=e=>{custom.height=Number(e.target.value)/100;$('#heightValue').textContent=e.target.value+'%';carGroup.position.y=custom.height;};return;
 }
 if(key==='rim'){
  const style=document.createElement('div');style.style.display='flex';style.style.gap='8px';style.innerHTML='<button class="free-color-btn" data-style="sport">اسپرت</button><button class="free-color-btn" data-style="multi">چندپره</button><button class="free-color-btn" data-style="classic">کلاسیک</button>';
  style.querySelectorAll('button').forEach(b=>b.onclick=()=>{custom.rimStyle=b.dataset.style;refreshCustomPreview();});controlBody.append(style);
 }
 const pick=document.createElement('button');pick.className='free-color-btn';pick.textContent='🎨 انتخاب هر رنگ دلخواه';pick.onclick=()=>{freePicker.value=custom[key]||'#ffffff';freePicker.click();};controlBody.append(pick);
 const current=document.createElement('span');current.textContent='رنگ فعلی: '+(custom[key]||'#ffffff');current.style.color='#fff';current.style.fontSize='12px';controlBody.append(current);
}
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>showCustomControl(b.dataset.pick));
$('#closeCustomControls').onclick=()=>control.classList.remove('open');
freePicker.oninput=e=>{custom[activeCustomPick]=e.target.value;refreshCustomPreview();showCustomControl(activeCustomPick);};
$('#rideHeight')?.addEventListener('input',e=>custom.height=Number(e.target.value)/100);
$('#saveCustom').onclick=()=>{carGroup.position.y=custom.height;refreshCustomPreview();openPanel('#mainPanel');};
function refreshUpgrades(){for(const k of Object.keys(upgrades))$('#'+k+'Level').textContent='مرحله '+upgrades[k];performance.power=1+upgrades.engine*.12+upgrades.turbo*.22;performance.top=1+upgrades.gearbox*.12+upgrades.turbo*.08;performance.braking=1+upgrades.brakes*.18;performance.handling=1+upgrades.suspension*.1;}
document.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>{const k=b.dataset.upgrade;if(upgrades[k]<5){upgrades[k]++;refreshUpgrades();}else b.textContent='حداکثر ارتقا';});
$('#applySettings').onclick=()=>{const q=$('#quality').value,fps=Number($('#fps').value);renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?.65:q==='medium'?1:q==='high'?1.3:1.6));renderer.shadowMap.enabled=q!=='low';renderer.shadowMap.type=q==='ultra'?THREE.PCFSoftShadowMap:THREE.BasicShadowMap;window.__fps=fps;renderer.setSize(innerWidth,innerHeight);openPanel('#mainPanel');};
function bindHold(id,down,up){const el=$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();down();el.setPointerCapture(e.pointerId);});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();up();}));}
bindHold('#gas',()=>gas=1,()=>gas=0);bindHold('#brake',()=>brake=1,()=>brake=0);bindHold('#left',()=>steer=-1,()=>{if(steer<0)steer=0;});bindHold('#right',()=>steer=1,()=>{if(steer>0)steer=0;});
addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='w')gas=1;if(e.key==='ArrowDown'||e.key==='s')brake=1;if(e.key==='ArrowLeft'||e.key==='a')steer=-1;if(e.key==='ArrowRight'||e.key==='d')steer=1;if(e.key==='Escape')openPanel('#mainPanel');if(e.key.toLowerCase()==='c')cockpit=!cockpit;});
addEventListener('keyup',e=>{if(['ArrowUp','w'].includes(e.key))gas=0;if(['ArrowDown','s'].includes(e.key))brake=0;if(['ArrowLeft','a','ArrowRight','d'].includes(e.key))steer=0;});
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 const maxSpeed=48*performance.top;const accel=gas*18*performance.power*selected.power/210-brake*27*performance.braking-Math.sign(speed)*Math.abs(speed)*.34;speed=THREE.MathUtils.clamp(speed+accel*dt,-9,maxSpeed);
 yaw+=steer*speed*.0065*(selected.handling/70)*performance.handling*dt;carGroup.rotation.y=yaw;carGroup.position.x+=Math.sin(yaw)*speed*dt;carGroup.position.z+=Math.cos(yaw)*speed*dt;
 let desiredPos,look;if(!isDriving){desiredPos=carGroup.position.clone().add(new THREE.Vector3(7,3.8,8));look=carGroup.position.clone().add(new THREE.Vector3(0,.8,0));}else if(cockpit){desiredPos=carGroup.localToWorld(new THREE.Vector3(0,1.35,.2));look=desiredPos.clone().add(new THREE.Vector3(Math.sin(yaw),-.02,Math.cos(yaw)).multiplyScalar(15));}else{desiredPos=carGroup.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*8,3.2,-Math.cos(yaw)*8));look=carGroup.position.clone().add(new THREE.Vector3(0,1,0));}
 camera.position.lerp(desiredPos,1-Math.exp(-dt*7));camera.lookAt(look);$('#speed').textContent=Math.round(Math.abs(speed)*3.6);weatherGroup.position.copy(carGroup.position);if(weatherPositions){const a=weatherPositions.array;const stride=config.weather==='rain'?6:3;for(let i=0;i<a.length;i+=stride){a[i+1]-=(config.weather==='rain'?26:4)*dt;if(a[i+1]<0)a[i+1]=config.weather==='rain'?38:35;}}trafficCars.forEach(t=>{t.group.position.z+=t.speed*dt;if(t.group.position.z>carGroup.position.z+90)t.group.position.z=carGroup.position.z-150;});renderer.render(scene,camera);}
requestAnimationFrame(animate);loadVehicle(selected);updateCarUI();refreshUpgrades();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
