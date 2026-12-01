/* ============ Datos de la carta ============ */
const NOTAS=[
 {t:'La silla del baile',x:'En los bailes sonideros la gente se sienta en sillas de plástico y se levanta en cuanto suena su cumbia. La calle se vuelve pista.'},
 {t:'Saludos al micrófono',x:'El sonidero manda saludos y dedicatorias por el micrófono: nombres de barrios, familias y amigos, a veces para quienes están lejos, hasta en Estados Unidos.'},
 {t:'Del Caribe a la calle',x:'La cumbia nace en la costa caribe de Colombia, con tambores africanos, flautas indígenas y melodías españolas. En barrios de la Ciudad de México, como Tepito, los sonideros la hicieron suya.'},
 {t:'El sonido es el escenario',x:'Un sonido es un equipo móvil: torres de bocinas, luces, truss y pantallas. Llega al barrio, se monta en la calle y empieza la fiesta.'},
 {t:'Lenta y con eco',x:'En los bailes de barrio la cumbia suele tocarse más lenta y con eco y reverberación. Es un sello de los sonideros: la rola se alarga para bailar.'}
];
const PAL={noche:0x1a0612,rojo:0xff2d3f,amarillo:0xffc53d,turquesa:0x14d9c0,hueso:0xf7ecd8,magenta:0xe6399b};
const LOW=/gpu=0/.test(location.search);
const $=s=>document.querySelector(s);

/* ============ Audio: canción real + analizador ============ */
// Las 5 canciones están en la carpeta de audio. El nombre en "f" debe ser IGUAL al de tu archivo.
const AUDIO_DIR='/audio/';
const CANCIONES=[
 {t:'Tiene espinas el rosal',f:'tiene-espinas-el-rosal.wav'},
 {t:'Llorar',f:'llorar.wav'},
 {t:'Mentiras',f:'mentiras.wav'},
 {t:'Ojitos mentirosos',f:'Ojitos-Mentirosos.wav'},   // ← revisa el nombre exacto de este archivo
 {t:'Olvidar',f:'olvidar.wav'}];
const Audio={cur:0,ctx:null,master:null,an:null,data:null,el:null,on:true,avg:.2,last:0,kick:0,bass:0,mid:0,high:0,
 init(){if(this.ctx)return;const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.master=c.createGain();this.master.gain.value=0;this.master.connect(c.destination);
  this.el=new window.Audio(AUDIO_DIR+CANCIONES[this.cur].f);this.el.loop=false;this.el.preload='auto';this.el.onended=()=>this.cambiar((this.cur+1)%CANCIONES.length);
  this.el.onerror=()=>console.warn('No se pudo cargar '+this.el.src+'. Revisa la ruta y abre la página desde un servidor local.');
  this.an=c.createAnalyser();this.an.fftSize=1024;this.an.smoothingTimeConstant=.75;this.data=new Uint8Array(this.an.frequencyBinCount);
  c.createMediaElementSource(this.el).connect(this.an);this.an.connect(this.master)},
 cambiar(i){this.cur=i;if(!this.el)return;this.el.src=AUDIO_DIR+CANCIONES[i].f;this.el.play().catch(e=>console.warn(e));songsUI()},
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
g.textAlign='center';g.fillStyle='#ffc53d';g.font='700 110px "Oleo Script", Georgia, serif';g.fillText('Sonido',512,160);g.fillStyle='#14d9c0';g.font='700 70px "Oleo Script", Georgia, serif';g.fillText('Cumbia',512,260)}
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

