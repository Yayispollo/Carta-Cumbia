/* ============ Datos de la carta ============ */
const NOTAS=[
 {t:'La silla de la fiesta',x:'Blanca, de plástico, apilable. Se presta entre vecinos y nunca falta en un baile de barrio: es el asiento oficial del sonidero.'},
 {t:'Del Caribe a México',x:'La cumbia nace en la costa caribe de Colombia, de la mezcla de tambores africanos, flautas indígenas y melodías españolas. Llegó a México en discos.'},
 {t:'El sonido es el escenario',x:'Un sonidero es un equipo móvil: torres de bocinas, luces, truss y pantallas. Llega al barrio y la calle se vuelve pista.'},
 {t:'Saludos al micrófono',x:'El animador manda saludos por el micrófono: nombres de barrios, familias y amigos. Parte de la fiesta es oírse mencionado.'},
 {t:'Cumbia lenta y con eco',x:'La cumbia sonidera se toca más lenta y con reverberación. Hoy se mezcla con laptop y controladores, pero el ritmo sigue igual.'}
];
const PAL={noche:0x1a0612,rojo:0xff2d3f,amarillo:0xffc53d,turquesa:0x14d9c0,hueso:0xf7ecd8,magenta:0xe6399b};
const LOW=/gpu=0/.test(location.search);
const $=s=>document.querySelector(s);

/* ============ Audio: canción real + analizador ============ */
const SONG='public/audio/tiene-espinas-el-rosal.wav'; // pon aquí tu archivo
const Audio={ctx:null,master:null,an:null,data:null,el:null,on:true,avg:.2,last:0,kick:0,bass:0,mid:0,high:0,
 init(){if(this.ctx)return;const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination);
  this.el=new window.Audio(SONG);this.el.loop=true;this.el.preload='auto';
  this.el.onerror=()=>console.warn('No se pudo cargar '+SONG+'. Revisa la ruta y abre la página desde un servidor local.');
  this.an=c.createAnalyser();this.an.fftSize=1024;this.an.smoothingTimeConstant=.75;this.data=new Uint8Array(this.an.frequencyBinCount);
  c.createMediaElementSource(this.el).connect(this.an);this.an.connect(this.master)},
 start(){this.init();this.ctx.resume();this.el.play().catch(e=>console.warn(e));this.set(this.on)},
 set(v){this.on=v;if(this.master)this.master.gain.linearRampToValueAtTime(v?.9:0,this.ctx.currentTime+.15);$('#mute').textContent='Sonido: '+(v?'sí':'no')},
 band(a,b){let s=0;for(let i=a;i<b;i++)s+=this.data[i];return s/(b-a)/255},
 analyse(dt){if(!this.an||this.el.paused){this.kick=Math.max(0,this.kick-dt*3);this.bass*=.9;this.mid*=.9;this.high*=.9;return this}
  this.an.getByteFrequencyData(this.data);
  // bandas (bin ≈ 43 Hz): graves, medios, agudos
  const b=this.band(1,7),m=this.band(7,40),h=this.band(40,150),k=1-Math.exp(-dt*14);
  this.bass+=(b-this.bass)*k;this.mid+=(m-this.mid)*k;this.high+=(h-this.high)*k;
  // detección de golpe: grave por encima de su promedio reciente
  const now=this.ctx.currentTime;this.avg+=(b-this.avg)*(1-Math.exp(-dt*1.5));
  if(b>this.avg*1.25&&b>.45&&now-this.last>.22){this.kick=1;this.last=now}
  this.kick=Math.max(0,this.kick-dt*3.5);return this},
 tone(f,t,dur,type,vol,fe){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(fe)o.frequency.exponentialRampToValueAtTime(fe,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(this.master);o.start(t);o.stop(t+dur+.02)},
 sfx(k){if(!this.ctx||!this.on)return;const t=this.ctx.currentTime;
  if(k=='grito'){this.tone(500,t,.5,'sawtooth',.14,1100);this.tone(250,t,.5,'square',.08,550)}
  if(k=='pick'){this.tone(660,t,.12,'square',.1);this.tone(880,t+.1,.2,'square',.1)}
  if(k=='save'){[523,659,784,1047].forEach((f,i)=>this.tone(f,t+i*.07,.25,'triangle',.2))}
  if(k=='in'){this.tone(80,t,1.2,'sawtooth',.2,600)}}};

