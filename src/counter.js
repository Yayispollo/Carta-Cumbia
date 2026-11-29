import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==========================================
// 1. DATOS DE CUMBIA Y CULTURA SONIDERA
// ==========================================
const CUMBIA_FACTS = [
  {
    badge: 'DATO #01 • ORIGEN',
    title: 'El Movimiento Sonidero en México',
    description:
      'Nacido en barrios populares de la Ciudad de México como Tepito y Peñón de los Baños en los años 60 y 70, el sonido transformó la calle en pista de baile comunitaria mediante enormes torres de bafles y discos de vinilo importados de Colombia.',
    tag: '#BarrioYPista',
    position: [-3.4, 0, 2.2],
    rotationY: 0.55
  },
  {
    badge: 'DATO #02 • IDENTIDAD',
    title: 'Los Saludos en Vivo y el Micrófono',
    description:
      'A diferencia de un DJ convencional, el sonidero es el cronista del baile: envía saludos a familias, barrios y clubes de baile encima de la pista musical usando efectos de eco, delay y cámaras de reverberación.',
    tag: '#SaludosSonideros',
    position: [3.4, 0, 2.0],
    rotationY: -0.6
  },
  {
    badge: 'DATO #03 • SUBGÉNERO',
    title: 'La Cumbia Rebajada de Monterrey',
    description:
      'Surgida en Monterrey cuando Gabriel Dueñez redujo accidentalmente las revoluciones (RPM) de su tornamesa, la cumbia rebajada creó un tempo lento, hipnótico y grave que se convirtió en emblema de la cultura regia.',
    tag: '#CumbiaRebajada',
    position: [-4.2, 0, -1.6],
    rotationY: 1.1
  },
  {
    badge: 'DATO #04 • INGENIERÍA',
    title: 'Roperos, Bafles y Estructuras Truss',
    description:
      'Los equipos de audio sonidero destacan por sus imponentes muros de subwoofers ("roperos"), cabezas robóticas, pantallas LED y estructuras metálicas iluminadas que convierten cualquier explanada o calle en un espectáculo monumental.',
    tag: '#PuroPoder',
    position: [4.2, 0, -1.8],
    rotationY: -1.05
  },
  {
    badge: 'DATO #05 • BAILES',
    title: 'Pasos de Baile y Clubes de Cumbia',
    description:
      'En la pista brillan pasos acrobáticos y elegantes como el paso del gavilán, la vuelta en rueda y las coreografías sincronizadas de los clubes de baile que llegan uniformados para lucirse al centro del escenario.',
    tag: '#SacaLosProhibidos',
    position: [-1.8, 0, 4.3],
    rotationY: 0.25
  },
  {
    badge: 'DATO #06 • PATRIMONIO',
    title: 'La Silla Blanca de Fiesta Mexicana',
    description:
      'Omnipresente en bailes callejeros, kermeses y fiestas patronales, la clásica silla apilable blanca de plástico es el punto de reunión alrededor de la pista donde se descansa entre cumbia y cumbia.',
    tag: '#FiestaMexicana',
    position: [2.0, 0, 4.1],
    rotationY: -0.35
  }
];

// ==========================================
// 2. CONFIGURACIÓN BÁSICA DE THREE.JS
// ==========================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x06040b);
scene.fog = new THREE.FogExp2(0x080510, 0.032);

const camera = new THREE.PerspectiveCamera(
  52,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);
const DEFAULT_CAM_POS = new THREE.Vector3(0, 4.8, 12.2);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.8, -1.5);
camera.position.copy(DEFAULT_CAM_POS);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(DEFAULT_TARGET);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 2.5;
controls.maxDistance = 22;

// ==========================================
// 3. ILUMINACIÓN NOCTURNA SONIDERA
// ==========================================
const ambientLight = new THREE.AmbientLight(0x281e3c, 1.4);
scene.add(ambientLight);

