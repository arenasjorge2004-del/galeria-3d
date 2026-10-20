import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// 1. ESCENA Y CÁMARA
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a1a);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 1.6, 8);

// 2. RENDERIZADOR
const canvas = document.querySelector('#webgl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 3. ILUMINACIÓN
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const mainDirLight = new THREE.DirectionalLight(0xffffff, 0.6);
mainDirLight.position.set(0, 8, 0);
scene.add(mainDirLight);

// 4. ESTRUCTURA DE LA SALA
const textureLoader = new THREE.TextureLoader();

const floorGeo = new THREE.PlaneGeometry(20, 20);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.4 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const ceilingGeo = new THREE.PlaneGeometry(20, 20);
const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
ceiling.position.y = 6;
ceiling.rotation.x = Math.PI / 2;
scene.add(ceiling);

const wallMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.5 });

const backWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
backWall.position.set(0, 3, -10);
scene.add(backWall);

const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
frontWall.position.set(0, 3, 10);
frontWall.rotation.y = Math.PI;
scene.add(frontWall);

const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
leftWall.position.set(-10, 3, 0);
leftWall.rotation.y = Math.PI / 2;
scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
rightWall.position.set(10, 3, 0);
rightWall.rotation.y = -Math.PI / 2;
scene.add(rightWall);

// 5. ESCULTURA CENTRAL Y PEDESTAL
const pedestalGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
const pedestalMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
pedestal.position.set(0, 0.6, 0);
scene.add(pedestal);

// Escultura 3D (Toroide de nudo abstracto)
const sculptureGeo = new THREE.TorusKnotGeometry(0.5, 0.15, 100, 16);
const sculptureMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 });
const sculpture = new THREE.Mesh(sculptureGeo, sculptureMat);
sculpture.position.set(0, 1.8, 0);
sculpture.userData = { title: "Escultura 'Nudo Dorado'", author: "Escultor 3D", year: "2026" };
scene.add(sculpture);

// Foco de luz directo a la escultura
const sculptureSpotLight = new THREE.SpotLight(0xffffff, 4, 10, Math.PI / 3);
sculptureSpotLight.position.set(0, 5, 0);
sculptureSpotLight.target = sculpture;
scene.add(sculptureSpotLight);

// 6. CUADROS
const paintings = [sculpture]; // Incluir la escultura en la detección

function createPainting(info, imageUrl, width, height, position, rotationY) {
  const group = new THREE.Group();

  const frameGeo = new THREE.BoxGeometry(width + 0.2, height + 0.2, 0.05);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const frame = new THREE.Mesh(frameGeo, frameMat);
  group.add(frame);

  const paintingGeo = new THREE.PlaneGeometry(width, height);
  const texture = textureLoader.load(imageUrl);
  const paintingMat = new THREE.MeshStandardMaterial({ map: texture });
  const painting = new THREE.Mesh(paintingGeo, paintingMat);
  painting.position.z = 0.03;
  painting.userData = info;
  group.add(painting);

  paintings.push(painting);

  const spotLight = new THREE.SpotLight(0xfffaed, 3, 10, Math.PI / 4, 0.5);
  spotLight.position.set(0, 1.8, 1.5);
  spotLight.target = painting;
  group.add(spotLight);

  group.position.copy(position);
  group.rotation.y = rotationY;

  scene.add(group);
}

createPainting({ title: "Paisaje de Montaña", author: "Galería NatGeo", year: "2024" }, 'https://picsum.photos/id/1018/800/600', 3, 2, new THREE.Vector3(-4, 3, -9.9), 0);
createPainting({ title: "Cascada en la Selva", author: "Foto Arte", year: "2023" }, 'https://picsum.photos/id/1015/800/600', 3, 2, new THREE.Vector3(4, 3, -9.9), 0);
createPainting({ title: "Retrato del Zorro", author: "Fauna Silvestre", year: "2025" }, 'https://picsum.photos/id/1025/800/600', 2.5, 2.5, new THREE.Vector3(-9.9, 3, 0), Math.PI / 2);
createPainting({ title: "Sendero en el Bosque", author: "Naturaleza Viva", year: "2022" }, 'https://picsum.photos/id/1039/800/600', 3, 2, new THREE.Vector3(9.9, 3, 0), -Math.PI / 2);

