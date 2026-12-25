import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9db6b8');
scene.fog = new THREE.FogExp2('#a8b9b5', 0.0018);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 2600);
const clock = new THREE.Clock();

scene.add(new THREE.HemisphereLight('#dce8e3', '#373329', 2.05));
const sunLight = new THREE.DirectionalLight('#ffe0ad', 3.25);
sunLight.position.set(-115, 115, -260);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -95; sunLight.shadow.camera.right = 95;
sunLight.shadow.camera.top = 95; sunLight.shadow.camera.bottom = -95;
sunLight.shadow.bias = -0.00015;
scene.add(sunLight);

const mats = {
  asphalt: new THREE.MeshStandardMaterial({ color: '#303638', roughness: .94 }),
  shoulder: new THREE.MeshStandardMaterial({ color: '#8d8876', roughness: 1 }),
  grass: new THREE.MeshStandardMaterial({ color: '#626f60', roughness: 1 }),
  lane: new THREE.MeshStandardMaterial({ color: '#e4d8b7', roughness: .8, emissive: '#574a30', emissiveIntensity: .16 }),
  rail: new THREE.MeshStandardMaterial({ color: '#aab3ae', metalness: .72, roughness: .32 }),
  bark: new THREE.MeshStandardMaterial({ color: '#615244', roughness: 1 }),
  pine: new THREE.MeshStandardMaterial({ color: '#405b50', roughness: 1 }),
  pineLight: new THREE.MeshStandardMaterial({ color: '#587062', roughness: 1 }),
  rock: new THREE.MeshStandardMaterial({ color: '#817b6a', roughness: 1 }),
  body: new THREE.MeshStandardMaterial({ color: '#d86642', metalness: .58, roughness: .28 }),
  glass: new THREE.MeshStandardMaterial({ color: '#17292d', metalness: .35, roughness: .18, transparent: true, opacity: .88 }),
  tire: new THREE.MeshStandardMaterial({ color: '#151819', roughness: .9 }),
  rim: new THREE.MeshStandardMaterial({ color: '#c5c8bd', metalness: .78, roughness: .25 }),
};

const roadGroup = new THREE.Group(); scene.add(roadGroup);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(50000, 50000), mats.grass);
floor.rotation.x = -Math.PI / 2; floor.position.set(0, -.62, -10000); floor.receiveShadow = true; scene.add(floor);
const curveX = z => 44 * Math.sin(z * .0011) + 18 * Math.sin(z * .00265 + .8);
const slopeX = z => .0484 * Math.cos(z * .0011) + .0477 * Math.cos(z * .00265 + .8);

function stripMesh(zStart, zEnd, width, y, material, step = 5, xOffset = 0) {
  const positions = [], indices = [];
  let n = 0;
  for (let z = zStart; z >= zEnd; z -= step) {
    const x = curveX(z) + xOffset;
    positions.push(x - width / 2, y, z, x + width / 2, y, z);
    if (n) { const a = n * 2; indices.push(a - 2, a - 1, a, a - 1, a + 1, a); }
    n++;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material); mesh.receiveShadow = true; roadGroup.add(mesh); return mesh;
}
stripMesh(180, -20000, 26, -.41, mats.shoulder);
stripMesh(180, -20000, 18, -.37, mats.asphalt);
stripMesh(180, -20000, .24, -.35, mats.lane, 3, -8.7);
stripMesh(180, -20000, .24, -.35, mats.lane, 3, 8.7);
for (let z = 130; z > -19980; z -= 42) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(.16, .035, 12), mats.lane);
  dash.position.set(curveX(z), -.34, z); dash.rotation.y = -Math.atan(slopeX(z)); roadGroup.add(dash);
}

// A long coastal guard rail gives the curves a readable edge and catches the sunset.
const railMat = mats.rail;
const postCount = 2 * Math.ceil(20000 / 8);
const railPosts = new THREE.InstancedMesh(new THREE.BoxGeometry(.11,1.15,.12), mats.rail, postCount);
const postDummy = new THREE.Object3D(); let postIndex=0;
for (const side of [-1, 1]) {
  for (let z = 140; z > -19980; z -= 8) {
    postDummy.position.set(curveX(z)+side*13.5,.08,z); postDummy.rotation.set(0,-Math.atan(slopeX(z)),0); postDummy.updateMatrix();
    railPosts.setMatrixAt(postIndex++,postDummy.matrix);
  }
  const rail = stripMesh(140, -19980, .22, .55, railMat, 5, side * 13.5);
  rail.rotation.y = 0;
}
railPosts.count=postIndex; roadGroup.add(railPosts);