// Luz roja principal del truss
const redStageLight = new THREE.PointLight(0xff1744, 45, 28);
redStageLight.position.set(0, 6.8, -3.5);
redStageLight.castShadow = true;
scene.add(redStageLight);

// Luz verde de pantalla central
const greenScreenLight = new THREE.PointLight(0x00ff88, 28, 20);
greenScreenLight.position.set(0, 3.6, -5.2);
scene.add(greenScreenLight);

// Reflectores laterales
const leftSpot = new THREE.SpotLight(0xff2a55, 65, 30, Math.PI / 5, 0.45, 1);
leftSpot.position.set(-5.5, 7.2, -3.5);
leftSpot.target.position.set(-1.5, 0, 2);
scene.add(leftSpot, leftSpot.target);

const rightSpot = new THREE.SpotLight(0x00e5ff, 55, 30, Math.PI / 5, 0.45, 1);
rightSpot.position.set(5.5, 7.2, -3.5);
rightSpot.target.position.set(1.5, 0, 2);
scene.add(rightSpot, rightSpot.target);

// ==========================================
// 4. SUELO DE PISTA / EXPLANADA
// ==========================================
const groundGeo = new THREE.PlaneGeometry(45, 45);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x14131c,
  roughness: 0.72,
  metalness: 0.18
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Líneas sutiles de cancha/explanada
const gridHelper = new THREE.GridHelper(24, 24, 0x3b1830, 0x1d1a2b);
gridHelper.position.y = 0.01;
scene.add(gridHelper);

// ==========================================
// 5. ESCENARIO SONIDERO (TRUSS, PANTALLA, BAFLES, CABINA)
// ==========================================
const stageGroup = new THREE.Group();
scene.add(stageGroup);

const metalMat = new THREE.MeshStandardMaterial({
  color: 0xb8c0cc,
  metalness: 0.85,
  roughness: 0.28
});

// Función para crear columnas/vigas tipo Truss
function createTrussBeam(width, height, depth, x, y, z, rotZ = 0) {
  const group = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      color: 0xd0d7e2,
      metalness: 0.8,
      roughness: 0.3,
      wireframe: true
    })
  );
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.92, height * 0.92, depth * 0.92),
    metalMat
  );
  core.material = metalMat.clone();
  core.material.transparent = true;
  core.material.opacity = 0.25;
  group.add(outer, core);
  group.position.set(x, y, z);
  group.rotation.z = rotZ;
  stageGroup.add(group);
  return group;
}

// 4 Torres verticales de truss
createTrussBeam(0.55, 7.2, 0.55, -5.8, 3.6, -5.8);
createTrussBeam(0.55, 7.2, 0.55, 5.8, 3.6, -5.8);
createTrussBeam(0.55, 7.2, 0.55, -5.8, 3.6, -1.2);
createTrussBeam(0.55, 7.2, 0.55, 5.8, 3.6, -1.2);

// Vigas horizontales superiores
createTrussBeam(12.2, 0.55, 0.55, 0, 7.2, -5.8);
createTrussBeam(12.2, 0.55, 0.55, 0, 7.2, -1.2);
createTrussBeam(0.55, 0.55, 5.1, -5.8, 7.2, -3.5);
createTrussBeam(0.55, 0.55, 5.1, 5.8, 7.2, -3.5);

// Anillo circular central colgante (como en la foto de referencia)
const ringGeo = new THREE.TorusGeometry(2.3, 0.14, 12, 36);
const ringMesh = new THREE.Mesh(ringGeo, metalMat);
ringMesh.rotation.x = Math.PI / 2;
ringMesh.position.set(0, 6.45, -3.5);
stageGroup.add(ringMesh);

// Paneles LED Rojos superiores
const redLedMat = new THREE.MeshStandardMaterial({
  color: 0xff1744,
  emissive: 0xff1744,
  emissiveIntensity: 2.2
});
const ledPanelLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.15), redLedMat);
ledPanelLeft.position.set(-2.3, 7.2, -0.9);
const ledPanelRight = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.85, 0.15), redLedMat);
ledPanelRight.position.set(2.3, 7.2, -0.9);
stageGroup.add(ledPanelLeft, ledPanelRight);