/* ============ Escena ============ */
const canvas=$('#c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!LOW});
renderer.setPixelRatio(LOW?1:Math.min(devicePixelRatio,2));
const scene=new THREE.Scene();scene.background=new THREE.Color(PAL.noche);scene.fog=new THREE.Fog(PAL.noche,14,38);
const cam=new THREE.PerspectiveCamera(50,1,.1,80);
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:.1},o));
const B=(w,h,d,mat,x=0,y=0,z=0,p=scene)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);p.add(m);return m};

scene.add(new THREE.AmbientLight(0x6a3a5a,.9));
const pls=[[PAL.rojo,-6,6,0],[PAL.turquesa,6,6,0],[PAL.magenta,0,4,6]].map(([c,x,y,z])=>{const l=new THREE.PointLight(c,1.6,22);l.position.set(x,y,z);scene.add(l);return l});

// piso y tarima
B(60,.2,60,M(0x240a1a,{roughness:.9}),0,-.1,0);
const trussM=M(0xb9bcc4,{metalness:.8,roughness:.35});
B(15,.8,6,M(0x2c0f22),0,.4,-2);
// truss
[-7,7].forEach(x=>B(.35,7,.35,trussM,x,3.9,-4.5));
B(14.4,.35,.35,trussM,0,7.4,-4.5);B(14.4,.35,.35,trussM,0,6.2,-4.5);
// paneles LED rojos del truss
const led=M(PAL.rojo,{emissive:PAL.rojo,emissiveIntensity:1.6});
[-5,5].forEach(x=>B(1,.5,.15,led,x,7.7,-4.3));
// pantalla de fondo
const sc=document.createElement('canvas');sc.width=1024;sc.height=360;const g=sc.getContext('2d');
function drawScreen(){g.fillStyle='#0b2a26';g.fillRect(0,0,1024,360);g.strokeStyle='#14d9c0';g.lineWidth=10;g.strokeRect(10,10,1004,340);
g.textAlign='center';g.fillStyle='#ffc53d';g.font='700 110px "Oleo Script", Georgia, serif';g.fillText('Sonido',512,160);g.fillStyle='#14d9c0';g.font='700 70px "Oleo Script", Georgia, serif';g.fillText('Cumbia sonidera',512,260)}
drawScreen();
const scrTex=new THREE.CanvasTexture(sc);
const scr=new THREE.Mesh(new THREE.PlaneGeometry(7,2.45),new THREE.MeshBasicMaterial({map:scrTex}));scr.position.set(0,4.2,-4.8);scene.add(scr);

// torres de bocinas
const spkM=M(0x120a10),cone=M(0x050305,{roughness:.4});
[-5.4,5.4].forEach(x=>{for(let i=0;i<3;i++){B(1.8,1.5,1.4,spkM,x,1.55+i*1.55,-3);
  [0,1].forEach(j=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.1,24),cone);s.rotation.x=Math.PI/2;s.position.set(x,1.55+i*1.55+(j?.35:-.35)*.0,-2.28);if(j){s.scale.set(.5,1,.5);s.position.x+=.6}else s.position.x-=.2;scene.add(s)})}});
// consola DJ
B(3.4,1,1.3,M(0x1c1c22),0,1.3,-1.2);
const tt=M(0xdddddd,{metalness:.6,roughness:.3});
const decks=[-1,1].map(x=>{const d=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.06,32),tt);d.position.set(x,1.85,-1.2);scene.add(d);return d});
B(.7,.1,.5,M(PAL.turquesa,{emissive:PAL.turquesa,emissiveIntensity:.8}),0,1.82,-1.2);
B(1,.7,.06,M(0x9ee),-2.05,2.3,-1.5);B(1,.7,.06,M(0xfc4),2.05,2.3,-1.5).rotation.y=-.3;

// cabezas móviles + haces
const beams=[-4.5,-1.5,1.5,4.5].map((x,i)=>{const gr=new THREE.Group();gr.position.set(x,6.1,-4.2);
  const col=[PAL.rojo,PAL.turquesa,PAL.magenta,PAL.amarillo][i];
  const bm=new THREE.Mesh(new THREE.ConeGeometry(1.3,9,20,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  bm.position.y=-4.5;gr.add(bm);const head=new THREE.Mesh(new THREE.CylinderGeometry(.25,.3,.5,12),M(0x222222));head.position.y=.1;gr.add(head);scene.add(gr);return gr});

// bola de espejos
const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(.7,1),M(0xffffff,{metalness:1,roughness:.15,flatShading:true}));ball.position.set(0,5.6,-1);scene.add(ball);

// papel picado
const banner=new THREE.Group();scene.add(banner);
const cols=[PAL.rojo,PAL.amarillo,PAL.turquesa,PAL.magenta,PAL.hueso];
for(let i=0;i<22;i++){const x=-9+i*.86,m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.55),new THREE.MeshBasicMaterial({color:cols[i%5],side:THREE.DoubleSide}));
  m.position.set(x,5.4+Math.pow(x/9,2)*1.2*-1+1.2-.7*Math.abs(Math.sin(i)),0.5);banner.add(m);}