// Sunset disk and broad, soft glow made from a tiny procedural canvas texture.
const sun = new THREE.Mesh(new THREE.SphereGeometry(26, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffdb9e' }));
sun.position.set(-195, 74, -490); scene.add(sun);
const glowCanvas = document.createElement('canvas'); glowCanvas.width = glowCanvas.height = 256;
const gctx = glowCanvas.getContext('2d');
const grd = gctx.createRadialGradient(128,128,5,128,128,125);
grd.addColorStop(0,'rgba(255,220,158,.48)'); grd.addColorStop(.35,'rgba(255,195,132,.18)'); grd.addColorStop(1,'rgba(255,195,132,0)');
gctx.fillStyle = grd; gctx.fillRect(0,0,256,256);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowCanvas), transparent: true, depthWrite: false }));
glow.position.copy(sun.position); glow.scale.set(260,260,1); scene.add(glow);

const rockGroup = new THREE.Group(); scene.add(rockGroup);
const seeded = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
for (let i = 0; i < 29; i++) {
  const z = 170 - i * 105;
  for (const side of [-1, 1]) {
    const scale = 65 + seeded(i * 2 + (side > 0 ? 1 : 0)) * 115;
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(scale * .66, scale * 1.55, 5 + Math.floor(seeded(i + side * 7) * 3)), mats.rock);
    mountain.position.set(curveX(z) + side * (175 + seeded(i * 9 + side) * 180), scale * .66 - .55, z - 35);
    mountain.rotation.y = seeded(i * 4 + side) * 1.5;
    mountain.scale.y = .82 + seeded(i + 80) * .5;
    rockGroup.add(mountain);
  }
}

const treeTotal=1800;
const treeTrunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.14,.22,2.2,5),mats.bark,treeTotal);
const treeLayers=[0,1,2].map(layer=>new THREE.InstancedMesh(new THREE.ConeGeometry(1.48-layer*.25,2.25-layer*.18,6),layer===1?mats.pineLight:mats.pine,treeTotal));
treeTrunks.castShadow=true; treeLayers.forEach(t=>t.castShadow=true);
const treeDummy=new THREE.Object3D(); let treeIndex=0;
for (let i=0; i<900; i++) {
  const z = 145 - i*10.7;
  for (const side of [-1,1]) {
    const r = seeded(i*3+(side>0?1:0));
    const offset = 22 + r*52;
    const s=.65+seeded(i+55)*1.2, x=curveX(z)+side*offset, tz=z+(seeded(i+side*19)-.5)*8;
    treeDummy.position.set(x,-.45+1.1*s,tz); treeDummy.rotation.set(0,seeded(i)*6,0); treeDummy.scale.set(s,s,s); treeDummy.updateMatrix(); treeTrunks.setMatrixAt(treeIndex,treeDummy.matrix);
    for(let layer=0;layer<3;layer++){
      treeDummy.position.set(x,-.45+(2.15+layer*1.25)*s,tz); treeDummy.rotation.set(0,(layer%2)*.42+seeded(i)*6,0); treeDummy.scale.set(s,s,s); treeDummy.updateMatrix(); treeLayers[layer].setMatrixAt(treeIndex,treeDummy.matrix);
    }
    treeIndex++;
  }
}
treeTrunks.count=treeIndex; treeLayers.forEach(t=>t.count=treeIndex); rockGroup.add(treeTrunks,...treeLayers);