// Pantalla LED Central Verde con textura dinámica de Canvas
const screenCanvas = document.createElement('canvas');
screenCanvas.width = 512;
screenCanvas.height = 256;
const sCtx = screenCanvas.getContext('2d');
const screenTexture = new THREE.CanvasTexture(screenCanvas);

function updateScreenTexture(time) {
  sCtx.fillStyle = '#031f10';
  sCtx.fillRect(0, 0, 512, 256);

  // Ondas psicodélicas verdes
  for (let i = 0; i < 6; i++) {
    sCtx.strokeStyle = i % 2 === 0 ? '#00ff88' : '#76ff03';
    sCtx.lineWidth = 4;
    sCtx.beginPath();
    sCtx.arc(256, 128, 30 + ((time * 45 + i * 32) % 190), 0, Math.PI * 2);
    sCtx.stroke();
  }

  sCtx.fillStyle = '#ffffff';
  sCtx.font = 'bold 42px sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('SONIDO CUMBIA', 256, 118);
  sCtx.fillStyle = '#00ff88';
  sCtx.font = 'bold 26px sans-serif';
  sCtx.fillText('★ EN VIVO ★', 256, 160);

  screenTexture.needsUpdate = true;
}

const ledScreen = new THREE.Mesh(
  new THREE.BoxGeometry(3.2, 1.8, 0.2),
  new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissiveMap: screenTexture,
    emissive: 0xffffff,
    emissiveIntensity: 1.2
  })
);
ledScreen.position.set(0, 3.8, -5.7);
stageGroup.add(ledScreen);

// Torres de Bafles ("Roperos") con woofers animados
const woofers = [];
function createSpeakerStack(x, z) {
  const stack = new THREE.Group();
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x141418,
    roughness: 0.6
  });
  const coneMat = new THREE.MeshStandardMaterial({
    color: 0x26262e,
    roughness: 0.4
  });

  for (let i = 0; i < 3; i++) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 1.2), cabinetMat);
    box.position.y = 0.68 + i * 1.38;
    box.castShadow = true;
    stack.add(box);

    // Doble woofer por cajón
    [-0.36, 0.36].forEach((offsetX) => {
      const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.12, 20), coneMat);
      cone.rotation.x = Math.PI / 2;
      cone.position.set(offsetX, box.position.y, 0.61);
      stack.add(cone);
      woofers.push(cone);
    });
  }
  stack.position.set(x, 0, z);
  stageGroup.add(stack);
}

createSpeakerStack(-4.5, -5.5);
createSpeakerStack(4.5, -5.5);

// Haces de luz volumétricos simulados
const beamGeo = new THREE.ConeGeometry(1.8, 7.5, 24, 1, true);
const beamMatRed = new THREE.MeshBasicMaterial({
  color: 0xff1744,
  transparent: true,
  opacity: 0.09,
  side: THREE.DoubleSide,
  depthWrite: false
});
const beamMatCyan = beamMatRed.clone();
beamMatCyan.color.setHex(0x00e5ff);

const beam1 = new THREE.Mesh(beamGeo, beamMatRed);
beam1.position.set(-2.2, 3.5, -2.5);
const beam2 = new THREE.Mesh(beamGeo, beamMatCyan);
beam2.position.set(2.2, 3.5, -2.5);
stageGroup.add(beam1, beam2);

// ==========================================
// 6. CABINA DE DJ EN PRIMER PLANO (TORNAMESAS Y LAPTOP)
// ==========================================
const boothGroup = new THREE.Group();
boothGroup.position.set(0, 0, 6.6);
scene.add(boothGroup);

// Mesa / Case del DJ
const djTable = new THREE.Mesh(
  new THREE.BoxGeometry(3.8, 1.05, 1.1),
  new THREE.MeshStandardMaterial({ color: 0x181820, metalness: 0.5, roughness: 0.4 })
);
djTable.position.y = 0.525;
boothGroup.add(djTable);

