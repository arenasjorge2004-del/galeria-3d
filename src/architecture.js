import * as THREE from 'three';
import { createWoodFloorTexture } from './textures.js';

export function createCeilingLamp(scene, lampPos, targetPos) {
  const lampGroup = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd0d0d0,
    metalness: 0.4,
    roughness: 0.3
  });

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

export function buildGalleryArchitecture(scene) {
  const obstacles = [];

  // Piso con textura procedimental
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ map: createWoodFloorTexture(), roughness: 0.45 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Techo
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 })
  );
  ceiling.position.y = 6;
  ceiling.rotation.x = Math.PI / 2;
  scene.add(ceiling);

  // Muros perimetrales
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.6 });
  const wallsConfig = [
    { pos: [0, 3, -10], rotY: 0 },
    { pos: [0, 3, 10], rotY: Math.PI },
    { pos: [-10, 3, 0], rotY: Math.PI / 2 },
    { pos: [10, 3, 0], rotY: -Math.PI / 2 }
  ];

  wallsConfig.forEach(({ pos, rotY }) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 6), wallMat);
    wall.position.set(...pos);
    wall.rotation.y = rotY;
    wall.receiveShadow = true;
    scene.add(wall);
  });

  // Función auxiliar para bancas de museo con colisión AABB
  function addBench(x, z, rotationY) {
    const benchGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2c11, roughness: 0.35 });
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.7, roughness: 0.3 });

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.7), woodMat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    seat.receiveShadow = true;
    benchGroup.add(seat);

    const legGeo = new THREE.BoxGeometry(0.12, 0.45, 0.65);
    [-1.0, 1.0].forEach((offsetX) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(offsetX, 0.225, 0);
      leg.castShadow = true;
      benchGroup.add(leg);
    });

    benchGroup.position.set(x, 0, z);
    benchGroup.rotation.y = rotationY;
    scene.add(benchGroup);

    const isRotated = Math.abs(Math.sin(rotationY)) > 0.5;
    const halfW = (isRotated ? 0.35 : 1.2) + 0.45;
    const halfD = (isRotated ? 1.2 : 0.35) + 0.45;
    obstacles.push({ minX: x - halfW, maxX: x + halfW, minZ: z - halfD, maxZ: z + halfD });
  }

  addBench(-4.5, 0, Math.PI / 2);
  addBench(4.5, 0, Math.PI / 2);

  return obstacles;
}