// público (instancias)
const N=70,body=new THREE.InstancedMesh(new THREE.CylinderGeometry(.26,.3,1.3,8),M(0x0a0509),N),head=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,10,8),M(0x2a1520),N);
scene.add(body,head);const crowd=[];for(let i=0;i<N;i++)crowd.push({x:-8+Math.random()*16,z:1.6+Math.random()*2.2,p:Math.random()*6});
const dm=new THREE.Object3D();

// sillas Corona
const logoC=document.createElement('canvas');logoC.width=256;logoC.height=96;const lg=logoC.getContext('2d');
lg.fillStyle='#1c4fa8';lg.font='italic 700 56px Georgia, serif';lg.textAlign='center';lg.fillText('Corona',128,70);lg.fillRect(100,10,56,6);
const logoTex=new THREE.CanvasTexture(logoC);
const white=M(0xf4f4ee,{roughness:.55});
function silla(){const g=new THREE.Group();
 B(1,.12,.95,white,0,.9,0,g);                                   // asiento
 B(1,.9,.1,white,0,1.45,-.45,g).rotation.x=-.12;                // respaldo
 [-.5,.5].forEach(x=>{B(.1,.1,.8,white,x,1.2,-.02,g);B(.1,.4,.1,white,x,1.05,.3,g)}); // brazos
 [[-.42,.4],[.42,.4],[-.42,-.4],[.42,-.4]].forEach(([x,z])=>B(.12,.9,.12,white,x,.45,z,g));
 for(let i=-2;i<=2;i++)B(.07,.6,.02,M(0xdedcd2),i*.15,1.4,-.38,g);
 const lg=new THREE.Mesh(new THREE.PlaneGeometry(.6,.22),new THREE.MeshBasicMaterial({map:logoTex,transparent:true}));lg.position.set(0,1.72,-.39);lg.rotation.y=Math.PI;lg.rotation.x=-.12;g.add(lg);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.38,.04,8,28),new THREE.MeshBasicMaterial({color:PAL.amarillo}));ring.position.y=2.35;ring.rotation.x=Math.PI/2;g.add(ring);g.userData.ring=ring;
 return g}
const sillas=[[-5.2,4.6],[-2.6,5.4],[0,4.4],[2.6,5.4],[5.2,4.6]].map(([x,z],i)=>{const s=silla();s.position.set(x,0,z);s.rotation.y=Math.PI+(-x*.04);s.scale.setScalar(1.15);s.userData.i=i;s.userData.found=false;scene.add(s);return s});
// la cámara ve de frente: giramos para que se vea el respaldo con logo
sillas.forEach(s=>s.rotation.y=-s.position.x*.05);

/* ============ Modelo glTF que reemplaza una silla ============ */
// "Dog pooping" por JuanG3D (https://sketchfab.com/juang3d) · CC-BY-4.0 · ponlo en CREDITOS.md
const DOG={url:'public/models/dog_pooping.glb',idx:2,ancho:2.2,rotY:.4}; // idx: qué silla (0-4) · ancho: tamaño en la escena · rotY: giro
const modelP=new Promise(res=>{
 if(!THREE.GLTFLoader){console.warn('Falta GLTFLoader');return res()}
 new THREE.GLTFLoader().load(DOG.url,gltf=>{
  const s=sillas[DOG.idx],m=gltf.scene;
  const box=new THREE.Box3().setFromObject(m),size=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3()),k=DOG.ancho/size.x;
  m.scale.setScalar(k);m.position.set(-c.x*k,-box.min.y*k,-c.z*k);   // centrado y apoyado en el piso
  const pivot=new THREE.Group();pivot.add(m);pivot.rotation.y=DOG.rotY;
  s.children.filter(o=>o!==s.userData.ring).forEach(o=>s.remove(o)); // quita la silla, deja el aro
  s.scale.setScalar(1);s.rotation.y=0;s.userData.ry=size.y*k+.6;s.add(pivot);res();
 },undefined,e=>{console.warn('No se pudo cargar '+DOG.url+'. Revisa la ruta y usa un servidor local.',e);res()})});