const CARS=[
  {make:'LAMBORGHINI',name:'REVUELTO',bhp:1001,engine:'6.5L V12 + 3 MOTORS',layout:'MID-ENGINE · AWD',type:'V12 HYBRID · AWD',color:'#d7ba38',length:4.95,width:2.03,roof:.67,cabin:1.65,cabinZ:.08,wheelbase:2.78,topSpeed:350,style:'wedge',modelPath:'models/free_lamborghini_revuelto.glb'},
  {make:'LAMBORGHINI',name:'TEMERARIO',bhp:907,engine:'4.0L V8 HYBRID',layout:'MID-ENGINE · AWD',type:'V8 HYBRID · AWD',color:'#63a88d',length:4.71,width:1.996,roof:.7,cabin:1.7,cabinZ:.02,wheelbase:2.66,topSpeed:343,style:'wedge'},
  {make:'FERRARI',name:'296 GTB',bhp:819,engine:'3.0L V6 HYBRID',layout:'MID-ENGINE · RWD',type:'V6 HYBRID · RWD',color:'#bf3228',length:4.57,width:1.96,roof:.73,cabin:1.8,cabinZ:.04,wheelbase:2.6,topSpeed:330,style:'round'},
  {make:'FERRARI',name:'12CILINDRI',bhp:819,engine:'6.5L NATURALLY ASPIRATED V12',layout:'FRONT-ENGINE · RWD',type:'NATURALLY ASPIRATED V12',color:'#b9b8ae',length:4.73,width:2.17,roof:.72,cabin:1.68,cabinZ:.3,wheelbase:2.7,topSpeed:340,style:'gt'},
  {make:'MCLAREN',name:'750S',bhp:740,engine:'4.0L TWIN-TURBO V8',layout:'MID-ENGINE · RWD',type:'TWIN-TURBO V8 · RWD',color:'#df7841',length:4.57,width:1.93,roof:.69,cabin:1.82,cabinZ:.04,wheelbase:2.67,topSpeed:332,style:'teardrop'},
  {make:'MCLAREN',name:'ARTURA',bhp:690,bhpLabel:'671–690',engine:'3.0L V6 HYBRID',layout:'MID-ENGINE · RWD',type:'V6 HYBRID · RWD',color:'#8a9dcb',length:4.54,width:1.91,roof:.71,cabin:1.83,cabinZ:.03,wheelbase:2.64,topSpeed:330,style:'teardrop'},
  {make:'MASERATI',name:'MC20',bhp:630,bhpLabel:'621–630',engine:'3.0L TWIN-TURBO V6',layout:'MID-ENGINE · RWD',type:'TWIN-TURBO V6 · RWD',color:'#d1d0c5',length:4.67,width:1.965,roof:.74,cabin:1.77,cabinZ:.08,wheelbase:2.7,topSpeed:325,style:'gt'},
  {make:'PORSCHE',name:'911 TURBO S',bhp:641,engine:'3.7L TWIN-TURBO FLAT-6',layout:'REAR-ENGINE · AWD',type:'TWIN-TURBO FLAT-6 · AWD',color:'#e6e0d1',length:4.53,width:1.9,roof:.8,cabin:1.87,cabinZ:.15,wheelbase:2.45,topSpeed:330,style:'nineeleven',gears:8},
  {make:'LAMBORGHINI',name:'HURACÁN EVO',bhp:631,engine:'5.2L NATURALLY ASPIRATED V10',layout:'MID-ENGINE · AWD',type:'NATURALLY ASPIRATED V10 · AWD',color:'#d51f2a',length:4.52,width:1.93,roof:.68,cabin:1.7,cabinZ:.04,wheelbase:2.62,topSpeed:325,style:'wedge',accent:'#1e2324'},
  {make:'BENTLEY',name:'CONTINENTAL GT',bhp:626,engine:'6.0L TWIN-TURBO W12',layout:'FRONT-ENGINE · AWD',type:'TWIN-TURBO W12 · AWD',color:'#087c75',length:4.85,width:1.97,roof:.82,cabin:2.08,cabinZ:.12,wheelbase:2.85,topSpeed:333,style:'luxury',accent:'#c6b783'}
];
function makeCar(color, traffic = false, spec = {}) {
  const root=new THREE.Group();
  const width=spec.width||1.92,length=spec.length||4.32,roof=spec.roof||.7,cabinL=spec.cabin||1.72,cabinZ=spec.cabinZ||0,wheelbase=spec.wheelbase||2.64;
  const shellMat=new THREE.MeshStandardMaterial({color,metalness:traffic ? .46 : .64,roughness:traffic ? .34 : .25});
  const lower=new THREE.Mesh(new THREE.BoxGeometry(width,.61,length),shellMat); lower.position.y=.66; lower.castShadow=true; root.add(lower);
  const hoodL=spec.style==='gt'||spec.style==='nineeleven'?length*.39:spec.style==='luxury'?length*.43:length*.31;
  const hoodZ=-length*.5+hoodL*.5+.12;
  const hood=new THREE.Mesh(new THREE.BoxGeometry(width*.97,.2,hoodL),shellMat); hood.position.set(0,.99,hoodZ); hood.castShadow=true; root.add(hood);
  const deckL=length*.19,deckZ=length*.5-deckL*.5-.09;
  const deck=new THREE.Mesh(new THREE.BoxGeometry(width*.96,.2,deckL),shellMat); deck.position.set(0,.96,deckZ); root.add(deck);
  const cabinWidth=width*(spec.style==='nineeleven' ? .82 : spec.style==='luxury' ? .84 : .77);
  const shape=new THREE.Shape();
  const roofFront=spec.style==='wedge' ? .78 : spec.style==='nineeleven' ? .93 : spec.style==='luxury' ? .97 : .88;
  const roofBack=spec.style==='teardrop' ? .75 : spec.style==='nineeleven' ? .9 : spec.style==='luxury' ? .95 : .83;
  shape.moveTo(-cabinWidth*.5,0); shape.lineTo(-cabinWidth*.42,roof*roofFront); shape.lineTo(cabinWidth*.34,roof*roofBack); shape.lineTo(cabinWidth*.5,0); shape.closePath();
  const cabinGeo=new THREE.ExtrudeGeometry(shape,{depth:cabinL,bevelEnabled:false,curveSegments:2});
  const cabin=new THREE.Mesh(cabinGeo,mats.glass); cabin.position.set(0,1.02,cabinZ-cabinL*.5); cabin.castShadow=true; root.add(cabin);
  const roofMesh=new THREE.Mesh(new THREE.BoxGeometry(cabinWidth*.67,.075,cabinL*.52),shellMat); roofMesh.position.set(0,1.02+roof*.77,cabinZ); root.add(roofMesh);
  const sill=new THREE.Mesh(new THREE.BoxGeometry(width*1.01,.14,length*.72),new THREE.MeshStandardMaterial({color:'#252a2a',roughness:.6})); sill.position.set(0,.48,0); root.add(sill);
  const bumperMat=new THREE.MeshStandardMaterial({color:'#202729',metalness:.35,roughness:.42});
  for(const z of [-length*.5,length*.5]){const bumper=new THREE.Mesh(new THREE.BoxGeometry(width*1.04,.17,.15),bumperMat);bumper.position.set(0,.48,z);root.add(bumper);}
  const headMat=new THREE.MeshBasicMaterial({color:'#fff0c5'}),tailMat=new THREE.MeshBasicMaterial({color:'#e94f3b'});
  if(spec.style==='luxury'){
    const grilleMat=new THREE.MeshStandardMaterial({color:'#18201f',metalness:.45,roughness:.38});
    const chromeMat=new THREE.MeshStandardMaterial({color:'#d3c6a4',metalness:.86,roughness:.2});
    const grille=new THREE.Mesh(new THREE.BoxGeometry(width*.42,.48,.075),grilleMat);grille.position.set(0,.78,-length*.5-.045);root.add(grille);
    for(const x of [-width*.23,width*.23]){const bar=new THREE.Mesh(new THREE.BoxGeometry(.045,.54,.09),chromeMat);bar.position.set(x,.78,-length*.5-.07);root.add(bar);}
    for(const y of [.53,1.03]){const bar=new THREE.Mesh(new THREE.BoxGeometry(width*.47,.045,.09),chromeMat);bar.position.set(0,y,-length*.5-.07);root.add(bar);}
    for(const side of [-1,1])for(const lamp of [0,1]){
      const radius=lamp===0 ? .17 : .115, x=side*width*(lamp===0 ? .37 : .28);
      const rim=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,.05,24),chromeMat);rim.rotation.x=Math.PI/2;rim.position.set(x,.88,-length*.5-.055);root.add(rim);
      const light=new THREE.Mesh(new THREE.CylinderGeometry(radius*.72,radius*.72,.057,24),headMat);light.rotation.x=Math.PI/2;light.position.set(x,.88,-length*.5-.085);root.add(light);
    }
  }else{
    for(const x of [-width*.34,width*.34]){const head=new THREE.Mesh(new THREE.BoxGeometry(width*.24,.1,.055),headMat);head.position.set(x,.82,-length*.5-.025);root.add(head);}
  }
  for(const x of [-width*.34,width*.34]){const tail=new THREE.Mesh(new THREE.BoxGeometry(width*.24,.12,.055),tailMat);tail.position.set(x,.82,length*.5+.025);root.add(tail);}
  if(!traffic){
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(width*.11,.025,length*.72),new THREE.MeshStandardMaterial({color:spec.accent||'#eee4d2',metalness:.25,roughness:.35}));stripe.position.set(0,.98,-.03);root.add(stripe);
    const splitter=new THREE.Mesh(new THREE.BoxGeometry(width*1.05,.08,.3),new THREE.MeshStandardMaterial({color:'#1b2020',metalness:.3,roughness:.35}));splitter.position.set(0,.48,-length*.48);root.add(splitter);
  }
  const wheels=[];const tireR=spec.style==='nineeleven'?.41:.4;
  for(const x of [-width*.5,width*.5])for(const z of [-wheelbase*.5,wheelbase*.5]){
    const wheelGroup=new THREE.Group();wheelGroup.position.set(x,.47,z);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(tireR,tireR,.28,20),mats.tire);tire.rotation.z=Math.PI/2;tire.castShadow=true;wheelGroup.add(tire);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(tireR*.56,tireR*.56,.3,12),mats.rim);rim.rotation.z=Math.PI/2;wheelGroup.add(rim);
    root.add(wheelGroup);wheels.push(wheelGroup);
  }
  root.userData.wheels=wheels;return root;
}
function makeWalker(){
  const person=new THREE.Group();
  const jacket=new THREE.MeshStandardMaterial({color:'#c9f36b',roughness:.8});
  const dark=new THREE.MeshStandardMaterial({color:'#182225',roughness:.9});
  const skin=new THREE.MeshStandardMaterial({color:'#bd8e70',roughness:.9});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.62,4,8),jacket);torso.position.y=1.05;torso.castShadow=true;person.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),skin);head.position.y=1.61;head.castShadow=true;person.add(head);
  for(const x of [-.13,.13]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.66,8),dark);leg.position.set(x,.39,0);leg.castShadow=true;person.add(leg);}
  return person;
}
const modelCache=new Map();
function fitLoadedCar(source,spec){
  const asset=source.clone(true);
  asset.position.set(0,0,0);
  let bounds=new THREE.Box3().setFromObject(asset);
  const size=bounds.getSize(new THREE.Vector3());
  if(size.x>size.z){asset.rotation.y=Math.PI/2;bounds=new THREE.Box3().setFromObject(asset);}
  const dims=bounds.getSize(new THREE.Vector3());
  const scale=(spec.length||4.95)/Math.max(dims.x,dims.z);
  asset.scale.setScalar(scale);
  asset.position.set(0,0,0);
  bounds=new THREE.Box3().setFromObject(asset);
  const center=bounds.getCenter(new THREE.Vector3());
  asset.position.set(-center.x,-bounds.min.y,-center.z);
  const wrapper=new THREE.Group();wrapper.add(asset);return wrapper;
}
const modelLoader=new GLTFLoader();
modelLoader.load(CARS[0].modelPath,gltf=>{
  modelCache.set(0,fitLoadedCar(gltf.scene,CARS[0]));
  if(selectedCar===0){const pos=player.position.clone(),rot=player.rotation.clone();scene.remove(player);player=modelCache.get(0).clone(true);player.position.copy(pos);player.rotation.copy(rot);if(!running)player.scale.setScalar(.68);scene.add(player);}
},undefined,error=>console.error('Revuelto model could not be loaded:',error));
let selectedCar=Math.min(CARS.length-1,Math.max(0,Number(localStorage.getItem('valefreedrive-car')||0)));
let player=makeCar(CARS[selectedCar].color,false,CARS[selectedCar]);scene.add(player);
const walker=makeWalker();walker.visible=false;scene.add(walker);
const traffic = [];
for(let i=0;i<13;i++) {
  const colors=['#667e83','#d2b46f','#68735d','#817786','#b9b7a8','#4e6a75'];
  const car=makeCar(colors[i%colors.length],true);
  car.scale.setScalar(.93); scene.add(car);
  traffic.push({mesh:car,base:220+i*143, lane:i%2===0?-4.5:4.5, phase:i*2.1});
}

