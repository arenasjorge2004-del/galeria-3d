import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// 1. ESCENA Y CÁMARA
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a1a);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.6, 7.5);

// 2. RENDERIZADOR CON SOMBRAS
const canvas = document.querySelector('#webgl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// 3. ILUMINACIÓN (Día / Noche)
let isDayMode = true;
const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
scene.add(ambientLight);

const mainDirLight = new THREE.DirectionalLight(0xffffff, 0.5);
mainDirLight.position.set(4, 9, 4);
mainDirLight.castShadow = true;
mainDirLight.shadow.mapSize.width = 1024;
mainDirLight.shadow.mapSize.height = 1024;
scene.add(mainDirLight);

// 4. TEXTURA DE PISO DE MADERA
function createWoodFloorTexture() {
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 512;
  texCanvas.height = 512;
  const ctx = texCanvas.getContext('2d');

  ctx.fillStyle = '#7c4d25';
  ctx.fillRect(0, 0, 512, 512);

  const plankHeight = 64;
  for (let y = 0; y < 512; y += plankHeight) {
    ctx.fillStyle = y % 128 === 0 ? '#855329' : '#734620';
    ctx.fillRect(0, y, 512, plankHeight - 2);
    ctx.fillStyle = '#4a2b11';
    ctx.fillRect(0, y + plankHeight - 2, 512, 2);

    const offset = (y / plankHeight) % 2 === 0 ? 128 : 384;
    ctx.fillRect(offset, y, 2, plankHeight);
  }

  const texture = new THREE.CanvasTexture(texCanvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  return texture;
}

// 5. ESTRUCTURA DE LA SALA
const textureLoader = new THREE.TextureLoader();

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ map: createWoodFloorTexture(), roughness: 0.45 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const ceiling = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 })
);
ceiling.position.y = 6;
ceiling.rotation.x = Math.PI / 2;
scene.add(ceiling);

const wallMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.6 });

const backWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
backWall.position.set(0, 3, -10);
backWall.receiveShadow = true;
scene.add(backWall);

const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
frontWall.position.set(0, 3, 10);
frontWall.rotation.y = Math.PI;
frontWall.receiveShadow = true;
scene.add(frontWall);

const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
leftWall.position.set(-10, 3, 0);
leftWall.rotation.y = Math.PI / 2;
leftWall.receiveShadow = true;
scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
rightWall.position.set(10, 3, 0);
rightWall.rotation.y = -Math.PI / 2;
rightWall.receiveShadow = true;
scene.add(rightWall);

// 6. LÁMPARAS PROYECTORAS EN EL TECHO
function createCeilingLamp(lampPos, targetPos) {
  const lampGroup = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xd0d0d0, metalness: 0.4, roughness: 0.3 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 16), metalMat);
  base.position.y = -0.06;
  lampGroup.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 12), metalMat);
  stem.position.y = -0.35;
  lampGroup.add(stem);

  const headGroup = new THREE.Group();
  headGroup.position.y = -0.7;

  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.6, 16), metalMat);
  housing.rotation.x = Math.PI / 2;
  headGroup.add(housing);

  const bulb = new THREE.Mesh(
    new THREE.CircleGeometry(0.25, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0 })
  );
  bulb.position.z = 0.305;
  headGroup.add(bulb);

  lampGroup.add(headGroup);
  lampGroup.position.copy(lampPos);
  scene.add(lampGroup);

  headGroup.lookAt(targetPos);
}

// 7. BANCAS DE MUSEO CON REGISTRO DE COLISIÓN
const obstacles = []; // Cajas de colisión { minX, maxX, minZ, maxZ }

function createBench(x, z, rotationY) {
  const benchGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2c11, roughness: 0.35 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.7, roughness: 0.3 });

  // Asiento
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.7), woodMat);
  seat.position.y = 0.48;
  seat.castShadow = true;
  seat.receiveShadow = true;
  benchGroup.add(seat);

  // Patas
  const legGeo = new THREE.BoxGeometry(0.12, 0.45, 0.65);
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-1.0, 0.225, 0);
  leftLeg.castShadow = true;
  benchGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(1.0, 0.225, 0);
  rightLeg.castShadow = true;
  benchGroup.add(rightLeg);

  benchGroup.position.set(x, 0, z);
  benchGroup.rotation.y = rotationY;
  scene.add(benchGroup);

  // Registrar caja envolvente (AABB) para colisiones con margen de usuario
  const isRotated = Math.abs(Math.sin(rotationY)) > 0.5;
  const halfW = (isRotated ? 0.35 : 1.2) + 0.45;
  const halfD = (isRotated ? 1.2 : 0.35) + 0.45;
  obstacles.push({ minX: x - halfW, maxX: x + halfW, minZ: z - halfD, maxZ: z + halfD });
}

