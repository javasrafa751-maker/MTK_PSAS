import * as THREE from 'three';
import { MathQuestion } from './questions';

export function createCyberFloorTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  ctx.fillStyle = '#060a12';
  ctx.fillRect(0, 0, size, size);

  const step = 128;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      ctx.fillStyle = ((x + y) / step) % 2 === 0 ? '#080d18' : '#0a101e';
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x + 8, y + 8, 4, 4);
      ctx.fillRect(x + step - 12, y + 8, 4, 4);
      ctx.fillRect(x + 8, y + step - 12, 4, 4);
      ctx.fillRect(x + step - 12, y + step - 12, 4, 4);
    }
  }

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(168, 85, 247, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#484848';
  rctx.fillRect(0, 0, size, size);
  rctx.strokeStyle = '#c8c8c8';
  rctx.lineWidth = 4;
  for (let i = 0; i <= size; i += step) {
    rctx.beginPath();
    rctx.moveTo(i, 0);
    rctx.lineTo(i, size);
    rctx.stroke();
    rctx.beginPath();
    rctx.moveTo(0, i);
    rctx.lineTo(size, i);
    rctx.stroke();
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = anisotropy;

  return { map, roughnessMap };
}

export function createWallPanelTexture(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0b101d';
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#10182b';
  for (let y = 16; y < size; y += 64) {
    ctx.fillRect(16, y, size - 32, 48);
  }

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, size - 24, size - 24);

  ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
  ctx.beginPath();
  ctx.moveTo(24, size * 0.5);
  ctx.lineTo(140, size * 0.5);
  ctx.lineTo(170, size * 0.5 - 30);
  ctx.lineTo(size - 24, size * 0.5 - 30);
  ctx.stroke();

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#b0b0b0';
  for (let y = 16; y < size; y += 64) {
    bctx.fillRect(16, y, size - 32, 48);
  }
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

export function createTerminalScreenTexture(
  terminalCode: string,
  question: MathQuestion,
  unlocked: boolean,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  drawTerminalScreenCanvas(ctx, terminalCode, question, unlocked);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

export function updateTerminalScreenTexture(
  texture: THREE.CanvasTexture,
  terminalCode: string,
  question: MathQuestion,
  unlocked: boolean
) {
  const canvas = texture.image as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  drawTerminalScreenCanvas(ctx, terminalCode, question, unlocked);
  texture.needsUpdate = true;
}

function drawTerminalScreenCanvas(
  ctx: CanvasRenderingContext2D,
  terminalCode: string,
  question: MathQuestion,
  unlocked: boolean
) {
  const w = 512;
  const h = 384;

  ctx.fillStyle = unlocked ? '#041f1a' : '#050e1f';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }

  const accent = unlocked ? '#10b981' : '#00e5ff';
  const secondary = unlocked ? '#34d399' : '#c084fc';

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.fillStyle = unlocked ? 'rgba(16, 185, 129, 0.2)' : 'rgba(0, 229, 255, 0.16)';
  ctx.fillRect(16, 16, w - 32, 56);

  ctx.fillStyle = accent;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(terminalCode, 28, 42);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(question.topic.slice(0, 28), 28, 63);

  ctx.fillStyle = unlocked ? '#34d399' : '#f87171';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(unlocked ? 'UNLOCKED' : 'LOCKED', w - 28, 51);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px monospace';
  question.equations.slice(0, 3).forEach((eq, idx) => {
    ctx.fillText(eq, 32, 128 + idx * 44);
  });

  ctx.fillStyle = secondary;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(question.targetPrompt.slice(0, 38), 32, 276);

  ctx.fillStyle = unlocked ? '#34d399' : '#38bdf8';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(unlocked ? '[ ACCESS GRANTED ]' : '[ TEKAN E UNTUK DEKRIPSI ]', 32, 340);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}