/* ============ Ambiente callejero descuidado (solo fondo, detrás del escenario) ============ */
let calleAnim=()=>{};
(function calle(){
 const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
 scene.fog.near=18;scene.fog.far=75;                       // niebla más lejana para que el fondo se vea
 const col5=[0xff2d3f,0xffc53d,0x14d9c0,0xe6399b,0xf7ecd8],papel=['#e6399b','#14d9c0','#ffc53d','#f7ecd8','#ff2d3f'];
 const rep=(t,x,y)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t};
 const suelo=(w,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m};
 // brillo (focos, faroles, fuego)
 const gc=document.createElement('canvas');gc.width=gc.height=64;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(32,32,0,32,32,32);
 gg.addColorStop(0,'rgba(255,255,255,1)');gg.addColorStop(.3,'rgba(255,255,255,.5)');gg.addColorStop(1,'rgba(255,255,255,0)');gx.fillStyle=gg;gx.fillRect(0,0,64,64);
 const glowT=new THREE.CanvasTexture(gc);
 const glow=(col,sx,sy,x,y,z,op=1)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));sp.scale.set(sx,sy,1);sp.position.set(x,y,z);scene.add(sp);return sp};

 // cielo sucio de ciudad: resplandor anaranjado en el horizonte + estrellas
 const sk=document.createElement('canvas');sk.width=4;sk.height=512;const sg=sk.getContext('2d'),gr=sg.createLinearGradient(0,512,0,0);
 [[0,'#05010a'],[.47,'#2a0f24'],[.5,'#7a2f3a'],[.56,'#3a1230'],[.7,'#10031c'],[1,'#05010a']].forEach(([p,c])=>gr.addColorStop(p,c));
 sg.fillStyle=gr;sg.fillRect(0,0,4,512);
 scene.add(new THREE.Mesh(new THREE.SphereGeometry(60,32,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sk),side:THREE.BackSide,fog:false})));
 const sp=[];for(let i=0;i<200;i++){const a=Math.PI+Math.random()*Math.PI,e=.1+Math.random()*.55,r=57;sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}
 const sgm=new THREE.BufferGeometry();sgm.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 scene.add(new THREE.Points(sgm,new THREE.PointsMaterial({color:0xfff3d0,size:.12,fog:false,transparent:true,opacity:.6})));

 // asfalto agrietado con parches y rayas gastadas
 const ca=document.createElement('canvas');ca.width=1024;ca.height=256;const ax=ca.getContext('2d');
 ax.fillStyle='#1b1220';ax.fillRect(0,0,1024,256);
 for(let i=0;i<900;i++){ax.fillStyle=`rgba(${pick(['0,0,0','70,60,80','30,45,30'])},${R(.05,.25)})`;ax.fillRect(R(0,1024),R(0,256),R(2,14),R(2,10))}
 for(let i=0;i<5;i++){ax.fillStyle='rgba(10,8,12,.85)';ax.fillRect(R(0,900),R(0,220),R(60,140),R(20,50))}
 ax.fillStyle='rgba(255,197,61,.5)';for(let i=0;i<10;i++)ax.fillRect(i*104+R(0,12),124,R(30,66),6);
 ax.strokeStyle='rgba(0,0,0,.8)';ax.lineWidth=2;for(let i=0;i<16;i++){ax.beginPath();let px=R(0,1024),py=R(0,256);ax.moveTo(px,py);for(let j=0;j<8;j++){px+=R(-30,30);py+=R(-18,18);ax.lineTo(px,py)}ax.stroke()}
 suelo(140,9,M(0xffffff,{map:rep(new THREE.CanvasTexture(ca),4,1),roughness:.95}),0,.03,-12.5);
 // banquetas rotas
 const cb=document.createElement('canvas');cb.width=256;cb.height=64;const bx=cb.getContext('2d');
 bx.fillStyle='#3a2f3c';bx.fillRect(0,0,256,64);bx.strokeStyle='rgba(0,0,0,.65)';bx.lineWidth=2;
 for(let i=0;i<=256;i+=64){bx.beginPath();bx.moveTo(i,0);bx.lineTo(i,64);bx.stroke()}bx.beginPath();bx.moveTo(0,32);bx.lineTo(256,32);bx.stroke();
 for(let i=0;i<140;i++){bx.fillStyle=`rgba(0,0,0,${R(.05,.3)})`;bx.fillRect(R(0,256),R(0,64),R(2,12),R(2,8))}
 const bm=M(0xffffff,{map:rep(new THREE.CanvasTexture(cb),35,1),roughness:.95});
 suelo(140,2,bm,0,.04,-7.4);suelo(140,2,bm,0,.04,-17.6);
 // charcos
 for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x2a1840,transparent:true,opacity:.7}));p.rotation.x=-Math.PI/2;p.scale.set(R(1.2,3),R(.6,1.2),1);p.position.set(R(-22,22),.055,R(-15.5,-9.5));scene.add(p)}
 // papeles y basura regada
 for(let i=0;i<40;i++){const q=new THREE.Mesh(new THREE.PlaneGeometry(R(.2,.4),R(.2,.5)),new THREE.MeshBasicMaterial({color:new THREE.Color(pick(papel)).multiplyScalar(.55),side:THREE.DoubleSide}));q.rotation.set(-Math.PI/2,0,R(0,6.28));q.position.set(R(-24,24),.07,R(-16.5,-7));scene.add(q)}

 // fachadas sucias: humedad, pintura descascarada, ventanas tapiadas o rotas, carteles, grafiti y cortinas oxidadas
 const TAGS=['CUMBIA','SONIDERO','BARRIO','VIVA','FIESTA','RATAS','ZONA','!!'];
 function fachada(w,h,lejos){
  const W=256,H=Math.max(128,Math.min(512,Math.round(256*h/w))),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle=pick(['#3a2a38','#2f3b3a','#4a3328','#33304a','#443a2a']);x.fillRect(0,0,W,H);
  for(let i=0;i<9;i++){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(R(0,W),0,R(6,26),R(H*.3,H))}
  const g2=x.createLinearGradient(0,H*.6,0,H);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g2;x.fillRect(0,H*.6,W,H*.4);
  for(let i=0;i<30;i++){x.fillStyle=`rgba(210,190,160,${R(.05,.18)})`;x.fillRect(R(0,W),R(0,H),R(6,34),R(4,20))}
  const nc=Math.max(2,Math.round(w/2.6)),nr=Math.max(2,Math.round(h/3.2)),cw=W/nc,chh=(H*.84)/nr;
  for(let i=0;i<nc;i++)for(let j=0;j<nr;j++){const wx=i*cw+cw*.2,wy=j*chh+chh*.18,ww=cw*.6,wh=chh*.62,r=Math.random();
   x.fillStyle=r<.4?pick(['#ffc53d','#ffe9a8','#ffa63d','#14d9c0']):r<.75?'#0f0813':r<.9?'#5a3d28':'#1d1422';x.fillRect(wx,wy,ww,wh);
   if(r>=.75&&r<.9){x.strokeStyle='#3a2616';x.lineWidth=2;for(let k=1;k<4;k++){x.beginPath();x.moveTo(wx,wy+wh*k/4);x.lineTo(wx+ww,wy+wh*k/4);x.stroke()}}
   if(r>=.9){x.strokeStyle='#050208';x.lineWidth=2;x.beginPath();x.moveTo(wx,wy);x.lineTo(wx+ww,wy+wh);x.moveTo(wx+ww,wy);x.lineTo(wx,wy+wh);x.stroke()}
   if(Math.random()<.18){x.fillStyle='#6b6f73';x.fillRect(wx+ww*.1,wy+wh+2,ww*.8,chh*.14)}}
  if(!lejos){
   for(let i=0;i<3;i++){x.fillStyle=pick(papel);x.save();x.translate(R(10,W-40),R(H*.3,H*.7));x.rotate(R(-.1,.1));x.fillRect(0,0,R(18,34),R(26,46));x.restore()}
   for(let i=0;i<2;i++){x.save();x.translate(R(10,W*.4),R(H*.55,H*.82));x.rotate(R(-.15,.1));x.font=`bold ${Math.round(R(26,44))}px Impact, "Arial Black", sans-serif`;x.fillStyle=pick(papel);x.fillText(pick(TAGS),0,0);x.fillRect(R(4,30),6,2,R(8,26));x.fillRect(R(30,70),6,2,R(8,20));x.restore()}
   const sx=W*R(.05,.3),sw=W*R(.3,.5),sy=H*.88;x.fillStyle='#5c3418';x.fillRect(sx,sy,sw,H-sy);x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1;
   for(let y=sy;y<H;y+=4){x.beginPath();x.moveTo(sx,y);x.lineTo(sx+sw,y);x.stroke()}}
  return new THREE.CanvasTexture(cv)}
 const edificio=(x,w,h,z,lejos)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,5),new THREE.MeshBasicMaterial({map:fachada(w,h,lejos),color:lejos?0x6a6a7a:0xffffff}));m.position.set(x,h/2,z);scene.add(m)};
 let x1=-54;while(x1<54){const w=R(5,9);edificio(x1+w/2,w,R(6,13),-20.5,false);x1+=w+R(.1,.6)}
 x1=-60;while(x1<60){const w=R(7,13);edificio(x1+w/2,w,R(14,23),-31,true);x1+=w+.2}

 // faroles chuecos (uno parpadea, otro está fundido) + sus reflejos en el charco
 const parp=[],poste=[-14,-7,7,14];
 poste.forEach((x,i)=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.11,5.4,8),M(0x22182c));p.position.set(x,2.7,-8.6);p.rotation.z=R(-.07,.07);scene.add(p);
  const l=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshBasicMaterial({color:i==2?0x2a2430:0xffb347}));l.position.set(x+p.rotation.z*-2.7,5.5,-8.6);scene.add(l);
  if(i!=2){parp.push({sp:glow(0xffa63d,3.6,3.6,l.position.x,5.5,-8.6,.8),base:.8,ph:R(0,6),mal:i==1});glow(0xffa63d,.9,3.4,x,.6,-10.6,.3)}});
 // cables enredados
 const cable=(x0,y0,x1,y1,z,sag)=>{const pts=[];for(let i=0;i<=14;i++){const t=i/14;pts.push(new THREE.Vector3(x0+(x1-x0)*t,y0+(y1-y0)*t-sag*Math.sin(Math.PI*t),z))}
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x0a060c})))};
 for(let i=0;i<14;i++){const x0=R(-26,20);cable(x0,R(5,9),x0+R(6,16),R(5,9),R(-9.2,-8.2),R(.4,1.6))}
 // guirnaldas de focos a medio morir (algunos apagados, caídas)
 const pos=[],col=[],c3=new THREE.Color();
 const guirnalda=(x0,x1,y0,z,sag)=>{const n=16,ln=[];for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0-sag*Math.sin(Math.PI*t);ln.push(new THREE.Vector3(x,y,z));
   if(i>0&&i<n&&Math.random()>.35){pos.push(x,y-.12,z);c3.setHex(col5[i%5]);col.push(c3.r,c3.g,c3.b)}}
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ln),new THREE.LineBasicMaterial({color:0x120616})))};
 for(let i=0;i<poste.length-1;i++)guirnalda(poste[i],poste[i+1],5.2,-8.6,i==1?1.6:.9);
 guirnalda(-24,-14,6.2,-8.6,1.1);guirnalda(14,24,5.8,-8.6,.5);
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 scene.add(new THREE.Points(bg,new THREE.PointsMaterial({size:.7,map:glowT,vertexColors:true,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})));

 // puestos de tianguis, remendados y chuecos
 const rayas=(a,b)=>{const c=document.createElement('canvas');c.width=64;c.height=8;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?b:a;x.fillRect(i*8,0,8,8)}return new THREE.CanvasTexture(c)};
 const par=[['#7a2630','#bfae94'],['#9a7a2a','#2a7a70'],['#8a2a62','#bfae94'],['#2a7a70','#7a2630']];
 [-19,-14,-8.8,8.8,19].forEach((x,i)=>{const g=new THREE.Group();g.position.set(x,0,-9.9);g.rotation.y=R(-.15,.15);scene.add(g);
  B(2.6,.9,1,M(0x4a3020),0,.45,0,g);
  [-1.2,1.2].forEach(px=>{const q=B(.08,2.6,.08,M(0x22182c),px,1.3,.5,g);q.rotation.z=R(-.08,.08)});
  const t=new THREE.Mesh(new THREE.PlaneGeometry(3,1.5),new THREE.MeshBasicMaterial({map:rayas(...par[i%4]),side:THREE.DoubleSide}));t.position.set(0,2.6,.2);t.rotation.set(-.45,0,R(-.08,.08));g.add(t);
  for(let j=0;j<6;j++)B(.3,R(.2,.4),.3,M(col5[(i+j)%5],{roughness:.8}),-1+j*.4,1.05,0,g);
  glow(0xffa63d,2.4,2.4,x,2.2,-9.5,.55)});
 // bote con fuego
 const bote=new THREE.Mesh(new THREE.CylinderGeometry(.45,.38,1.1,12),M(0x4a2a18,{roughness:1}));bote.position.set(11.5,.55,-8.4);scene.add(bote);
 const fuego=[glow(0xff8a2a,3,3.4,11.5,1.5,-8.4,.9),glow(0xffd36a,1.3,1.8,11.5,1.4,-8.4,.9)];

 // basura, cajas y bolsas apiladas
 for(let i=0;i<22;i++){const zz=Math.random()<.5?R(-7.9,-6.7):R(-18.2,-17);const xx=R(-24,24);
  if(Math.random()<.6){const b=new THREE.Mesh(new THREE.SphereGeometry(R(.28,.45),10,8),M(pick([0x111115,0x1c2024,0x2a2a1a,0x2a1a1a]),{roughness:.6}));b.scale.y=.8;b.position.set(xx,.3,zz);scene.add(b)}
  else{const w=R(.4,.8),b=B(w,R(.3,.6),w,M(pick([0x6a4a2a,0x7a5a36,0x5a3a22]),{roughness:1}),xx,.3,zz);b.rotation.y=R(0,3)}}
 // letrero de farmacia/tiendita apagado
 const lt=document.createElement('canvas');lt.width=256;lt.height=64;const lx=lt.getContext('2d');lx.fillStyle='#2a1420';lx.fillRect(0,0,256,64);lx.fillStyle='#8a2a35';lx.font='bold 38px Impact, "Arial Black", sans-serif';lx.fillText('ABARR TES',20,46);
 const let1=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(lt)}));let1.position.set(-4.5,3.2,-17.9);let1.rotation.z=.04;scene.add(let1);

 calleAnim=t=>{parp.forEach(f=>{f.sp.material.opacity=f.base*(f.mal?(Math.sin(t*37+f.ph)>.2?1:.1)*(.7+.3*Math.sin(t*5+f.ph)):.88+.12*Math.sin(t*3+f.ph))});
  fuego.forEach((f,i)=>{f.material.opacity=.7+.3*Math.sin(t*(13+i*5)+i)*Math.sin(t*7)});}
})();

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