createBench(-4.5, 0, Math.PI / 2);
createBench(4.5, 0, Math.PI / 2);

// 8. ESCULTURA CENTRAL Y PEDESTAL (Con colisión)
const pedestal = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 1.2, 1.2),
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
);
pedestal.position.set(0, 0.6, 0);
pedestal.castShadow = true;
pedestal.receiveShadow = true;
scene.add(pedestal);
obstacles.push({ minX: -1.1, maxX: 1.1, minZ: -1.1, maxZ: 1.1 });

const sculpture = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.5, 0.15, 100, 16),
  new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.18 })
);
sculpture.position.set(0, 1.95, 0);
sculpture.castShadow = true;
sculpture.userData = {
  title: "Escultura 'Nudo Dorado'",
  author: "Escultor 3D",
  year: "2026",
  technique: "Geometría paramétrica TorusKnot con shader metálico PBR",
  description: "Pieza central de la sala que simboliza la continuidad matemática en las transformaciones tridimensionales."
};
scene.add(sculpture);

const sculptureSpotLight = new THREE.SpotLight(0xfff8e7, 6, 12, Math.PI / 4, 0.4);
sculptureSpotLight.position.set(0, 5.2, 1.8);
sculptureSpotLight.target = sculpture;
sculptureSpotLight.castShadow = true;
sculptureSpotLight.shadow.mapSize.width = 1024;
sculptureSpotLight.shadow.mapSize.height = 1024;
scene.add(sculptureSpotLight);

createCeilingLamp(new THREE.Vector3(0, 6, 1.8), new THREE.Vector3(0, 1.95, 0));

// 9. GALERÍA DE 6 CUADROS CON PROYECTORES
const paintings = [sculpture];

function createPainting(info, imageUrl, width, height, position, rotationY) {
  const group = new THREE.Group();

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.2, height + 0.2, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })
  );
  frame.castShadow = true;
  group.add(frame);

  const painting = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: textureLoader.load(imageUrl), roughness: 0.5 })
  );
  painting.position.z = 0.045;
  painting.userData = info;
  group.add(painting);
  paintings.push(painting);

  group.position.copy(position);
  group.rotation.y = rotationY;
  scene.add(group);

  const localOffset = new THREE.Vector3(0, 2.2, 2.4);
  const worldLightPos = localOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY).add(position);

  const spotLight = new THREE.SpotLight(0xfffaed, 4.5, 11, Math.PI / 4, 0.5);
  spotLight.position.copy(worldLightPos);
  spotLight.target = painting;
  scene.add(spotLight);

  createCeilingLamp(new THREE.Vector3(worldLightPos.x, 6, worldLightPos.z), position);
}

// Pared Norte (Fondo)
createPainting(
  { title: "Paisaje de Montaña", author: "Galería NatGeo", year: "2024", technique: "Fotografía digital de alta resolución", description: "Captura atmosférica de las cumbres alpinas al amanecer con contraste cálido-frío." },
  'https://picsum.photos/id/1018/800/600', 3, 2, new THREE.Vector3(-4, 3, -9.9), 0
);
createPainting(
  { title: "Cascada en la Selva", author: "Foto Arte", year: "2023", technique: "Exposición prolongada en lienzo", description: "Estudio sobre el movimiento del agua y la vegetación densa en entornos tropicales." },
  'https://picsum.photos/id/1015/800/600', 3, 2, new THREE.Vector3(4, 3, -9.9), 0
);

// Pared Oeste (Izquierda) y Este (Derecha)
createPainting(
  { title: "Retrato del Zorro", author: "Fauna Silvestre", year: "2025", technique: "Retrato naturalista", description: "Primer plano de fauna silvestre destacando texturas orgánicas y profundidad de campo." },
  'https://picsum.photos/id/1025/800/600', 2.5, 2.5, new THREE.Vector3(-9.9, 3, 0), Math.PI / 2
);
createPainting(
  { title: "Sendero en el Bosque", author: "Naturaleza Viva", year: "2022", technique: "Composición en perspectiva central", description: "Obra enfocada en puntos de fuga naturales a través de un camino arbolado." },
  'https://picsum.photos/id/1039/800/600', 3, 2, new THREE.Vector3(9.9, 3, 0), -Math.PI / 2
);