// Controlador Pioneer / Serato
const controller = new THREE.Mesh(
  new THREE.BoxGeometry(1.8, 0.1, 0.65),
  new THREE.MeshStandardMaterial({ color: 0x101014, metalness: 0.7, roughness: 0.3 })
);
controller.position.set(0, 1.1, 0);
boothGroup.add(controller);

// Platos (Jog wheels) iluminados
const jogMat = new THREE.MeshStandardMaterial({
  color: 0x222222,
  emissive: 0xff1744,
  emissiveIntensity: 0.6
});
[-0.55, 0.55].forEach((jx) => {
  const jog = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24), jogMat);
  jog.position.set(jx, 1.16, 0.04);
  boothGroup.add(jog);
});

// Laptop central
const laptopBase = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.03, 0.42),
  new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.8 })
);
laptopBase.position.set(0, 1.28, -0.25);
const laptopScreen = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.42, 0.02),
  new THREE.MeshStandardMaterial({
    color: 0x111111,
    emissive: 0xff5252,
    emissiveIntensity: 0.75
  })
);
laptopScreen.position.set(0, 1.48, -0.44);
laptopScreen.rotation.x = 0.18;
boothGroup.add(laptopBase, laptopScreen);

// ==========================================
// 7. MODELADO 3D DE LA SILLA BLANCA "CORONA"
// ==========================================
function createCoronaLogoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Fondo blanco plástico
  ctx.fillStyle = '#f4f6f9';
  ctx.fillRect(0, 0, 256, 128);

  // Corona azul estilizada
  ctx.fillStyle = '#0d47a1';
  ctx.beginPath();
  ctx.moveTo(96, 48);
  ctx.lineTo(104, 26);
  ctx.lineTo(116, 40);
  ctx.lineTo(128, 20);
  ctx.lineTo(140, 40);
  ctx.lineTo(152, 26);
  ctx.lineTo(160, 48);
  ctx.closePath();
  ctx.fill();

  // Texto estilo Corona
  ctx.font = 'bold italic 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0d47a1';
  ctx.fillText('Corona', 128, 86);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const coronaLogoTex = createCoronaLogoTexture();

function buildCoronaChair(factData, index) {
  const chairGroup = new THREE.Group();
  chairGroup.position.set(...factData.position);
  chairGroup.rotation.y = factData.rotationY;

  const plasticMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f9,
    roughness: 0.34,
    metalness: 0.04
  });

  const logoMat = new THREE.MeshStandardMaterial({
    map: coronaLogoTex,
    roughness: 0.34,
    metalness: 0.04
  });

  // 1. Asiento moldeado
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.62), plasticMat);
  seat.position.set(0, 0.56, 0.02);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chairGroup.add(seat);

  // Ranuras decorativas en el asiento
  const slotMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.6 });
  for (let i = -2; i <= 2; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.065, 0.36), slotMat);
    slot.position.set(i * 0.09, 0.562, 0.02);
    chairGroup.add(slot);
  }

  // 2. Cuatro patas ligeramente abiertas (estilo monoblock apilable)
  const legPositions = [
    [-0.29, 0.28, 0.28, -0.06, 0.06],
    [0.29, 0.28, 0.28, 0.06, 0.06],
    [-0.29, 0.28, -0.26, -0.06, -0.06],
    [0.29, 0.28, -0.26, 0.06, -0.06]
  ];
  legPositions.forEach(([lx, ly, lz, rz, rx]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.56, 0.085), plasticMat);
    leg.position.set(lx, ly, lz);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    chairGroup.add(leg);
  });

  // 3. Respaldo superior con logotipo azul Corona
  const backrestTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.26, 0.05),
    [plasticMat, plasticMat, plasticMat, plasticMat, logoMat, logoMat]
  );
  backrestTop.position.set(0, 1.12, -0.31);
  backrestTop.rotation.x = -0.14;
  backrestTop.castShadow = true;
  chairGroup.add(backrestTop);

  // Listones verticales del respaldo
  for (let i = -3; i <= 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.44, 0.035), plasticMat);
    slat.position.set(i * 0.082, 0.82, -0.27);
    slat.rotation.x = -0.14;
    slat.castShadow = true;
    chairGroup.add(slat);
  }

  // 4. Descansabrazos curvos laterales
  [-0.33, 0.33].forEach((ax) => {
    const armHorizontal = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.58), plasticMat);
    armHorizontal.position.set(ax, 0.84, -0.02);
    armHorizontal.castShadow = true;

    const armFrontSupport = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.08), plasticMat);
    armFrontSupport.position.set(ax, 0.7, 0.24);
    armFrontSupport.castShadow = true;

    chairGroup.add(armHorizontal, armFrontSupport);
  });

  // Aro indicador sutil en el suelo para facilitar ubicar las sillas interactivas
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.48, 0.54, 32),
    new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.015;
  chairGroup.add(ring);

  // Hitbox invisible amplia para facilitar el clic y hover
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.35, 0.95),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitbox.position.y = 0.68;
  hitbox.userData = { chairIndex: index, factData, chairGroup, ring };
  chairGroup.add(hitbox);

  scene.add(chairGroup);
  return hitbox;
}

