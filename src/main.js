import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { initSceneAndRenderer } from './scene.js';
import { buildGalleryArchitecture } from './architecture.js';
import { populateArtworks } from './artworks.js';
import { createGalleryUI } from './ui.js';

// Inicialización modular de escena, arquitectura, obras e interfaz
const { scene, camera, renderer, ambientLight, mainDirLight } = initSceneAndRenderer();
const obstacles = buildGalleryArchitecture(scene);
const { sculpture, interactiveObjects } = populateArtworks(scene, obstacles);
const { blocker, hudHint, infoCard, detailModal } = createGalleryUI();

// Controles FPS y estado de interacción
const raycaster = new THREE.Raycaster();
const centerVector = new THREE.Vector2(0, 0);
const controls = new PointerLockControls(camera, document.body);

let isDayMode = true;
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

function collidesWithObstacles(x, z) {
  for (const box of obstacles) {
    if (x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ) {
      return true;
    }
  }
  return false;
}

// Bucle principal de renderizado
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

    const padding = 1.0;
    camera.position.x = Math.max(-10 + padding, Math.min(10 - padding, camera.position.x));
    camera.position.z = Math.max(-10 + padding, Math.min(10 - padding, camera.position.z));

    if (collidesWithObstacles(camera.position.x, prevZ)) {
      camera.position.x = prevX;
    }
    if (collidesWithObstacles(camera.position.x, camera.position.z)) {
      camera.position.z = prevZ;
    }

    camera.position.y = 1.6;

    raycaster.setFromCamera(centerVector, camera);
    const intersects = raycaster.intersectObjects(interactiveObjects);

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