let running=false, paused=false, cameraMode=0, speed=0, distance=0, lateral=0, steerVelocity=0;
let inCar=true,engineOn=true,walkHeading=0;
let best=Number(localStorage.getItem('valefreedrive-best')||0);
let milestone=0, msgTimeout=0;
const keys={};
const $=id=>document.getElementById(id);
const menu=$('menu'), pause=$('pause'), hud=$('hud'), route=$('route-tag');
$('best').textContent=(best/1000).toFixed(1).padStart(5,'0');
function selectCar(index){
  selectedCar=index;
  const car=CARS[index];
  scene.remove(player);
  player=car.modelPath&&modelCache.has(index)?modelCache.get(index).clone(true):makeCar(car.color,false,car);scene.add(player);
  if(!running){const displayZ=-9;player.position.set(curveX(displayZ)+4.3,0,displayZ);player.rotation.set(0,Math.PI+.22,0);player.scale.setScalar(.68);}
  $('carIndex').textContent=String(index+1).padStart(2,'0');
  $('carTotal').textContent=String(CARS.length).padStart(2,'0');
  $('carMake').textContent=car.make;$('carName').textContent=car.name;
  $('carDescriptor').textContent=car.type;$('carPower').textContent=car.bhpLabel||car.bhp.toLocaleString('en-US');
  $('carEngine').textContent=car.engine;$('carLayout').textContent=car.layout;
  $('driveCarName').textContent=car.name;
  $('powerMeter').style.width=`${car.bhp/1001*100}%`;
  localStorage.setItem('valefreedrive-car',String(index));
  document.querySelectorAll('.car-choice').forEach((button,i)=>button.classList.toggle('selected',i===index));
  document.querySelectorAll('.car-choice')[index]?.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});
}
const choices=$('carChoices');
CARS.forEach((car,index)=>{
  const button=document.createElement('button');button.type='button';button.className='car-choice';
  const shortMake=car.make==='LAMBORGHINI'?'LAMBO':car.make;
  button.style.setProperty('--car-color',car.color);
  button.innerHTML=`<span class="car-swatch"></span><b>${shortMake} ${car.name}</b><small>${car.bhpLabel||car.bhp.toLocaleString('en-US')} BHP&nbsp; · &nbsp;${car.type.split(' · ')[0]}</small>`;
  button.addEventListener('click',()=>selectCar(index));choices.append(button);
});
selectCar(selectedCar);