const chairHitboxes = CUMBIA_FACTS.map((fact, idx) => buildCoronaChair(fact, idx));

// ==========================================
// 8. INTERACCIÓN (RAYCASTER + UI + ANIMACIÓN DE CÁMARA)
// ==========================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredHitbox = null;
let selectedChairIndex = -1;

// Estado de transición suave de cámara
let camAnim = null;

const tooltip = document.getElementById('tooltip');
const infoCard = document.getElementById('info-card');
const cardBadge = document.getElementById('card-badge');
const cardTitle = document.getElementById('card-title');
const cardDescription = document.getElementById('card-description');
const cardTag = document.getElementById('card-tag');

function selectChair(index) {
  selectedChairIndex = index;
  const hitbox = chairHitboxes[index];
  const { factData, chairGroup } = hitbox.userData;

  // Actualizar tarjeta UI
  cardBadge.textContent = factData.badge;
  cardTitle.textContent = factData.title;
  cardDescription.textContent = factData.description;
  cardTag.textContent = factData.tag;
  infoCard.classList.remove('hidden');

  // Enfocar cámara hacia la silla seleccionada
  const chairPos = chairGroup.position.clone();
  const offset = new THREE.Vector3(0, 1.65, 2.3).applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    chairGroup.rotation.y
  );

  camAnim = {
    targetCamPos: chairPos.clone().add(offset),
    targetLookAt: chairPos.clone().add(new THREE.Vector3(0, 0.75, 0)),
    progress: 0
  };
}

function resetCameraView() {
  selectedChairIndex = -1;
  infoCard.classList.add('hidden');
  camAnim = {
    targetCamPos: DEFAULT_CAM_POS.clone(),
    targetLookAt: DEFAULT_TARGET.clone(),
    progress: 0
  };
}

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(chairHitboxes, false);

  if (intersects.length > 0) {
    const hit = intersects[0].object;
    if (hoveredHitbox !== hit) {
      if (hoveredHitbox) {
        hoveredHitbox.userData.ring.material.color.setHex(0x00ff88);
        hoveredHitbox.userData.chairGroup.scale.set(1, 1, 1);
      }
      hoveredHitbox = hit;
      hoveredHitbox.userData.ring.material.color.setHex(0xff1744);
      hoveredHitbox.userData.chairGroup.scale.set(1.06, 1.06, 1.06);
    }
    document.body.style.cursor = 'pointer';
    tooltip.textContent = `🪑 ${hit.userData.factData.title}`;
    tooltip.style.left = `${e.clientX}px`;
    tooltip.style.top = `${e.clientY}px`;
    tooltip.classList.remove('hidden');
  } else {
    if (hoveredHitbox) {
      hoveredHitbox.userData.ring.material.color.setHex(0x00ff88);
      hoveredHitbox.userData.chairGroup.scale.set(1, 1, 1);
      hoveredHitbox = null;
    }
    document.body.style.cursor = 'default';
    tooltip.classList.add('hidden');
  }
});