/* ============ Tu modelo glTF reemplaza las sillas ============ */
// url: ruta a tu archivo · idx: qué sillas reemplaza (0 a 4, de izquierda a derecha) · alto: tamaño en la escena · rotY: giro
const MODELO={url:'/models/silla-coca.glb',idx:[0,3,4],alto:1.9,rotY:0,fondo:'#f4f4ee',logo:true}; // fondo: color blanco de la silla · logo: true deja el logo de la textura sobre la silla blanca, false la deja blanca lisa
const modelP=new Promise(res=>{
 if(!THREE.GLTFLoader){console.warn('Falta GLTFLoader');return res()}
 new THREE.GLTFLoader().load(MODELO.url,gltf=>{
  const base=gltf.scene;
  // la textura PNG tiene fondo transparente y el material es opaco: lo transparente se ve negro.
  // Aquí la pegamos sobre un color sólido para que el logo se vea sobre la silla.
  base.traverse(o=>{if(!o.isMesh)return;
   if(!MODELO.logo||!o.material||!o.material.map){o.material=M(MODELO.fondo,{roughness:.45,metalness:0});return}   // piezas sin textura (o sin logo): blancas lisas
   const mat=o.material,old=mat.map,img=old.image;
   const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const x=cv.getContext('2d');
   x.fillStyle=MODELO.fondo;x.fillRect(0,0,cv.width,cv.height);x.drawImage(img,0,0);
   const t=new THREE.CanvasTexture(cv);t.wrapS=old.wrapS;t.wrapT=old.wrapT;t.flipY=old.flipY;t.encoding=old.encoding;t.anisotropy=4;
   mat.map=t;mat.needsUpdate=true});
  const box=new THREE.Box3().setFromObject(base),size=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3()),k=MODELO.alto/size.y;
  MODELO.idx.forEach(i=>{const s=sillas[i],m=base.clone(true);
   m.scale.setScalar(k);m.position.set(-c.x*k,-box.min.y*k,-c.z*k);        // centrado y apoyado en el piso
   const pivot=new THREE.Group();pivot.add(m);pivot.rotation.y=MODELO.rotY;
   s.children.filter(o=>o!==s.userData.ring).forEach(o=>s.remove(o));        // quita la silla, deja el aro
   s.scale.setScalar(1);s.userData.ry=MODELO.alto+.6;s.userData.foco={y:.95,d:3.8};s.add(pivot)});
  res();
 },undefined,e=>{console.warn('No se pudo cargar '+MODELO.url+'. Revisa la ruta y usa un servidor local.',e);res()})});