/* ============ Estado / UI ============ */
const state={mode:'postal',mx:0,my:0,pulse:0,found:new Set(),current:null,hover:null};
const camPostal={x:0,y:2.6,z:15,ty:2.6},camLand={x:0,y:2.4,z:10.5,ty:2.8};
const look=new THREE.Vector3(0,2.6,0),cp={...camPostal};
function frameSize(){const w=Math.min(360,innerWidth*.8),h=Math.min(580,innerHeight*.74);return{w,h}}
function inset(){const{w,h}=frameSize(),l=(innerWidth-w)/2,t=(innerHeight-h)/2;return `inset(${t}px ${l}px ${t}px ${l}px round 16px)`}
function layout(){const{w,h}=frameSize();Object.assign($('#frame').style,{width:w+'px',height:h+'px'});
 renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 if(state.mode=='postal')canvas.style.clipPath=inset()}
addEventListener('resize',layout);

const setUI=()=>{$('#setBtn').textContent=state.found.size+'/5 Setlist';
 $('#set ul').innerHTML=NOTAS.map((n,i)=>`<li class="${state.found.has(i)?'':'off'}">${state.found.has(i)?n.t:'Pista '+(i+1)+' sin encontrar'}</li>`).join('')};
const show=(id,v)=>$(id).style.display=v?'block':'none';

function openNote(i){state.current=i;const n=NOTAS[i];$('#note h3').textContent=n.t;$('#note p').textContent=n.x;
 $('#note .save').textContent=state.found.has(i)?'Ya está en el setlist':'Guardar en el setlist';show('#set',0);show('#note',1);Audio.sfx('pick');
 // hallazgo: acercar la cámara
 const s=sillas[i];gsap.to(cp,{x:s.position.x*.6,y:2.2,z:s.position.z+4.8,duration:.9,ease:'power3.out'});gsap.to(look,{x:s.position.x,y:1.4,z:s.position.z,duration:.9,ease:'power3.out'})}
function closeNote(){if(state.current===null)return;state.current=null;show('#note',0);gsap.to(cp,{...camLand,duration:.9,ease:'power3.inOut'});gsap.to(look,{x:0,y:camLand.ty,z:0,duration:.9,ease:'power3.inOut'})}
$('#note .x').onclick=closeNote;$('#set .x').onclick=()=>show('#set',0);
$('#note .save').onclick=()=>{if(state.current===null||state.found.has(state.current))return;state.found.add(state.current);Audio.sfx('save');
 sillas[state.current].userData.ring.material.color.set(PAL.turquesa);setUI();$('#note .save').textContent='Guardado';
 if(state.found.size==5)setTimeout(()=>{$('#note h3').textContent='¡Setlist completo!';$('#note p').textContent='Encontraste las cinco pistas. ¡Un saludo para todo el barrio!';grito()},400)};
const toggleSet=()=>{closeNote();const v=$('#set').style.display!='block';show('#set',v)};
$('#setBtn').onclick=toggleSet;$('#mute').onclick=()=>Audio.set(!Audio.on);

function grito(){Audio.sfx('grito');gsap.fromTo(state,{pulse:1},{pulse:0,duration:.9,ease:'power2.out'});
 gsap.fromTo(ball.scale,{x:1.6,y:1.6,z:1.6},{x:1,y:1,z:1,duration:.7,ease:'elastic.out(1,.4)'})}

/* ============ Transiciones postal ⇄ landing ============ */
function entrar(){if(state.mode!='postal')return;state.mode='entrando';Audio.start();Audio.sfx('in');
 const tl=gsap.timeline({onComplete:()=>{state.mode='landing';canvas.style.clipPath='none'}});
 tl.to('#frame',{opacity:0,duration:.5,onComplete:()=>$('#frame').style.display='none'})
   .to(canvas,{clipPath:`inset(0px 0px 0px 0px round 0px)`,duration:1.6,ease:'power3.inOut'},.2)
   .to(cp,{...camLand,duration:2,ease:'power3.inOut'},.2)
   .set('#land',{visibility:'visible'},1.4).to('#land',{opacity:1,duration:.8},1.4);}
function volver(){if(state.mode!='landing')return;state.mode='saliendo';closeNote();show('#set',0);canvas.style.clipPath=inset().replace(/inset\(.*\)/,m=>'inset(0px 0px 0px 0px round 0px)');
 const tl=gsap.timeline({onComplete:()=>state.mode='postal'});
 tl.to('#land',{opacity:0,duration:.4,onComplete:()=>$('#land').style.visibility='hidden'})
   .set('#frame',{display:'flex',opacity:0}).to('#frame',{opacity:1,duration:.5},.9)
   .to(canvas,{clipPath:inset(),duration:1.2,ease:'power3.inOut'},.2).to(cp,{...camPostal,duration:1.4,ease:'power3.inOut'},.2).to(look,{x:0,y:2.6,z:0,duration:1.2},.2)}
