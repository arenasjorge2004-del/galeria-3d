import * as THREE from 'three';

export function createWoodFloorTexture() {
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