/* ============ Dos ratas juntas en una silla ============ */
// Créditos (CC-BY-4.0, ponlos en CREDITOS.md):
//  "robert the fat rat" por bean (https://sketchfab.com/alwayshasbean)
//  "Rat Dancing" por Darkamemaster (https://sketchfab.com/rodrigoulisesvelizsorto)
// idx: qué silla (0-4) · lista: cada rata con url, alto (tamaño), x (posición en el dúo), rotY (giro), baila (usa su animación)
const RATAS={idx:1,ry:1.9,lista:[
 {url:'/models/robert_the_fat_rat.glb',suelo:'rat2',alto:.55,x:-.55,rotY:.4},
 {url:'/models/rat_dancing.glb',alto:.95,x:.55,rotY:-.4,baila:true}]};
const mixers=[];
function cajaReal(obj,ref){obj.updateMatrixWorld(true);const vs=[],v=new THREE.Vector3();
 // junta los vértices en espacio mundo; los de la malla "ref" (el cuerpo) marcan el piso
 obj.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,esRef=ref&&o.name.indexOf(ref)>=0,piel=o.isSkinnedMesh&&typeof o.boneTransform==='function';
  if(piel)o.skeleton.update();
  for(let i=0;i<p.count;i++){if(piel)o.boneTransform(i,v);else v.fromBufferAttribute(p,i);v.applyMatrix4(o.matrixWorld);vs.push(v.x,v.y,v.z,esRef?1:0)}});
 let y0=Infinity;for(let i=0;i<vs.length;i+=4)if((!ref||vs[i+3])&&vs[i+1]<y0)y0=vs[i+1];
 const box=new THREE.Box3();                                  // ignora lo que cuelga por debajo del piso del cuerpo (ej. la cola)
 for(let i=0;i<vs.length;i+=4)if(vs[i+1]>=y0-1e-4)box.expandByPoint(v.set(vs[i],vs[i+1],vs[i+2]));
 if(ref){const b2=new THREE.Box3();for(let i=0;i<vs.length;i+=4)if(vs[i+3])b2.expandByPoint(v.set(vs[i],vs[i+1],vs[i+2]));
  box.min.x=b2.min.x;box.max.x=b2.max.x;box.min.z=b2.min.z;box.max.z=b2.max.z}
 return box}