$('#enter').onclick=entrar;$('#back').onclick=volver;

/* ============ Interacción ============ */
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function pick(e){if(state.mode!='landing')return null;mv.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mv,cam);
 const hit=ray.intersectObjects(sillas,true)[0];if(!hit)return null;let o=hit.object;while(o&&o.userData.i===undefined)o=o.parent;return o}
addEventListener('pointermove',e=>{state.mx=e.clientX/innerWidth*2-1;state.my=e.clientY/innerHeight*2-1;const h=pick(e);state.hover=h;canvas.style.cursor=h?'pointer':'default'});
canvas.addEventListener('click',e=>{const h=pick(e);if(h)openNote(h.userData.i)});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(k=='enter'&&state.mode=='postal')entrar();
 else if(k=='m')Audio.set(!Audio.on);
 else if(k=='s'&&state.mode=='landing')toggleSet();
 else if(k==' '&&state.mode=='landing'){e.preventDefault();grito()}
 else if(k=='escape'){if(state.current!==null)closeNote();else if($('#set').style.display=='block')show('#set',0);else volver()}});

/* ============ Loop ============ */
const clock=new THREE.Clock();let ph=0;
function frame(){const dt=clock.getDelta(),t=clock.elapsedTime;
 const A=Audio.analyse(dt),beat=A.bass;ph+=dt*(.9+A.mid*3);
 beams.forEach((b,i)=>{b.rotation.z=Math.sin(ph+i*1.7)*(.4+A.mid*.6);b.rotation.x=Math.cos(ph*.8+i)*.35;b.children[0].material.opacity=.07+.3*A.bass+.2*A.kick+.18*state.pulse});
 pls.forEach((l,i)=>l.intensity=.9+3*A.bass+2.2*A.kick+2*state.pulse+Math.sin(t*2+i)*.2);
 ball.rotation.y=t*.8+A.mid;ball.position.y=5.6+A.kick*.3;led.emissiveIntensity=.8+3*A.bass+2*A.kick;decks.forEach((d,i)=>d.rotation.y=t*(i?1.4:-1.4));
 banner.children.forEach((m,i)=>m.rotation.z=Math.sin(t*2+i)*(.15+A.high*1.2));
 crowd.forEach((c,i)=>{const y=.65+Math.abs(Math.sin(t*3.1+c.p))*(.08+.3*beat+.2*A.kick+.25*state.pulse);
  dm.position.set(c.x,y,c.z);dm.rotation.set(0,0,Math.sin(t*3.1+c.p)*.06);dm.updateMatrix();body.setMatrixAt(i,dm.matrix);
  dm.position.y=y+.85;dm.updateMatrix();head.setMatrixAt(i,dm.matrix)});
 body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=true;
 sillas.forEach(s=>{const r=s.userData.ring,h=state.hover===s;r.position.y=(s.userData.ry||2.35)+Math.sin(t*3+s.userData.i)*.08;r.scale.setScalar(h?1.35:1);r.rotation.z=t*2;r.visible=state.mode=='landing'||state.mode=='entrando'});
 // cámara: paralaje con el mouse
 const px=state.mode=='landing'&&state.current===null?state.mx*1.2:0,py=state.mode=='landing'&&state.current===null?-state.my*.4:0;
 cam.position.set(cp.x+px,cp.y+py,cp.z);if(state.mode=='postal')look.set(0,cp.ty,0);cam.lookAt(look);
 renderer.render(scene,cam);requestAnimationFrame(frame)}

/* ============ Arranque ============ */
layout();setUI();cam.position.set(camPostal.x,camPostal.y,camPostal.z);
let p=0;const iv=setInterval(()=>{p=Math.min(100,p+7+Math.random()*10);$('#pct').textContent=Math.floor(p);
 if(p>=100){clearInterval(iv);Promise.all([modelP,document.fonts?Promise.all([document.fonts.load('700 20px "Oleo Script"'),document.fonts.ready]):Promise.resolve()]).then(()=>{drawScreen();scrTex.needsUpdate=true;gsap.to('#load',{opacity:0,duration:.6,onComplete:()=>$('#load').remove()})})}},90);
frame();