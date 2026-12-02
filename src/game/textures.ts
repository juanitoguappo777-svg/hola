import * as THREE from 'three';

/**
 * Procedural horror textures for zero 404 dependencies
 */
export function createWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Dark decaying concrete
  ctx.fillStyle = '#1c1c20';
  ctx.fillRect(0, 0, 512, 512);

  // Noise & mold spots
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const radius = Math.random() * 4 + 1;
    const alpha = Math.random() * 0.15 + 0.02;
    ctx.fillStyle = Math.random() < 0.6 ? `rgba(10, 10, 12, ${alpha})` : `rgba(38, 25, 20, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cracks
  ctx.strokeStyle = '#0d0d0f';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    ctx.moveTo(cx, cy);
    for (let j = 0; j < 8; j++) {
      cx += (Math.random() - 0.5) * 45;
      cy += (Math.random() - 0.5) * 45;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Blood drips & stains
  ctx.fillStyle = 'rgba(120, 10, 10, 0.45)';
  for (let i = 0; i < 4; i++) {
    const sx = Math.random() * 512;
    const sy = Math.random() * 300;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.random() * 25 + 10, 0, Math.PI * 2);
    ctx.fill();

    // drip line
    ctx.fillRect(sx - 3, sy, 6, Math.random() * 120 + 30);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Checkerboard asylum tiles (worn & stained)
  const tileSize = 64;
  for (let y = 0; y < 512; y += tileSize) {
    for (let x = 0; x < 512; x += tileSize) {
      const isAlt = ((x / tileSize) + (y / tileSize)) % 2 === 0;
      ctx.fillStyle = isAlt ? '#2b2b2e' : '#141416';
      ctx.fillRect(x, y, tileSize, tileSize);

      // Tile grout
      ctx.strokeStyle = '#08080a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, tileSize, tileSize);
    }
  }

  // Dirt & dried blood pools
  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = `rgba(8, 8, 8, ${Math.random() * 0.15})`;
    ctx.fillRect(x, y, 3, 3);
  }

  // Blood pool in floor
  const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 140);
  grad.addColorStop(0, 'rgba(140, 15, 15, 0.6)');
  grad.addColorStop(0.7, 'rgba(80, 5, 5, 0.4)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(256, 256, 140, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createCeilingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 0, 256, 256);

  // Metal panels & pipes
  ctx.strokeStyle = '#222226';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 248, 248);

  // Vents
  ctx.fillStyle = '#060608';
  for (let i = 20; i < 236; i += 16) {
    ctx.fillRect(40, i, 176, 6);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createDoorTexture(isLocked: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rusted iron door
  ctx.fillStyle = '#222326';
  ctx.fillRect(0, 0, 256, 512);

  // Border frame
  ctx.strokeStyle = '#101012';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 496);

  // Small reinforced barred window
  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(64, 50, 128, 100);
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 50, 128, 100);
  // Bars
  for (let bx = 90; bx < 190; bx += 25) {
    ctx.beginPath();
    ctx.moveTo(bx, 50);
    ctx.lineTo(bx, 150);
    ctx.stroke();
  }

  // Handle & Lock
  ctx.fillStyle = '#666';
  ctx.fillRect(200, 250, 18, 50);

  // Hazard sign
  ctx.fillStyle = isLocked ? '#a11' : '#282';
  ctx.fillRect(48, 280, 160, 40);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(isLocked ? 'PELIGRO / CERRADO' : 'ACCESO PERMITIDO', 128, 305);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