// Pared Sur (Entrada) - 2 obras nuevas
createPainting(
  { title: "Arquitectura Costera", author: "Estudio Urbano", year: "2024", technique: "Fotografía arquitectónica", description: "Relación geométrica entre estructuras modernas y el horizonte marítimo." },
  'https://picsum.photos/id/1031/800/600', 3, 2, new THREE.Vector3(-4, 3, 9.9), Math.PI
);
createPainting(
  { title: "Horizonte Nocturno", author: "Colección Cosmos", year: "2025", technique: "Astrofotografía digital", description: "Estudio lumínico de baja exposición sobre la bóveda celeste." },
  'https://picsum.photos/id/1043/800/600', 3, 2, new THREE.Vector3(4, 3, 9.9), Math.PI
);

// 10. INTERFAZ UI (Bienvenida, HUD, Mira, Tarjeta rápida y Modal de Inspección)
const blocker = document.createElement('div');
blocker.style.cssText = `
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(10, 10, 15, 0.85); color: #fff; display: flex;
  flex-direction: column; justify-content: center; align-items: center;
  font-family: sans-serif; text-align: center; z-index: 200; cursor: pointer;
`;
blocker.innerHTML = `
  <h1 style="font-size: 36px; margin-bottom: 10px; color: #00a8ff;">Galería de Arte Virtual 3D</h1>
  <p style="font-size: 18px; margin-bottom: 25px; color: #ccc;">Haz clic en cualquier lugar para comenzar el recorrido</p>
  <div style="background: rgba(255,255,255,0.1); padding: 15px 30px; border-radius: 10px; font-size: 14px; line-height: 1.8;">
    <strong>W, A, S, D</strong> o <strong>Flechas</strong>: Caminar<br>
    <strong>Ratón</strong>: Mirar alrededor<br>
    <strong>Tecla E</strong>: Inspeccionar ficha detallada de la obra<br>
    <strong>Tecla L</strong>: Cambiar iluminación (Día / Noche)<br>
    <strong>ESC</strong>: Pausar / Liberar cursor
  </div>
`;
document.body.appendChild(blocker);

const hudHint = document.createElement('div');
hudHint.style.cssText = `
  position: absolute; top: 15px; left: 15px; padding: 8px 14px;
  background: rgba(0, 0, 0, 0.65); color: #eee; font-family: sans-serif;
  font-size: 13px; border-radius: 6px; pointer-events: none; z-index: 100;
`;
hudHint.textContent = "Iluminación: MODO DÍA ('L') | Apunta a una obra y presiona 'E' para detalles";
document.body.appendChild(hudHint);

const crosshair = document.createElement('div');
crosshair.style.cssText = `
  position: absolute; top: 50%; left: 50%; width: 8px; height: 8px;
  background: #ffffff; border: 1px solid #000000; border-radius: 50%;
  transform: translate(-50%, -50%); pointer-events: none; z-index: 100;
`;
document.body.appendChild(crosshair);

const infoCard = document.createElement('div');
infoCard.style.cssText = `
  position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%);
  padding: 12px 24px; background: rgba(0, 0, 0, 0.85); color: #ffffff;
  font-family: sans-serif; font-size: 16px; border-radius: 8px;
  border: 1px solid #00a8ff; text-align: center; display: none;
  pointer-events: none; z-index: 100;
`;
document.body.appendChild(infoCard);

// Panel de inspección detallada (Tecla E)
const detailModal = document.createElement('div');
detailModal.style.cssText = `
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  width: 420px; max-width: 90%; padding: 24px;
  background: rgba(12, 16, 24, 0.94); color: #ffffff;
  font-family: sans-serif; border-radius: 12px; border: 2px solid #00a8ff;
  box-shadow: 0 10px 30px rgba(0,0,0,0.7); display: none; z-index: 150;
`;
document.body.appendChild(detailModal);

// 11. CONTROLES, COLISIONES E INSPECCIÓN
const raycaster = new THREE.Raycaster();
const centerVector = new THREE.Vector2(0, 0);
const controls = new PointerLockControls(camera, document.body);

