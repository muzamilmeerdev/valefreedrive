import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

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

function makeCar(color, traffic = false) {
  const root = new THREE.Group();
  const shellMat = traffic ? new THREE.MeshStandardMaterial({ color, metalness:.5, roughness:.3 }) : mats.body;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.03,.58,4.35), shellMat);
  chassis.position.y=.68; chassis.castShadow=true; root.add(chassis);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.94,.26,1.32), shellMat); hood.position.set(0,.98,-1.39); hood.castShadow=true; root.add(hood);
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.94,.25,.86), shellMat); trunk.position.set(0,.96,1.55); root.add(trunk);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.63,.73,1.82), traffic ? mats.glass : mats.glass);
  cabin.position.set(0,1.25,.05); cabin.castShadow=true; root.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56,.12,1.28), shellMat); roof.position.set(0,1.64,.07); root.add(roof);
  const bumperMat = new THREE.MeshStandardMaterial({color:'#202729',metalness:.3,roughness:.4});
  for (const z of [-2.18,2.18]) { const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.08,.19,.17),bumperMat); bumper.position.set(0,.48,z); root.add(bumper); }
  const headMat = new THREE.MeshBasicMaterial({color:'#fff0c5'}), tailMat = new THREE.MeshBasicMaterial({color:'#e94f3b'});
  for(const x of [-.69,.69]) {
    const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.13,.06),headMat); head.position.set(x,.8,-2.18); root.add(head);
    const tail=new THREE.Mesh(new THREE.BoxGeometry(.4,.13,.06),tailMat); tail.position.set(x,.83,2.18); root.add(tail);
  }
  const wheels=[];
  for(const x of [-1,1]) for(const z of [-1.4,1.4]) {
    const wheelGroup=new THREE.Group(); wheelGroup.position.set(x,.48,z);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.28,20),mats.tire); tire.rotation.z=Math.PI/2; tire.castShadow=true; wheelGroup.add(tire);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.3,12),mats.rim); rim.rotation.z=Math.PI/2; wheelGroup.add(rim);
    root.add(wheelGroup); wheels.push(wheelGroup);
  }
  root.userData.wheels=wheels;
  return root;
}
const player = makeCar('#d86642'); scene.add(player);
const traffic = [];
for(let i=0;i<13;i++) {
  const colors=['#667e83','#d2b46f','#68735d','#817786','#b9b7a8','#4e6a75'];
  const car=makeCar(colors[i%colors.length],true);
  car.scale.setScalar(.93); scene.add(car);
  traffic.push({mesh:car,base:220+i*143, lane:i%2===0?-4.5:4.5, phase:i*2.1});
}

let running=false, paused=false, cameraMode=0, speed=0, distance=0, lateral=0, steerVelocity=0;
let best=Number(localStorage.getItem('valefreedrive-best')||0);
let milestone=0, msgTimeout=0;
const keys={};
const $=id=>document.getElementById(id);
const menu=$('menu'), pause=$('pause'), hud=$('hud'), route=$('route-tag');
$('best').textContent=(best/1000).toFixed(1).padStart(5,'0');

function showMessage(text) {
  const box=$('centerMsg'); box.textContent=text; box.classList.add('show');
  clearTimeout(msgTimeout); msgTimeout=setTimeout(()=>box.classList.remove('show'),2100);
}
function startDrive() {
  running=true; paused=false; speed=0; distance=0; lateral=0; steerVelocity=0; milestone=0;
  menu.classList.add('hidden'); pause.classList.remove('show'); hud.classList.add('active'); route.classList.add('active');
  $('tip').innerHTML='WASD / ARROWS <span>DRIVE</span>';
  showMessage('THE ROAD IS YOURS');
}
function setPause(value) { if(!running)return; paused=value; pause.classList.toggle('show',paused); }
$('startBtn').addEventListener('click',startDrive);
$('resumeBtn').addEventListener('click',()=>setPause(false));
$('restartBtn').addEventListener('click',startDrive);
$('cameraBtn').addEventListener('click',()=>{cameraMode=(cameraMode+1)%3; $('cameraBtn').style.color=cameraMode?'#c9f36b':'';});
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  keys[k]=true;
  if((k==='enter'||k===' ')&&!running)startDrive();
  if(k==='escape'&&running)setPause(!paused);
  if(k==='c')cameraMode=(cameraMode+1)%3;
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-control]').forEach(button=>{
  const name=button.dataset.control;
  const down=e=>{e.preventDefault();keys[name]=true;button.setPointerCapture?.(e.pointerId);};
  const up=e=>{e.preventDefault();keys[name]=false;};
  button.addEventListener('pointerdown',down); button.addEventListener('pointerup',up);
  button.addEventListener('pointercancel',up); button.addEventListener('lostpointercapture',up);
});

const tmpVec=new THREE.Vector3();
function update(dt) {
  if(!running||paused)return;
  const gas=keys.w||keys.arrowup||keys.gas;
  const brake=keys.s||keys.arrowdown||keys.brake;
  const left=keys.a||keys.arrowleft||keys.left;
  const right=keys.d||keys.arrowright||keys.right;
  if(gas)speed+=57*dt;
  else speed-=7.2*dt;
  if(brake)speed-=105*dt;
  speed=THREE.MathUtils.clamp(speed,0,252);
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
  for(const wheel of player.userData.wheels)wheel.rotation.x-=v*dt*1.85;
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
  $('gear').textContent=String(Math.min(6,Math.max(1,Math.floor(speed/42)+1)));
  $('distance').textContent=(distance/1000).toFixed(1).padStart(5,'0');
  $('best').textContent=(best/1000).toFixed(1).padStart(5,'0');
  $('speedBar').style.width=`${speed/252*100}%`;
}

const cameraTarget=new THREE.Vector3();
function render() {
  requestAnimationFrame(render);
  const dt=Math.min(clock.getDelta(),.045);
  update(dt);
  const z=running?-distance:0, center=curveX(z), heading=Math.asin(THREE.MathUtils.clamp(slopeX(z),-.4,.4));
  const follow=running?player.position:new THREE.Vector3(center,0,z);
  let offset, lookOffset;
  if(cameraMode===1){offset=new THREE.Vector3(0,2.45,5.3);lookOffset=new THREE.Vector3(0,1.1,-18);}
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