function showMessage(text) {
  const box=$('centerMsg'); box.textContent=text; box.classList.add('show');
  clearTimeout(msgTimeout); msgTimeout=setTimeout(()=>box.classList.remove('show'),2100);
}
function startDrive() {
  running=true; paused=false; speed=0; distance=0; lateral=0; steerVelocity=0; milestone=0;inCar=false;engineOn=false;
  player.position.set(curveX(0),0,0);player.rotation.set(0,0,0);player.scale.setScalar(1);walker.position.set(curveX(0)+1.6,0,0);walker.visible=true;
  menu.classList.add('hidden'); pause.classList.remove('show'); hud.classList.add('active'); route.classList.add('active');
  $('tip').innerHTML='WASD / ARROWS <span>WALK · F ENTER CAR</span>';
  showMessage('WALK UP TO YOUR CAR');
}
function interactWithCar(){
  if(!running||paused)return;
  if(inCar){
    if(speed>8){showMessage('STOP TO EXIT');return;}
    inCar=false;engineOn=false;walker.position.copy(player.position).add(new THREE.Vector3(1.6,0,0));walker.visible=true;speed=0;
    $('tip').innerHTML='WASD / ARROWS <span>WALK · F ENTER CAR</span>';showMessage('YOU ARE ON FOOT');return;
  }
  if(walker.position.distanceTo(player.position)>4.6){showMessage('WALK CLOSER TO YOUR CAR');return;}
  inCar=true;engineOn=false;walker.visible=false;speed=0;
  $('tip').innerHTML='E START ENGINE <span>F EXIT · WASD DRIVE</span>';showMessage('PRESS E TO START THE ENGINE');
}
function toggleEngine(){
  if(!running||paused||!inCar)return;
  engineOn=!engineOn;if(!engineOn)speed=0;
  $('tip').innerHTML=engineOn?'WASD / ARROWS <span>DRIVE · F EXIT</span>':'E START ENGINE <span>F EXIT · WASD DRIVE</span>';
  showMessage(engineOn?'ENGINE STARTED':'ENGINE OFF');
}
function setPause(value) { if(!running)return; paused=value; pause.classList.toggle('show',paused); }
$('startBtn').addEventListener('click',startDrive);
$('resumeBtn').addEventListener('click',()=>setPause(false));
$('restartBtn').addEventListener('click',startDrive);
$('garageBtn').addEventListener('click',()=>{running=false;paused=false;pause.classList.remove('show');menu.classList.remove('hidden');hud.classList.remove('active');route.classList.remove('active');selectCar(selectedCar);});
$('randomCarBtn').addEventListener('click',()=>{let index=Math.floor(Math.random()*CARS.length);if(CARS.length>1&&index===selectedCar)index=(index+1)%CARS.length;selectCar(index);});
function nextCamera(){cameraMode=(cameraMode+1)%3;$('cameraBtn').style.color=cameraMode?'#c9f36b':'';}
$('cameraBtn').addEventListener('click',nextCamera);
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  keys[k]=true;
  if((k==='enter'||k===' ')&&!running)startDrive();
  if(k==='escape'&&running)setPause(!paused);
  if(k==='c')nextCamera();
  if(!e.repeat&&k==='f')interactWithCar();
  if(!e.repeat&&k==='e')toggleEngine();
  if(!running&&menu&&!menu.classList.contains('hidden')&&(k==='arrowleft'||k==='arrowright'))selectCar((selectedCar+(k==='arrowright'?1:CARS.length-1))%CARS.length);
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-control]').forEach(button=>{
  const name=button.dataset.control;
  const down=e=>{e.preventDefault();keys[name]=true;button.setPointerCapture?.(e.pointerId);};
  const up=e=>{e.preventDefault();keys[name]=false;};
  button.addEventListener('pointerdown',down); button.addEventListener('pointerup',up);
  button.addEventListener('pointercancel',up); button.addEventListener('lostpointercapture',up);
});
document.querySelector('[data-action="interact"]')?.addEventListener('click',interactWithCar);
document.querySelector('[data-action="engine"]')?.addEventListener('click',toggleEngine);

