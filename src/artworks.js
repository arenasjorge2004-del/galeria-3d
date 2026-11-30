import * as THREE from 'three';
import { createCeilingLamp } from './architecture.js';

export function populateArtworks(scene, obstacles) {
  const textureLoader = new THREE.TextureLoader();
  const interactiveObjects = [];

  // Pedestal y escultura central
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
  interactiveObjects.push(sculpture);

  const sculptureSpotLight = new THREE.SpotLight(0xfff8e7, 6, 12, Math.PI / 4, 0.4);
  sculptureSpotLight.position.set(0, 5.2, 1.8);
  sculptureSpotLight.target = sculpture;
  sculptureSpotLight.castShadow = true;
  sculptureSpotLight.shadow.mapSize.width = 1024;
  sculptureSpotLight.shadow.mapSize.height = 1024;
  scene.add(sculptureSpotLight);

  createCeilingLamp(scene, new THREE.Vector3(0, 6, 1.8), new THREE.Vector3(0, 1.95, 0));

  function addPainting(info, imageUrl, width, height, position, rotationY) {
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
    interactiveObjects.push(painting);

    group.position.copy(position);
    group.rotation.y = rotationY;
    scene.add(group);

    const localOffset = new THREE.Vector3(0, 2.2, 2.4);
    const worldLightPos = localOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY).add(position);

    const spotLight = new THREE.SpotLight(0xfffaed, 4.5, 11, Math.PI / 4, 0.5);
    spotLight.position.copy(worldLightPos);
    spotLight.target = painting;
    scene.add(spotLight);

    createCeilingLamp(scene, new THREE.Vector3(worldLightPos.x, 6, worldLightPos.z), position);
  }

  const catalog = [
    {
      info: { title: "Paisaje de Montaña", author: "Galería NatGeo", year: "2024", technique: "Fotografía digital de alta resolución", description: "Captura atmosférica de las cumbres alpinas al amanecer con contraste cálido-frío." },
      url: 'https://picsum.photos/id/1018/800/600', w: 3, h: 2, pos: new THREE.Vector3(-4, 3, -9.9), rotY: 0
    },
    {
      info: { title: "Cascada en la Selva", author: "Foto Arte", year: "2023", technique: "Exposición prolongada en lienzo", description: "Estudio sobre el movimiento del agua y la vegetación densa en entornos tropicales." },
      url: 'https://picsum.photos/id/1015/800/600', w: 3, h: 2, pos: new THREE.Vector3(4, 3, -9.9), rotY: 0
    },
    {
      info: { title: "Retrato del Zorro", author: "Fauna Silvestre", year: "2025", technique: "Retrato naturalista", description: "Primer plano de fauna silvestre destacando texturas orgánicas y profundidad de campo." },
      url: 'https://picsum.photos/id/1025/800/600', w: 2.5, h: 2.5, pos: new THREE.Vector3(-9.9, 3, 0), rotY: Math.PI / 2
    },
    {
      info: { title: "Sendero en el Bosque", author: "Naturaleza Viva", year: "2022", technique: "Composición en perspectiva central", description: "Obra enfocada en puntos de fuga naturales a través de un camino arbolado." },
      url: 'https://picsum.photos/id/1039/800/600', w: 3, h: 2, pos: new THREE.Vector3(9.9, 3, 0), rotY: -Math.PI / 2
    },
    {
      info: { title: "Arquitectura Costera", author: "Estudio Urbano", year: "2024", technique: "Fotografía arquitectónica", description: "Relación geométrica entre estructuras modernas y el horizonte marítimo." },
      url: 'https://picsum.photos/id/1031/800/600', w: 3, h: 2, pos: new THREE.Vector3(-4, 3, 9.9), rotY: Math.PI
    },
    {
      info: { title: "Horizonte Nocturno", author: "Colección Cosmos", year: "2025", technique: "Astrofotografía digital", description: "Estudio lumínico de baja exposición sobre la bóveda celeste." },
      url: 'https://picsum.photos/id/1043/800/600', w: 3, h: 2, pos: new THREE.Vector3(4, 3, 9.9), rotY: Math.PI
    }
  ];

  catalog.forEach((item) => {
    addPainting(item.info, item.url, item.w, item.h, item.pos, item.rotY);
  });

  return { sculpture, interactiveObjects };
}