let currentTargetData = null;
let isInspecting = false;

blocker.addEventListener('click', () => controls.lock());
controls.addEventListener('lock', () => { blocker.style.display = 'none'; });
controls.addEventListener('unlock', () => {
  isInspecting = false;
  detailModal.style.display = 'none';
  blocker.style.display = 'flex';
});

const moveState = { forward: false, backward: false, left: false, right: false };

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyW' || e.code === 'ArrowUp') moveState.forward = true;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') moveState.backward = true;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') moveState.left = true;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') moveState.right = true;

  if (e.code === 'KeyL') {
    isDayMode = !isDayMode;
    if (isDayMode) {
      ambientLight.intensity = 0.7;
      mainDirLight.intensity = 0.5;
      hudHint.textContent = "Iluminación: MODO DÍA ('L') | Apunta a una obra y presiona 'E' para detalles";
    } else {
      ambientLight.intensity = 0.1;
      mainDirLight.intensity = 0.0;
      hudHint.textContent = "Iluminación: MODO NOCHE ('L') | Apunta a una obra y presiona 'E' para detalles";
    }
  }

  // Inspeccionar obra con tecla E
  if (e.code === 'KeyE' && controls.isLocked) {
    if (isInspecting) {
      isInspecting = false;
      detailModal.style.display = 'none';
    } else if (currentTargetData) {
      isInspecting = true;
      detailModal.innerHTML = `
        <h2 style="color: #00a8ff; margin-bottom: 6px; font-size: 22px;">${currentTargetData.title}</h2>
        <p style="color: #aaa; font-size: 14px; margin-bottom: 14px;">${currentTargetData.author} • ${currentTargetData.year}</p>
        <p style="font-size: 13px; color: #8ecae6; margin-bottom: 10px;"><strong>Técnica:</strong> ${currentTargetData.technique}</p>
        <p style="font-size: 15px; line-height: 1.5; color: #eee; margin-bottom: 18px;">${currentTargetData.description}</p>
        <div style="text-align: center; font-size: 12px; color: #00a8ff; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 10px;">
          Presiona <strong>E</strong> nuevamente para cerrar la ficha
        </div>
      `;
      detailModal.style.display = 'block';
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'KeyW' || e.code === 'ArrowUp') moveState.forward = false;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') moveState.backward = false;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') moveState.left = false;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') moveState.right = false;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Función de validación de colisión contra bancas y pedestal
function collidesWithObstacles(x, z) {
  for (const box of obstacles) {
    if (x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ) {
      return true;
    }
  }
  return false;
}

// 12. ANIMACIÓN
const clock = new THREE.Clock();
const speed = 5.0;

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  sculpture.rotation.y += 0.008;

  if (controls.isLocked) {
    const prevX = camera.position.x;
    const prevZ = camera.position.z;

    if (!isInspecting) {
      if (moveState.forward) controls.moveForward(speed * delta);
      if (moveState.backward) controls.moveForward(-speed * delta);
      if (moveState.left) controls.moveRight(-speed * delta);
      if (moveState.right) controls.moveRight(speed * delta);
    }

    // Colisión con paredes exteriores
    const padding = 1.0;
    camera.position.x = Math.max(-10 + padding, Math.min(10 - padding, camera.position.x));
    camera.position.z = Math.max(-10 + padding, Math.min(10 - padding, camera.position.z));

    // Colisión con bancas y pedestal central (deslizamiento por ejes)
    if (collidesWithObstacles(camera.position.x, prevZ)) {
      camera.position.x = prevX;
    }
    if (collidesWithObstacles(camera.position.x, camera.position.z)) {
      camera.position.z = prevZ;
    }

    camera.position.y = 1.6;

    raycaster.setFromCamera(centerVector, camera);
    const intersects = raycaster.intersectObjects(paintings);

    if (intersects.length > 0 && intersects[0].distance < 7) {
      currentTargetData = intersects[0].object.userData;
      infoCard.innerHTML = `<strong style="color: #00a8ff; font-size: 18px">${currentTargetData.title}</strong><br><span style="font-size: 14px; color: #ccc">${currentTargetData.author} (${currentTargetData.year}) — Presiona <strong>[E]</strong> para ficha completa</span>`;
      infoCard.style.display = 'block';
    } else {
      currentTargetData = null;
      infoCard.style.display = 'none';
    }
  }

  renderer.render(scene, camera);
}

animate();