const tmpVec=new THREE.Vector3();
function update(dt) {
  if(!running||paused)return;
  const gas=keys.w||keys.arrowup||keys.gas;
  const brake=keys.s||keys.arrowdown||keys.brake;
  const left=keys.a||keys.arrowleft||keys.left;
  const right=keys.d||keys.arrowright||keys.right;
  const selected=CARS[selectedCar],maxSpeed=selected.topSpeed;
  if(!inCar){
    const moveX=(right?1:0)-(left?1:0),moveZ=(gas?1:0)-(brake?1:0),length=Math.hypot(moveX,moveZ)||1;
    if(moveX||moveZ){walker.position.x+=moveX/length*5.2*dt;walker.position.z-=moveZ/length*5.2*dt;walkHeading=Math.atan2(-moveX,-moveZ);walker.rotation.y=walkHeading;}
    $('speed').textContent='000';$('gear').textContent='OFF';$('speedBar').style.width='0%';
    return;
  }
  const throttle=engineOn&&gas, braking=engineOn&&brake;
  if(throttle)speed+=(42+selected.bhp*.018)*dt;
  else speed-=7.2*dt;
  if(braking)speed-=105*dt;
  speed=THREE.MathUtils.clamp(speed,0,maxSpeed);
  const v=speed/3.6;
  const steer=(right?1:0)-(left?1:0);
  steerVelocity+=(steer*13*(.35+speed/160)-steerVelocity*2.3)*dt;
  lateral+=steerVelocity*dt;
  lateral=THREE.MathUtils.clamp(lateral,-11,11);
  if(!steer)steerVelocity*=Math.pow(.07,dt);
  distance+=v*dt;
  const z=-distance;
  const roadCenter=curveX(z), roadSlope=slopeX(z);
  const offroad=Math.abs(lateral)>9.4;
  if(offroad)speed=Math.max(32,speed-47*dt);
  const heading=Math.asin(THREE.MathUtils.clamp(roadSlope,-.4,.4))+THREE.MathUtils.clamp(steerVelocity*.028,-.32,.32);
  player.position.set(roadCenter+lateral, .02+(offroad?.07:0)+Math.sin(clock.elapsedTime*18)*Math.min(v/230,.7)*.018, z);
  player.rotation.set(0,heading,THREE.MathUtils.clamp(-steerVelocity*.012,-.12,.12));
  for(const wheel of player.userData.wheels||[])wheel.rotation.x-=v*dt*1.85;
  for(const item of traffic) {
    const tz=-item.base-distance*.67;
    const laneWave=Math.sin(clock.elapsedTime*.26+item.phase)*.28;
    item.mesh.position.set(curveX(tz)+item.lane+laneWave,.02,tz);
    item.mesh.rotation.y=Math.asin(THREE.MathUtils.clamp(slopeX(tz),-.4,.4));
    for(const wheel of item.mesh.userData.wheels)wheel.rotation.x-=v*.64*dt*1.8;
    const dz=Math.abs(tz-z), dx=Math.abs(item.mesh.position.x-player.position.x);
    if(dz<4.2&&dx<2.2&&speed>22) { speed*=.52; item.base+=520; showMessage('CLOSE ONE'); }
  }
  if(Math.floor(distance/1000)>milestone){milestone=Math.floor(distance/1000);showMessage(`${milestone} KM — KEEP GOING`);}
  if(distance>best){best=distance;localStorage.setItem('valefreedrive-best',String(best));}
  $('speed').textContent=String(Math.round(speed)).padStart(3,'0');
  $('gear').textContent=String(Math.min(selected.gears||7,Math.max(1,Math.floor(speed/(maxSpeed/(selected.gears||7)))+1)));
  $('distance').textContent=(distance/1000).toFixed(1).padStart(5,'0');
  $('best').textContent=(best/1000).toFixed(1).padStart(5,'0');
  $('speedBar').style.width=`${speed/maxSpeed*100}%`;
}

