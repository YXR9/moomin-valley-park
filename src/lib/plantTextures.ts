import * as THREE from 'three';

const plantTexCache = new Map<string, THREE.CanvasTexture>();

function createPlantTexture(
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void
): THREE.CanvasTexture {
  const cached = plantTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    draw(ctx, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  plantTexCache.set(key, tex);
  return tex;
}

/** Ref 1: Yellow Daisy Cluster with dark teal ink outline */
export function getYellowDaisyTexture(): THREE.CanvasTexture {
  return createPlantTexture('plant-yellow-daisy', 256, (ctx, s) => {
    const drawDaisy = (cx: number, cy: number, r: number, petals = 10) => {
      // Stem
      ctx.strokeStyle = '#1b5c58';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + 4, (cy + s) * 0.5, s * 0.5, s - 6);
      ctx.stroke();

      // Petals (teal outline + butter-yellow fill)
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        const px = cx + Math.cos(a) * r * 0.72;
        const py = cy + Math.sin(a) * r * 0.72;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a);
        ctx.fillStyle = '#f7dd5e';
        ctx.strokeStyle = '#1b5c58';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.44, r * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Deep teal flower center
      ctx.fillStyle = '#1b5c58';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    };

    // Leaves at base
    ctx.fillStyle = '#5c9168';
    ctx.strokeStyle = '#1b5c58';
    ctx.lineWidth = 4;
    for (const ang of [-0.6, 0.5]) {
      ctx.save();
      ctx.translate(s * 0.5, s - 16);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, -24, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawDaisy(s * 0.34, s * 0.42, 34, 9);
    drawDaisy(s * 0.66, s * 0.48, 30, 9);
    drawDaisy(s * 0.52, s * 0.24, 38, 10);
  });
}