const ratasP=Promise.all(RATAS.lista.map(r=>new Promise(res=>{
 if(!THREE.GLTFLoader)return res(null);
 new THREE.GLTFLoader().load(r.url,gltf=>res(gltf),undefined,e=>{console.warn('No se pudo cargar '+r.url+'. Revisa la ruta y usa un servidor local.',e);res(null)})}))).then(gs=>{
 if(!gs.some(Boolean))return;
 const s=sillas[RATAS.idx];
 s.children.filter(o=>o!==s.userData.ring).forEach(o=>s.remove(o));       // quita la silla, deja el aro
 s.scale.setScalar(1);s.rotation.y=0;s.userData.ry=RATAS.ry;s.userData.foco={y:.5,d:3};
 RATAS.lista.forEach((r,n)=>{const gltf=gs[n];if(!gltf)return;const m=gltf.scene;
  const box=cajaReal(m,r.suelo);if(box.isEmpty())return;
  const size=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3()),k=r.alto/size.y;
  m.scale.setScalar(k);m.position.set(-c.x*k,-box.min.y*k,-c.z*k);        // centrada y apoyada en el piso
  m.traverse(o=>{if(o.isMesh)o.frustumCulled=false});                     // evita que desaparezca al mover la cámara
  const pivot=new THREE.Group();pivot.add(m);pivot.position.x=r.x;pivot.rotation.y=r.rotY;s.add(pivot);
  if(r.baila&&gltf.animations.length){const mx=new THREE.AnimationMixer(m);mx.clipAction(gltf.animations[0]).play();mixers.push(mx)}});
 // caja invisible para que el clic funcione sobre todo el dúo
 const hit=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.7,1.2),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=.85;s.add(hit)});