const cameraTarget=new THREE.Vector3();
function render() {
  requestAnimationFrame(render);
  const dt=Math.min(clock.getDelta(),.045);
  update(dt);
  const z=running?-distance:0, center=curveX(z);let heading=Math.asin(THREE.MathUtils.clamp(slopeX(z),-.4,.4));
  const follow=running?(inCar?player.position:walker.position):player.position;
  if(running&&!inCar)heading=walkHeading;
  let offset, lookOffset;
  if(!running){heading=0;offset=new THREE.Vector3(2.5,5.5,14.2);lookOffset=new THREE.Vector3(2.5,2.4,-3.5);}
  else if(cameraMode===1){offset=new THREE.Vector3(0,2.45,5.3);lookOffset=new THREE.Vector3(0,1.1,-18);}
  else if(cameraMode===2){offset=new THREE.Vector3(0,11,15);lookOffset=new THREE.Vector3(0,0,-24);}
  else {offset=new THREE.Vector3(0,5.25,10.7);lookOffset=new THREE.Vector3(0,1.05,-24);}
  offset.applyAxisAngle(new THREE.Vector3(0,1,0),heading);
  lookOffset.applyAxisAngle(new THREE.Vector3(0,1,0),heading);
  cameraTarget.copy(follow).add(offset);
  camera.position.lerp(cameraTarget,running?.075:.035);
  tmpVec.copy(follow).add(lookOffset); camera.lookAt(tmpVec);
  camera.fov=55+Math.min(speed/252,1)*7; camera.updateProjectionMatrix();
  renderer.render(scene,camera);
}
render();
addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.8)); renderer.setSize(innerWidth,innerHeight);
});