window.addEventListener('click', (e) => {
  // Ignorar clics sobre botones o la tarjeta UI
  if (e.target.closest('.hud-header, .info-card, .hud-footer')) return;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(chairHitboxes, false);
  if (intersects.length > 0) {
    selectChair(intersects[0].object.userData.chairIndex);
  }
});

document.getElementById('btn-close-card').addEventListener('click', () => {
  infoCard.classList.add('hidden');
});

document.getElementById('btn-reset').addEventListener('click', resetCameraView);

document.getElementById('btn-next-chair').addEventListener('click', () => {
  const next = (selectedChairIndex + 1) % chairHitboxes.length;
  selectChair(next);
});

// ==========================================
// 9. SINTETIZADOR WEB AUDIO DE RITMO CUMBIA
// ==========================================
let audioCtx = null;
let isPlayingAudio = false;
let beatInterval = null;
let step = 0;

function playCumbiaStep() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;

  // Patrón rítmico base de cumbia (Tum-pa-tum-pa / Güiro)
  // 0: Bajo tónica, 1: Güiro corto, 2: Bajo quinta + Conga, 3: Güiro largo
  const subStep = step % 4;

  // Bajo sintetizado en tiempos 0 y 2
  if (subStep === 0 || subStep === 2) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(subStep === 0 ? 110 : 146.83, now); // La2 -> Re3
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Güiro / Shaker con ruido blanco filtrado
  const bufferSize = audioCtx.sampleRate * (subStep === 3 ? 0.14 : 0.06);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 4200;

  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(subStep === 2 ? 0.14 : 0.08, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + (subStep === 3 ? 0.14 : 0.06));

  noise.connect(filter).connect(noiseGain).connect(audioCtx.destination);
  noise.start(now);

  step++;
}

const btnAudio = document.getElementById('btn-audio');
btnAudio.addEventListener('click', () => {
  if (!isPlayingAudio) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    isPlayingAudio = true;
    btnAudio.textContent = '⏸️ Pausar Ritmo Cumbia';
    btnAudio.classList.add('active');
    beatInterval = setInterval(playCumbiaStep, 175); // ~86 BPM cumbia sabrosa
  } else {
    isPlayingAudio = false;
    btnAudio.textContent = '🔊 Activar Ritmo Cumbia';
    btnAudio.classList.remove('active');
    clearInterval(beatInterval);
  }
});

// ==========================================
// 10. BUCLE DE ANIMACIÓN Y RESPONSIVIDAD
// ==========================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  // Actualizar pantalla central
  updateScreenTexture(elapsed);

  // Oscilación de haces de luz sonideros
  beam1.rotation.z = Math.sin(elapsed * 1.4) * 0.35;
  beam1.rotation.x = Math.cos(elapsed * 1.1) * 0.25;
  beam2.rotation.z = -Math.sin(elapsed * 1.4) * 0.35;
  beam2.rotation.x = Math.sin(elapsed * 1.2) * 0.25;

  // Pulsación de luces LED y vibración de woofers al ritmo
  const beatPulse = Math.abs(Math.sin(elapsed * 5.8));
  redLedMat.emissiveIntensity = 1.4 + beatPulse * 1.5;
  woofers.forEach((cone) => {
    cone.position.z = 0.61 + beatPulse * 0.025;
  });

  // Animación suave de cámara al hacer clic en una silla
  if (camAnim) {
    camAnim.progress += 0.045;
    camera.position.lerp(camAnim.targetCamPos, 0.08);
    controls.target.lerp(camAnim.targetLookAt, 0.08);
    if (camAnim.progress >= 1.5) {
      camAnim = null;
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();