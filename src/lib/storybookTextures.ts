import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function getOrCreateTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/** Soft gouache/watercolor storybook meadow ground texture */
export function getStorybookMeadowTexture(): THREE.CanvasTexture {
  return getOrCreateTexture(
    'meadow-gouache',
    512,
    512,
    (ctx, w, h) => {
      // Warm sunlit pastel sage-cream base (inspired by Tove Jansson illustrations)
      ctx.fillStyle = '#c8d99e';
      ctx.fillRect(0, 0, w, h);

      // Soft overlapping watercolor washes
      const patches = [
        { x: 90, y: 110, r: 140, color: 'rgba(232, 211, 138, 0.34)' },
        { x: 360, y: 140, r: 160, color: 'rgba(167, 198, 135, 0.32)' },
        { x: 220, y: 360, r: 170, color: 'rgba(240, 224, 165, 0.30)' },
        { x: 430, y: 400, r: 130, color: 'rgba(155, 189, 132, 0.28)' },
        { x: 80, y: 430, r: 120, color: 'rgba(224, 187, 126, 0.22)' },
      ];
      for (const p of patches) {
        const grad = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'rgba(200, 217, 158, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Delicate hand-drawn storybook grass strokes
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 420; i++) {
        const x = ((i * 73) % w);
        const y = ((i * 137) % h);
        ctx.strokeStyle =
          i % 3 === 0
            ? 'rgba(118, 150, 88, 0.28)'
            : i % 3 === 1
              ? 'rgba(247, 240, 206, 0.32)'
              : 'rgba(181, 152, 92, 0.22)';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 3, y - 6, x + (i % 2 === 0 ? 5 : -4), y - 11);
        ctx.stroke();
      }
    },
    [16, 12]
  );
}

/** Scalloped terracotta-brown wooden roof shingle texture (for Bathing Hut & Moominhouse) */
export function getScallopedShingleTexture(
  baseColor = '#a36e4b',
  highlightColor = '#bd8964',
  outlineColor = '#5e3c26'
): THREE.CanvasTexture {
  return getOrCreateTexture(
    `shingle-${baseColor}`,
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);

      const rows = 8;
      const cols = 8;
      const rowH = h / rows;
      const colW = w / cols;

      for (let r = 0; r < rows; r++) {
        const offsetX = (r % 2) * (colW / 2);
        for (let c = -1; c <= cols; c++) {
          const cx = c * colW + offsetX + colW / 2;
          const cy = r * rowH;

          // Subtle shingle color variation
          ctx.fillStyle = (r + c) % 3 === 0 ? highlightColor : baseColor;
          ctx.beginPath();
          ctx.arc(cx, cy + rowH * 0.45, colW * 0.52, 0, Math.PI, false);
          ctx.lineTo(cx - colW * 0.52, cy);
          ctx.lineTo(cx + colW * 0.52, cy);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = outlineColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy + rowH * 0.45, colW * 0.5, 0.08 * Math.PI, 0.92 * Math.PI, false);
          ctx.stroke();
        }
      }
    },
    [4, 3]
  );
}

/** Giant Book Gate Header / Panel Texture matching Reference Photo 1 */
export function getBookGateHeaderTexture(
  bgColor: string,
  accentColor: string,
  title = 'MOOMINVALLEY PARK'
): THREE.CanvasTexture {
  return getOrCreateTexture(`book-header-${bgColor}`, 512, 128, (ctx, w, h) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Subtle paper grain border
    ctx.strokeStyle = '#9c7d48';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Antique brass top-right corner ornament
    ctx.fillStyle = '#6c5234';
    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.lineTo(w - 58, 0);
    ctx.lineTo(w, 58);
    ctx.closePath();
    ctx.fill();

    // Decorative flourishes & title
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, h / 2 + 2);
  });
}

/** Giant Book Gate Illustrated Right Panel Texture (with botanical etching & Moomin silhouette) */
export function getBookGatePanelTexture(
  bgColor: string,
  etchColor: string,
  variant: number
): THREE.CanvasTexture {
  return getOrCreateTexture(`book-panel-${variant}-${bgColor}`, 512, 640, (ctx, w, h) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Ornate wooden gold inner frame
    ctx.strokeStyle = '#9e7c44';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    ctx.fillStyle = etchColor;
    ctx.fillRect(32, 32, w - 64, h - 64);

    // Botanical line-art stalks & leaves in delicate cream ink
    ctx.strokeStyle = 'rgba(252, 248, 236, 0.55)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 14; i++) {
      const sx = 55 + i * 30;
      ctx.beginPath();
      ctx.moveTo(sx, h - 45);
      ctx.quadraticCurveTo(sx + Math.sin(i + variant) * 20, h * 0.5, sx + 8, 60 + (i % 3) * 35);
      ctx.stroke();

      // Tiny botanical leaves
      for (let j = 0; j < 5; j++) {
        const ly = 130 + j * 85;
        ctx.beginPath();
        ctx.ellipse(sx + (j % 2 === 0 ? 10 : -10), ly, 10, 4, j % 2 === 0 ? 0.5 : -0.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Soft pastel Moomin silhouette profile on the panel (matching reference photo 1)
    ctx.fillStyle = 'rgba(244, 246, 236, 0.88)';
    ctx.strokeStyle = 'rgba(130, 148, 134, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Rounded Moomin silhouette
    ctx.ellipse(w * 0.52, h * 0.69, 118, 155, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Snout
    ctx.beginPath();
    ctx.ellipse(w * 0.34, h * 0.45, 76, 52, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.ellipse(w * 0.48, h * 0.32, 14, 34, -0.15, 0, Math.PI * 2);
    ctx.ellipse(w * 0.58, h * 0.33, 14, 32, 0.15, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Inkwell Monument Front Plaque Texture ("MOOMIN VALLEY -PARK-") */
export function getInkwellPlaqueTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('inkwell-plaque', 256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#fdfaf2';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#1f5380';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#1f5380';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOOMIN', w / 2, 54);
    ctx.fillText('VALLEY', w / 2, 92);
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('— PARK —', w / 2, 128);
  });
}

/** Soft 4-tone cel-shading gradient map for MeshToonMaterial */
let cachedToonGradient: THREE.DataTexture | null = null;
export function getStorybookToonGradient(): THREE.DataTexture {
  if (cachedToonGradient) return cachedToonGradient;
  const colors = new Uint8Array([
    158, 158, 168, 255, // soft shadow
    206, 206, 210, 255, // mid-shadow
    238, 236, 230, 255, // soft light
    255, 253, 248, 255, // warm highlight
  ]);
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  cachedToonGradient = tex;
  return tex;
}