// 7. ELEMENTOS UI
let crosshair = document.getElementById('crosshair');
if (!crosshair) {
  crosshair = document.createElement('div');
  crosshair.id = 'crosshair';
  crosshair.style.position = 'absolute';
  crosshair.style.top = '50%';
  crosshair.style.left = '50%';
  crosshair.style.width = '8px';
  crosshair.style.height = '8px';
  crosshair.style.background = '#ffffff';
  crosshair.style.border = '1px solid #000000';
  crosshair.style.borderRadius = '50%';
  crosshair.style.transform = 'translate(-50%, -50%)';
  crosshair.style.pointerEvents = 'none';
  crosshair.style.zIndex = '100';
  document.body.appendChild(crosshair);
}

let infoCard = document.getElementById('info-card');
if (!infoCard) {
  infoCard = document.createElement('div');
  infoCard.id = 'info-card';
  infoCard.style.position = 'absolute';
  infoCard.style.bottom = '30px';
  infoCard.style.left = '50%';
  infoCard.style.transform = 'translateX(-50%)';
  infoCard.style.padding = '12px 24px';
  infoCard.style.background = 'rgba(0, 0, 0, 0.85)';
  infoCard.style.color = '#ffffff';
  infoCard.style.fontFamily = 'sans-serif';
  infoCard.style.fontSize = '16px';
  infoCard.style.borderRadius = '8px';
  infoCard.style.border = '1px solid #00a8ff';
  infoCard.style.textAlign = 'center';
  infoCard.style.display = 'none';
  infoCard.style.pointerEvents = 'none';
  infoCard.style.zIndex = '100';
  document.body.appendChild(infoCard);
}

// 8. CONTROLES Y ANIMACIÓN
const raycaster = new THREE.Raycaster();
const centerVector = new THREE.Vector2(0, 0);

const controls = new PointerLockControls(camera, document.body);
window.addEventListener('click', () => controls.lock());

const moveState = { forward: false, backward: false, left: false, right: false };

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyW' || e.code === 'ArrowUp') moveState.forward = true;
  if (e.code === 'KeyS' || e.code === 'ArrowDown') moveState.backward = true;
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') moveState.left = true;
  if (e.code === 'KeyD' || e.code === 'ArrowRight') moveState.right = true;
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

const clock = new THREE.Clock();
const speed = 5.0;

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  // Rotar sutilmente la escultura dorada
  sculpture.rotation.y += 0.005;

  if (controls.isLocked) {
    if (moveState.forward) controls.moveForward(speed * delta);
    if (moveState.backward) controls.moveForward(-speed * delta);
    if (moveState.left) controls.moveRight(-speed * delta);
    if (moveState.right) controls.moveRight(speed * delta);

    // Colisiones
    const padding = 1.0;
    camera.position.x = Math.max(-10 + padding, Math.min(10 - padding, camera.position.x));
    camera.position.z = Math.max(-10 + padding, Math.min(10 - padding, camera.position.z));
    camera.position.y = 1.6;

    // Detectar obra o escultura
    raycaster.setFromCamera(centerVector, camera);
    const intersects = raycaster.intersectObjects(paintings);

    if (intersects.length > 0 && intersects[0].distance < 7) {
      const data = intersects[0].object.userData;
      infoCard.innerHTML = `<strong style="color: #00a8ff; font-size: 18px">${data.title}</strong><br><span style="font-size: 14px; color: #ccc">${data.author} (${data.year})</span>`;
      infoCard.style.display = 'block';
    } else {
      infoCard.style.display = 'none';
    }
  }

  renderer.render(scene, camera);
}

animate();