/* ============ Perro en la silla del centro ============ */
// "Dog pooping" por JuanG3D (https://sketchfab.com/juang3d) · CC-BY-4.0 · ponlo en CREDITOS.md
const DOG={url:'/models/dog_pooping.glb',idx:2,ancho:1.2,rotY:.4}; // idx: qué silla (0-4) · ancho: tamaño · rotY: giro
const dogP=new Promise(res=>{
 if(!THREE.GLTFLoader){console.warn('Falta GLTFLoader');return res()}
 new THREE.GLTFLoader().load(DOG.url,gltf=>{
  const s=sillas[DOG.idx],m=gltf.scene;
  const box=new THREE.Box3().setFromObject(m),size=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3()),k=DOG.ancho/size.x;
  m.scale.setScalar(k);m.position.set(-c.x*k,-box.min.y*k,-c.z*k);
  const pivot=new THREE.Group();pivot.add(m);pivot.rotation.y=DOG.rotY;
  s.children.filter(o=>o!==s.userData.ring).forEach(o=>s.remove(o));
  s.scale.setScalar(1);s.rotation.y=0;s.userData.ry=size.y*k+.6;s.userData.foco={y:.35,d:2.8};s.add(pivot);res();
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
 $('#note .save').textContent=state.found.has(i)?'Ya está en el setlist':'Guardar en el setlist';show('#set',0);show('#songs',0);show('#note',1);Audio.sfx('pick');
 // hallazgo: acercar la cámara
 const s=sillas[i],f=s.userData.foco||{y:1,d:4};if(s.userData.rot0===undefined)s.userData.rot0=s.rotation.y;
 gsap.to(cp,{x:s.position.x+.5,y:f.y+.5,z:s.position.z+f.d,duration:1.1,ease:'power3.inOut'});gsap.to(look,{x:s.position.x+.5,y:f.y,z:s.position.z,duration:1.1,ease:'power3.inOut'})}
function closeNote(){if(state.current===null)return;state.current=null;show('#note',0);gsap.to(cp,{...camLand,duration:.9,ease:'power3.inOut'});gsap.to(look,{x:0,y:camLand.ty,z:0,duration:.9,ease:'power3.inOut'})}
$('#note .x').onclick=closeNote;$('#set .x').onclick=()=>show('#set',0);
$('#note .save').onclick=()=>{if(state.current===null||state.found.has(state.current))return;state.found.add(state.current);Audio.sfx('save');
 sillas[state.current].userData.ring.material.color.set(PAL.turquesa);setUI();$('#note .save').textContent='Guardado';
 if(state.found.size==5)setTimeout(()=>{$('#note h3').textContent='¡Setlist completo!';$('#note p').textContent='Encontraste las cinco pistas. ¡Un saludo para todo el barrio!';grito()},400)};
const toggleSet=()=>{closeNote();show('#songs',0);const v=$('#set').style.display!='block';show('#set',v)};
function songsUI(){$('#songs ul').innerHTML=CANCIONES.map((c,i)=>`<li><button class="song${i==Audio.cur?' on':''}" data-i="${i}">${i==Audio.cur?'▶ ':''}${c.t}</button></li>`).join('')}
$('#songs ul').onclick=e=>{const b=e.target.closest('.song');if(b)Audio.cambiar(+b.dataset.i)};
const toggleSongs=()=>{closeNote();show('#set',0);const v=$('#songs').style.display!='block';show('#songs',v);songsUI()};
$('#songBtn').onclick=toggleSongs;$('#songs .x').onclick=()=>show('#songs',0);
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
function volver(){if(state.mode!='landing')return;state.mode='saliendo';closeNote();show('#set',0);show('#songs',0);canvas.style.clipPath=inset().replace(/inset\(.*\)/,m=>'inset(0px 0px 0px 0px round 0px)');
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
 else if(k=='c'&&state.mode=='landing')toggleSongs();
 else if(k==' '&&state.mode=='landing'){e.preventDefault();grito()}
 else if(k=='escape'){if(state.current!==null)closeNote();else if($('#set').style.display=='block')show('#set',0);else if($('#songs').style.display=='block')show('#songs',0);else volver()}});

/* ============ Loop ============ */
const clock=new THREE.Clock();let ph=0;
function frame(){const dt=clock.getDelta(),t=clock.elapsedTime;
 const A=Audio.analyse(dt),beat=A.bass;mixers.forEach(mx=>{mx.timeScale=.7+A.bass*1.3+A.kick*.8;mx.update(dt)});calleAnim(t);ph+=dt*(.9+A.mid*3);
 beams.forEach((b,i)=>{b.rotation.z=Math.sin(ph+i*1.7)*(.4+A.mid*.6);b.rotation.x=Math.cos(ph*.8+i)*.35;b.children[0].material.opacity=.07+.3*A.bass+.2*A.kick+.18*state.pulse});
 pls.forEach((l,i)=>l.intensity=.9+3*A.bass+2.2*A.kick+2*state.pulse+Math.sin(t*2+i)*.2);
 ball.rotation.y=t*.8+A.mid;ball.position.y=5.6+A.kick*.3;led.emissiveIntensity=.8+3*A.bass+2*A.kick;decks.forEach((d,i)=>d.rotation.y=t*(i?1.4:-1.4));
 banner.children.forEach((m,i)=>m.rotation.z=Math.sin(t*2+i)*(.15+A.high*1.2));
 crowd.forEach((c,i)=>{const y=.65+Math.abs(Math.sin(t*3.1+c.p))*(.08+.3*beat+.2*A.kick+.25*state.pulse);
  dm.position.set(c.x,y,c.z);dm.rotation.set(0,0,Math.sin(t*3.1+c.p)*.06);dm.updateMatrix();body.setMatrixAt(i,dm.matrix);
  dm.position.y=y+.85;dm.updateMatrix();head.setMatrixAt(i,dm.matrix)});
 body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=true;
 sillas.forEach(s=>{const r0=s.userData.rot0;if(r0===undefined)return;   // el objeto elegido gira despacio para verlo por todos lados
  if(state.current===s.userData.i)s.rotation.y+=dt*.8;else{const d=Math.atan2(Math.sin(r0-s.rotation.y),Math.cos(r0-s.rotation.y));s.rotation.y+=d*Math.min(1,dt*3)}});
 sillas.forEach(s=>{const r=s.userData.ring,h=state.hover===s;r.position.y=(s.userData.ry||2.35)+Math.sin(t*3+s.userData.i)*.08;r.scale.setScalar(h?1.35:1);r.rotation.z=t*2;r.visible=state.mode=='landing'||state.mode=='entrando'});
 // cámara: paralaje con el mouse
 const px=state.mode=='landing'&&state.current===null?state.mx*1.2:0,py=state.mode=='landing'&&state.current===null?-state.my*.4:0;
 cam.position.set(cp.x+px,cp.y+py,cp.z);if(state.mode=='postal')look.set(0,cp.ty,0);cam.lookAt(look);
 renderer.render(scene,cam);requestAnimationFrame(frame)}

/* ============ Arranque ============ */
layout();setUI();songsUI();cam.position.set(camPostal.x,camPostal.y,camPostal.z);
let p=0;const iv=setInterval(()=>{p=Math.min(100,p+7+Math.random()*10);$('#pct').textContent=Math.floor(p);
 if(p>=100){clearInterval(iv);Promise.all([modelP,ratasP,dogP,document.fonts?Promise.all([document.fonts.load('700 20px "Oleo Script"'),document.fonts.ready]):Promise.resolve()]).then(()=>{drawScreen();scrTex.needsUpdate=true;gsap.to('#load',{opacity:0,duration:.6,onComplete:()=>$('#load').remove()})})}},90);
frame();