/** Ref 2: Broad-veined Hosta Leaves + White Umbel Flower Cluster */
export function getHostaWhiteUmbelTexture(): THREE.CanvasTexture {
  return createPlantTexture('plant-hosta-umbel', 256, (ctx, s) => {
    // Broad ribbed hosta leaves
    const leaves = [
      { x: s * 0.36, y: s * 0.68, rx: 32, ry: 48, rot: -0.55, col: '#84b868' },
      { x: s * 0.65, y: s * 0.66, rx: 30, ry: 46, rot: 0.55, col: '#76ab5c' },
      { x: s * 0.5, y: s * 0.56, rx: 28, ry: 44, rot: 0.08, col: '#95c777' },
    ];

    for (const l of leaves) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.fillStyle = l.col;
      ctx.strokeStyle = '#385c34';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -l.ry);
      ctx.quadraticCurveTo(l.rx * 1.15, 0, 0, l.ry);
      ctx.quadraticCurveTo(-l.rx * 1.15, 0, 0, -l.ry);
      ctx.fill();
      ctx.stroke();

      // Leaf veins
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -l.ry + 6);
      ctx.lineTo(0, l.ry - 6);
      for (let v = -2; v <= 2; v++) {
        ctx.moveTo(0, v * 12);
        ctx.quadraticCurveTo(l.rx * 0.55, v * 12 - 6, l.rx * 0.72, v * 12 - 14);
        ctx.moveTo(0, v * 12);
        ctx.quadraticCurveTo(-l.rx * 0.55, v * 12 - 6, -l.rx * 0.72, v * 12 - 14);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Tall flower stems
    ctx.strokeStyle = '#487540';
    ctx.lineWidth = 5;
    for (const [tx, ty] of [
      [s * 0.38, s * 0.22],
      [s * 0.62, s * 0.16],
    ]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.5, s * 0.75);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // White umbel florets cluster
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const fx = tx + Math.cos(a) * 18;
        const fy = ty + Math.sin(a) * 14;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#385c34';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(fx, fy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2d472a';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

/** Ref 5 & 7: White Storybook Daisy Patch */
export function getWhiteDaisyTexture(): THREE.CanvasTexture {
  return createPlantTexture('plant-white-daisy', 256, (ctx, s) => {
    const drawFlower = (cx: number, cy: number, r: number) => {
      ctx.strokeStyle = '#3d6e47';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, s - 6);
      ctx.stroke();

      const petals = 10;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        const px = cx + Math.cos(a) * r * 0.7;
        const py = cy + Math.sin(a) * r * 0.7;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(a);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#2f4534';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.42, r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#242926';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    };

    drawFlower(s * 0.28, s * 0.56, 26);
    drawFlower(s * 0.72, s * 0.58, 25);
    drawFlower(s * 0.5, s * 0.36, 32);
  });
}

/** Ref 6: Terracotta-Red Six-Petal Star Lily */
export function getStarLilyTexture(): THREE.CanvasTexture {
  return createPlantTexture('plant-star-lily', 256, (ctx, s) => {
    const drawLily = (cx: number, cy: number, r: number) => {
      ctx.strokeStyle = '#5c4a38';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(s * 0.5, s - 6);
      ctx.stroke();

      const petals = 6;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.fillStyle = '#c94c38';
        ctx.strokeStyle = '#faf3e6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(r * 0.38, -r * 0.45, 0, -r);
        ctx.quadraticCurveTo(-r * 0.38, -r * 0.45, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#f5d76e';
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    };

    drawLily(s * 0.3, s * 0.52, 34);
    drawLily(s * 0.7, s * 0.56, 30);
    drawLily(s * 0.5, s * 0.28, 42);
  });
}

/** Ref 8: Dark Ink & Cream Crown-Tipped Tulips */
export function getCrownTulipTexture(): THREE.CanvasTexture {
  return createPlantTexture('plant-crown-tulip', 256, (ctx, s) => {
    const drawCrown = (cx: number, cy: number, fill: string, stroke: string) => {
      ctx.strokeStyle = '#eef5e6';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 16);
      ctx.lineTo(cx, s - 6);
      ctx.stroke();
      ctx.strokeStyle = '#2d3b2e';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Crown-shaped tulip cup
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy - 18);
      ctx.lineTo(cx - 12, cy - 4);
      ctx.lineTo(cx, cy - 22);
      ctx.lineTo(cx + 12, cy - 4);
      ctx.lineTo(cx + 22, cy - 18);
      ctx.quadraticCurveTo(cx + 24, cy + 18, cx, cy + 20);
      ctx.quadraticCurveTo(cx - 24, cy + 18, cx - 22, cy - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    drawCrown(s * 0.3, s * 0.56, '#2b2826', '#1a1817');
    drawCrown(s * 0.7, s * 0.52, '#fcfaf2', '#3d5940');
    drawCrown(s * 0.5, s * 0.32, '#2b2826', '#1a1817');
  });
}

/** Ref 3, 4, 11: Delicate White & Sky-Blue Meadow Bell Flowers */
export function getBlueWhiteBellTexture(): THREE.CanvasTexture {
  return createPlantTexture('plant-blue-white-bell', 256, (ctx, s) => {
    const drawBell = (cx: number, cy: number, col: string) => {
      ctx.strokeStyle = '#477a52';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 10);
      ctx.quadraticCurveTo(cx + 4, s * 0.75, s * 0.5, s - 6);
      ctx.stroke();

      // 3-petal lily/bell + stamens (Ref 3 & 4)
      ctx.fillStyle = col;
      ctx.strokeStyle = '#2e4f38';
      ctx.lineWidth = 2.5;
      for (const rot of [-0.45, 0, 0.45]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, -14, 7, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Delicate stamens
      ctx.strokeStyle = '#fff9d6';
      ctx.lineWidth = 2;
      for (const sx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 10);
        ctx.lineTo(cx + sx, cy - 30);
        ctx.stroke();
      }
    };

    drawBell(s * 0.3, s * 0.52, '#7db7e8');
    drawBell(s * 0.72, s * 0.48, '#ffffff');
    drawBell(s * 0.5, s * 0.28, '#7db7e8');
  });
}

/** Ref 2 & 11: Lush Storybook Fern & Grass Tuft */
export function getFernGrassTexture(): THREE.CanvasTexture {
  return createPlantTexture('plant-fern-grass', 256, (ctx, s) => {
    // Sweeping fern fronds
    const fronds = [
      { angle: -0.75, len: 140, col: '#5c914d' },
      { angle: -0.3, len: 165, col: '#70a85b' },
      { angle: 0.25, len: 170, col: '#629951' },
      { angle: 0.72, len: 138, col: '#4f8242' },
    ];

    for (const f of fronds) {
      ctx.save();
      ctx.translate(s * 0.5, s - 8);
      ctx.rotate(f.angle);

      ctx.strokeStyle = '#33592c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -f.len);
      ctx.stroke();

      // Leaflets along frond
      ctx.fillStyle = f.col;
      ctx.strokeStyle = '#2d4f27';
      ctx.lineWidth = 2;
      for (let y = 26; y < f.len - 10; y += 16) {
        const w = (1 - y / f.len) * 26 + 6;
        ctx.beginPath();
        ctx.ellipse(-w * 0.5, -y, w * 0.55, 5.5, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w * 0.5, -y, w * 0.55, 5.5, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  });
}

/** Ref 9 & 11: Dark Green Tree Canopy Studded with Yellow / White / Chestnut Blossoms */
export function getBlossomCanopyTexture(
  variant: 'yellow-flowers' | 'white-flowers' | 'chestnut-cones'
): THREE.CanvasTexture {
  return createPlantTexture(`canopy-${variant}`, 256, (ctx, s) => {
    ctx.fillStyle = variant === 'chestnut-cones' ? '#2d633d' : '#2f5e39';
    ctx.fillRect(0, 0, s, s);

    // Leafy ink texture strokes
    ctx.fillStyle = '#3c7347';
    for (let i = 0; i < 40; i++) {
      const x = (i * 53) % s;
      const y = (i * 89) % s;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    if (variant === 'chestnut-cones') {
      // Ref 11: Upright white conical Horse Chestnut blossoms
      for (let i = 0; i < 14; i++) {
        const cx = 24 + ((i * 67) % (s - 48));
        const cy = 36 + ((i * 53) % (s - 64));
        ctx.fillStyle = '#fcfcf7';
        ctx.strokeStyle = '#1f452a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 22);
        ctx.lineTo(cx + 12, cy + 12);
        ctx.lineTo(cx - 12, cy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // Ref 9: Bright starburst yellow or white blossoms over dark foliage
      const petalCol = variant === 'yellow-flowers' ? '#fae355' : '#ffffff';
      for (let i = 0; i < 16; i++) {
        const cx = 22 + ((i * 71) % (s - 44));
        const cy = 22 + ((i * 59) % (s - 44));
        ctx.fillStyle = petalCol;
        ctx.strokeStyle = '#1d3822';
        ctx.lineWidth = 1.8;
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(
            cx + Math.cos(a) * 8,
            cy + Math.sin(a) * 8,
            5,
            2.4,
            a,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.fillStyle = '#243827';
        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}
