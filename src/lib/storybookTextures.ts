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

/** Giant Book Gate Illustrated Panel Texture (4 unique covers matching Refs 2–5) */
export function getBookGatePanelTexture(
  bgColor: string,
  etchColor: string,
  variant: number
): THREE.CanvasTexture {
  return getOrCreateTexture(`book-panel-v2-${variant}-${bgColor}`, 512, 640, (ctx, w, h) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Ornate antique gold inner frame
    ctx.strokeStyle = '#9c793e';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#cfb06e';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    ctx.fillStyle = etchColor;
    ctx.fillRect(34, 34, w - 68, h - 68);

    // Delicate etched horizontal hatching / forest backdrop
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.48)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const sx = 52 + i * 27;
      ctx.beginPath();
      ctx.moveTo(sx, h - 42);
      ctx.quadraticCurveTo(
        sx + Math.sin(i + variant) * 16,
        h * 0.55,
        sx + 6,
        92 + (i % 4) * 28
      );
      ctx.stroke();
    }

    // Book-specific Swedish cursive title & iconic illustration
    ctx.fillStyle = 'rgba(255, 252, 245, 0.94)';
    ctx.font = 'italic bold 26px Georgia, serif';
    ctx.textAlign = 'center';

    if (variant === 0) {
      // Book 1 (Ref 2): Mumintrollet & Snorkfröken
      ctx.fillText('Mumintrollet', w * 0.44, 78);
      ctx.fillText('& Snorkfröken', w * 0.62, 110);

      // Moomin silhouette on right
      ctx.fillStyle = 'rgba(210, 228, 222, 0.92)';
      ctx.strokeStyle = 'rgba(92, 126, 114, 0.72)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(w * 0.56, h * 0.68, 118, 152, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(w * 0.36, h * 0.48, 72, 48, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.32, 14, 34, -0.16, 0, Math.PI * 2);
      ctx.ellipse(w * 0.61, h * 0.33, 14, 32, 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Coral-peach blossom detail (Ref 2)
      ctx.fillStyle = '#e59a80';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(104 + Math.cos(a) * 16, 368 + Math.sin(a) * 16, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f5d47a';
      ctx.beginPath();
      ctx.arc(104, 368, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 1) {
      // Book 2 (Ref 3): Snusmumriken & Lilla My
      ctx.fillStyle = '#8b6f47';
      ctx.fillText('Snusmumriken', w * 0.46, 78);
      ctx.fillText('& Lilla My', w * 0.64, 110);

      // Umbrella + Little My floating silhouette
      ctx.fillStyle = '#d4c3a7';
      ctx.strokeStyle = '#7e6340';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w * 0.44, 245, 92, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.44, 245);
      ctx.lineTo(w * 0.44, 325);
      ctx.stroke();
      // Little My hanging under umbrella
      ctx.beginPath();
      ctx.arc(w * 0.44, 342, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Snow-roofed cabin below
      ctx.fillStyle = '#faf6ee';
      ctx.fillRect(108, 468, 220, 108);
      ctx.strokeRect(108, 468, 220, 108);
      ctx.beginPath();
      ctx.moveTo(88, 472);
      ctx.lineTo(218, 398);
      ctx.lineTo(348, 472);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (variant === 2) {
      // Book 3 (Ref 4): Muminmamman & Tofslan・Vifslan
      ctx.fillText('Muminmamman', w * 0.5, 78);
      ctx.fillText('& Tofslan · Vifslan', w * 0.56, 110);

      // Crescent moon & Moominhouse tower etched on background
      ctx.fillStyle = 'rgba(255, 248, 248, 0.9)';
      ctx.beginPath();
      ctx.arc(240, 160, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = etchColor;
      ctx.beginPath();
      ctx.arc(248, 156, 16, 0, Math.PI * 2);
      ctx.fill();

      // Moominmamma handbag outline
      ctx.fillStyle = 'rgba(232, 202, 210, 0.9)';
      ctx.strokeStyle = 'rgba(116, 70, 84, 0.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(185, 365, 118, 96, 22);
      ctx.fill();
      ctx.stroke();

      // Thingumy & Bob small silhouettes at bottom-left
      ctx.fillStyle = 'rgba(240, 218, 224, 0.92)';
      ctx.beginPath();
      ctx.ellipse(115, 520, 38, 52, 0, 0, Math.PI * 2);
      ctx.ellipse(205, 525, 38, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Book 4 (Ref 5): Muminpappan & Hattifnattar
      ctx.fillStyle = '#5a626b';
      ctx.fillText('Muminpappan', w * 0.5, 78);
      ctx.fillText('& Hattifnattar', w * 0.58, 110);

      // Rocky island & Lighthouse etched in middle
      ctx.fillStyle = 'rgba(246, 248, 250, 0.85)';
      ctx.strokeStyle = 'rgba(105, 114, 124, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(w * 0.54, 415, 125, 62, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(w * 0.51, 215, 32, 145);
      ctx.strokeRect(w * 0.51, 215, 32, 145);

      // 3 Hattifatteners silhouettes at bottom-right (Ref 5)
      ctx.fillStyle = 'rgba(225, 228, 232, 0.95)';
      [255, 328, 398].forEach((hx, i) => {
        const hh = i === 1 ? 150 : 128;
        ctx.beginPath();
        ctx.roundRect(hx - 20, h - 42 - hh, 40, hh, 20);
        ctx.fill();
        ctx.stroke();
      });
    }

    // Antique brass bottom-right corner ornament
    ctx.fillStyle = '#6c5234';
    ctx.beginPath();
    ctx.moveTo(w, h);
    ctx.lineTo(w - 58, h);
    ctx.lineTo(w, h - 58);
    ctx.closePath();
    ctx.fill();
  });
}

/**
 * Unified 1024x1024 Full Giant Hardcover Book Cover Texture (Refs 2–5)
 * Mapped 1:1 onto the extruded character-silhouette book geometry.
 */
export function getFullBookCoverTexture(variant: 0 | 1 | 2 | 3): THREE.CanvasTexture {
  return getOrCreateTexture(`book-full-cover-v3-${variant}`, 1024, 1024, (ctx, w, h) => {
    const configs = [
      {
        cover: '#cadbd1',
        etch: '#6f9c8a',
        title: '#32404d',
        sub1: 'Mumintrollet',
        sub2: '& Snorkfröken',
      },
      {
        cover: '#e5dac6',
        etch: '#cdb793',
        title: '#4a3c31',
        sub1: 'Snusmumriken',
        sub2: '& Lilla My',
      },
      {
        cover: '#dfd0ce',
        etch: '#9c6c79',
        title: '#354859',
        sub1: 'Muminmamman',
        sub2: '& Tofslan · Vifslan',
      },
      {
        cover: '#d8dadf',
        etch: '#b5bac2',
        title: '#4a5059',
        sub1: 'Muminpappan',
        sub2: '& Hattifnattar',
      },
    ];
    const cfg = configs[variant];

    // 1. Linen hardcover base with subtle woven cloth cross-hatch
    ctx.fillStyle = cfg.cover;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(80, 70, 55, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    // 2. Top "MOOMINVALLEY PARK" header with gold floral flourishes
    ctx.fillStyle = cfg.title;
    ctx.font = 'bold 48px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOOMINVALLEY PARK', w * 0.5, 62);
    ctx.fillStyle = '#b59254';
    ctx.font = '28px Georgia, serif';
    ctx.fillText('❦', w * 0.19, 62);
    ctx.fillText('❦', w * 0.81, 62);

    // 3. Ornate Antique Bronze Top-Right & Bottom-Right Corner Plates
    const drawCorner = (cy: number, flipY: number) => {
      ctx.save();
      ctx.translate(w, cy);
      ctx.scale(1, flipY);
      ctx.fillStyle = '#5e4429';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-105, 0);
      ctx.quadraticCurveTo(-78, 28, -52, 52);
      ctx.quadraticCurveTo(-28, 78, 0, 105);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9c7a46';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    };
    drawCorner(0, 1);
    drawCorner(h, -1);

    // 4. Ornate Double-Gold Picture Frame (x: 78..938, y: 118..942)
    const fx = 78;
    const fy = 118;
    const fw = 860;
    const fh = 824;
    ctx.fillStyle = '#755326';
    ctx.fillRect(fx - 18, fy - 18, fw + 36, fh + 36);
    ctx.strokeStyle = '#d4b168';
    ctx.lineWidth = 10;
    ctx.strokeRect(fx - 10, fy - 10, fw + 20, fh + 20);
    ctx.strokeStyle = '#946d34';
    ctx.lineWidth = 4;
    ctx.strokeRect(fx - 2, fy - 2, fw + 4, fh + 4);

    // 5. Illustrated Etching Field Inside Frame
    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy, fw, fh);
    ctx.clip();

    ctx.fillStyle = cfg.etch;
    ctx.fillRect(fx, fy, fw, fh);

    // Delicate Tove Jansson woodcut / ink hatching lines
    ctx.strokeStyle =
      variant === 1 || variant === 3
        ? 'rgba(255, 252, 245, 0.58)'
        : 'rgba(255, 252, 244, 0.42)';
    ctx.lineWidth = 2.5;
    for (let y = fy + 24; y < fy + fh; y += 16) {
      ctx.beginPath();
      ctx.moveTo(fx, y);
      for (let x = fx; x <= fx + fw; x += 48) {
        ctx.lineTo(x, y + Math.sin(x * 0.02 + y * 0.05 + variant) * 4);
      }
      ctx.stroke();
    }

    if (variant === 0) {
      // Book 1 (Ref 2): Mumintrollet & Snorkfröken — forest, moon, owl, coral flower & large Moomin on right
      ctx.fillStyle = 'rgba(232, 242, 236, 0.85)';
      ctx.beginPath();
      ctx.arc(520, 325, 118, 0, Math.PI * 2);
      ctx.fill();

      // Vertical etched birch/bamboo reeds on right
      ctx.strokeStyle = 'rgba(244, 250, 246, 0.72)';
      ctx.lineWidth = 5;
      [790, 835, 882, 912].forEach((rx) => {
        ctx.beginPath();
        ctx.moveTo(rx, fy + fh);
        ctx.lineTo(rx - 8, fy + 40);
        ctx.stroke();
      });

      // Large Moomintroll silhouette on right side (Ref 2)
      ctx.fillStyle = '#c4d8ce';
      ctx.strokeStyle = '#5b8272';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(715, 735, 165, 215, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Moomin round snout facing left toward Snorkmaiden cutout
      ctx.beginPath();
      ctx.ellipse(575, 535, 98, 66, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Two upright ears
      ctx.beginPath();
      ctx.ellipse(685, 340, 22, 54, -0.15, 0, Math.PI * 2);
      ctx.ellipse(762, 346, 22, 52, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Coral-peach 5-petal flower right beside the cutout (Ref 2 signature detail!)
      const flx = 492;
      const fly = 626;
      ctx.fillStyle = '#e08963';
      ctx.strokeStyle = '#3d4f48';
      ctx.lineWidth = 3;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(flx + Math.cos(a) * 22, fly + Math.sin(a) * 22, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#f5d273';
      ctx.beginPath();
      ctx.arc(flx, fly, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny white owl flying upper-right
      ctx.fillStyle = '#f5f8f5';
      ctx.beginPath();
      ctx.ellipse(775, 195, 28, 18, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === 1) {
      // Book 2 (Ref 3): Snusmumriken & Lilla My — Little My floating under umbrella & snow cabin on LEFT
      ctx.fillStyle = '#f5efe2';
      ctx.fillRect(fx, fy, fw, fh * 0.45);

      // Etched ochre pine tree band in background
      ctx.fillStyle = '#bfa67e';
      for (let tx = fx; tx < fx + fw; tx += 22) {
        const th = 220 + ((tx * 17) % 120);
        ctx.beginPath();
        ctx.moveTo(tx, fy + fh);
        ctx.lineTo(tx + 11, fy + fh - th);
        ctx.lineTo(tx + 22, fy + fh);
        ctx.closePath();
        ctx.fill();
      }

      // Scalloped Umbrella + Little My silhouette on upper-left (Ref 3)
      ctx.fillStyle = '#dfd0b8';
      ctx.strokeStyle = '#6e573b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(335, 430, 148, Math.PI * 1.05, Math.PI * -0.05, false);
      ctx.quadraticCurveTo(420, 405, 365, 438);
      ctx.quadraticCurveTo(315, 405, 260, 438);
      ctx.quadraticCurveTo(215, 405, 188, 425);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Umbrella handle & Little My silhouette hanging below
      ctx.beginPath();
      ctx.moveTo(335, 430);
      ctx.lineTo(312, 540);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(348, 565, 58, 72, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cozy Snow-Roofed Cabin on lower-left (Ref 3)
      ctx.fillStyle = '#f8f5ec';
      ctx.strokeStyle = '#9e8868';
      ctx.lineWidth = 4;
      ctx.fillRect(195, 755, 295, 148);
      ctx.strokeRect(195, 755, 295, 148);
      ctx.beginPath();
      ctx.moveTo(168, 762);
      ctx.lineTo(342, 650);
      ctx.lineTo(516, 762);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cabin door & windows
      ctx.strokeRect(318, 815, 48, 88);
      ctx.strokeRect(230, 815, 58, 44);
      ctx.strokeRect(398, 815, 58, 44);
    } else if (variant === 2) {
      // Book 3 (Ref 4): Muminmamman & Tofslan・Vifslan — crescent moon, tower, handbag & Thingumy/Bob on LEFT
      // Full white moon upper-left
      ctx.fillStyle = '#faf4f4';
      ctx.beginPath();
      ctx.arc(325, 318, 28, 0, Math.PI * 2);
      ctx.fill();

      // Moominhouse spire tower etched on left
      ctx.fillStyle = '#855866';
      ctx.strokeStyle = 'rgba(255,245,245,0.6)';
      ctx.lineWidth = 3;
      ctx.fillRect(228, 520, 62, 220);
      ctx.beginPath();
      ctx.moveTo(216, 520);
      ctx.lineTo(259, 415);
      ctx.lineTo(302, 520);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Moominmamma's handbag hanging left of center cutout (Ref 4)
      ctx.fillStyle = '#d9b8c1';
      ctx.strokeStyle = '#734a56';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(285, 610, 148, 138, 34);
      ctx.fill();
      ctx.stroke();

      // Thingumy & Bob silhouettes at bottom-left (Ref 4)
      ctx.fillStyle = '#e5ccd2';
      ctx.beginPath();
      ctx.ellipse(158, 865, 56, 78, -0.1, 0, Math.PI * 2);
      ctx.ellipse(275, 872, 56, 74, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Book 4 (Ref 5): Muminpappan & Hattifnattar — rocky lighthouse island & 3 Hattifatteners on RIGHT
      ctx.fillStyle = '#e8eaed';
      ctx.fillRect(fx, fy + fh * 0.35, fw, fh * 0.65);

      // Rocky island + tall lighthouse in right-center (Ref 5)
      ctx.fillStyle = '#d2d5da';
      ctx.strokeStyle = '#7b828c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(715, 695, 165, 95, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#eef0f2';
      ctx.fillRect(692, 365, 48, 240);
      ctx.strokeRect(692, 365, 48, 240);
      ctx.beginPath();
      ctx.arc(716, 365, 26, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      // 3 Hattifatteners rising at bottom-right (Ref 5)
      ctx.fillStyle = '#c8ccd2';
      ctx.strokeStyle = '#6e747d';
      ctx.lineWidth = 6;
      [615, 725, 835].forEach((hx, i) => {
        const hh = i === 1 ? 245 : 205;
        ctx.beginPath();
        ctx.roundRect(hx - 32, fy + fh - hh, 64, hh + 10, 32);
        ctx.fill();
        ctx.stroke();
      });
    }

    // 6. Swedish cursive character title inside top of frame
    ctx.font = 'italic bold 44px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = variant === 1 || variant === 3 ? '#7c6a52' : '#fffdf8';
    ctx.strokeStyle = variant === 1 || variant === 3 ? 'rgba(255,255,255,0.6)' : 'rgba(60,55,50,0.45)';
    ctx.lineWidth = 5;
    const tx1 = variant === 3 ? 470 : 120;
    const tx2 = variant === 3 ? 550 : 250;
    ctx.strokeText(cfg.sub1, tx1, 188);
    ctx.fillText(cfg.sub1, tx1, 188);
    ctx.strokeText(cfg.sub2, tx2, 246);
    ctx.fillText(cfg.sub2, tx2, 246);

    ctx.restore();
  });
}

/** Inkwell Monument Front Rounded-Hexagon Plaque Texture (Ref 1) */
export function getInkwellPlaqueTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('inkwell-plaque-v2', 320, 224, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    // Outer rounded-hexagon white shield
    const drawHex = (pad: number) => {
      ctx.beginPath();
      ctx.moveTo(w * 0.24, pad);
      ctx.lineTo(w * 0.76, pad);
      ctx.quadraticCurveTo(w - pad, h * 0.22, w - pad, h * 0.5);
      ctx.quadraticCurveTo(w - pad, h * 0.78, w * 0.76, h - pad);
      ctx.lineTo(w * 0.24, h - pad);
      ctx.quadraticCurveTo(pad, h * 0.78, pad, h * 0.5);
      ctx.quadraticCurveTo(pad, h * 0.22, w * 0.24, pad);
      ctx.closePath();
    };

    ctx.fillStyle = '#fbfaf5';
    drawHex(4);
    ctx.fill();

    ctx.strokeStyle = '#154e8a';
    ctx.lineWidth = 6;
    drawHex(18);
    ctx.stroke();

    ctx.fillStyle = '#154e8a';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MOOMIN', w / 2, 74);
    ctx.fillText('VALLEY', w / 2, 118);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('— PARK —', w / 2, 162);
  });
}

/** Emma's Theatre Red Curtain Drape with Teal-Green Botanical Vine Print (Ref 6) */
export function getEmmaTheatreDrapeTexture(): THREE.CanvasTexture {
  return getOrCreateTexture(
    'emma-drape-floral',
    512,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#d92d27';
      ctx.fillRect(0, 0, w, h);

      // Subtle vertical fabric pleats
      for (let x = 0; x < w; x += 24) {
        ctx.fillStyle = x % 48 === 0 ? 'rgba(130, 14, 14, 0.16)' : 'rgba(255, 130, 110, 0.08)';
        ctx.fillRect(x, 0, 12, h);
      }

      // Teal-green hand-painted botanical vines & leaves (Ref 6)
      ctx.strokeStyle = '#1b7a62';
      ctx.fillStyle = '#1b7a62';
      ctx.lineWidth = 3.5;
      for (let v = 0; v < 4; v++) {
        const startX = 40 + v * 130;
        ctx.beginPath();
        ctx.moveTo(startX, 14);
        ctx.bezierCurveTo(startX + 40, h * 0.38, startX - 30, h * 0.7, startX + 26, h - 16);
        ctx.stroke();

        for (let l = 0; l < 7; l++) {
          const t = (l + 1) / 8;
          const lx = startX + Math.sin(t * Math.PI * 2) * 26;
          const ly = 18 + t * (h - 36);
          ctx.beginPath();
          ctx.ellipse(
            lx + (l % 2 === 0 ? 12 : -12),
            ly,
            13,
            5.5,
            l % 2 === 0 ? 0.55 : -0.55,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    },
    [2, 1]
  );
}

/** Emma's Theatre Painted Storybook Valley Stage Backdrop (Ref 6) */
export function getEmmaStageBackdropTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('emma-stage-backdrop', 512, 256, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#c6d9e8');
    sky.addColorStop(0.55, '#f2e0be');
    sky.addColorStop(1, '#c8b38c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Painted mountains
    ctx.fillStyle = '#7e8da3';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.lineTo(120, h * 0.28);
    ctx.lineTo(240, h * 0.58);
    ctx.lineTo(350, h * 0.22);
    ctx.lineTo(w, h * 0.65);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Warm autumn/storybook hills & valley trees
    ctx.fillStyle = '#9aa876';
    ctx.beginPath();
    ctx.ellipse(w * 0.25, h * 0.85, 220, 68, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.78, h * 0.86, 200, 74, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny Moominhouse silhouette in valley center
    ctx.fillStyle = '#4a6e9b';
    ctx.fillRect(w * 0.48, h * 0.55, 24, 52);
    ctx.fillStyle = '#c4523f';
    ctx.beginPath();
    ctx.moveTo(w * 0.47, h * 0.55);
    ctx.lineTo(w * 0.504, h * 0.42);
    ctx.lineTo(w * 0.538, h * 0.55);
    ctx.closePath();
    ctx.fill();
  });
}

/** Kokemus Modernist Patchwork Grey-Taupe Vertical Panel Facade (Ref 7) */
export function getKokemusFacadeTexture(): THREE.CanvasTexture {
  return getOrCreateTexture(
    'kokemus-facade-v1',
    512,
    256,
    (ctx, w, h) => {
      const palette = ['#8e8b8d', '#a6a19e', '#747277', '#b7b0aa', '#68676e', '#999597'];
      const cols = 16;
      const rows = 4;
      const cw = w / cols;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = palette[(r * 5 + c * 3 + ((r * c) % 4)) % palette.length];
          ctx.fillRect(c * cw, r * rh, cw + 0.5, rh + 0.5);
        }
      }
      ctx.strokeStyle = 'rgba(245, 242, 236, 0.16)';
      ctx.lineWidth = 1;
      for (let c = 1; c < cols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cw, 0);
        ctx.lineTo(c * cw, h);
        ctx.stroke();
      }
    },
    [2, 1]
  );
}

/** Moominhouse Bright Sky-Azure Vertical Wood Plank Siding (Ref 8) */
export function getMoominhousePlankTexture(): THREE.CanvasTexture {
  return getOrCreateTexture(
    'moominhouse-blue-planks',
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#2d89c8';
      ctx.fillRect(0, 0, w, h);
      const planks = 16;
      const pw = w / planks;
      for (let i = 0; i < planks; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(12,48,84,0.06)';
        ctx.fillRect(i * pw, 0, pw, h);
        ctx.strokeStyle = 'rgba(16, 56, 94, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(i * pw, 0);
        ctx.lineTo(i * pw, h);
        ctx.stroke();
      }
    },
    [4, 2]
  );
}

/** Flowing Stream Water Texture for Moominhouse Front Bridge (Ref 9) */
export function getFlowingStreamTexture(): THREE.CanvasTexture {
  return getOrCreateTexture(
    'moomin-stream-water-v2',
    256,
    256,
    (ctx, w, h) => {
      // Neutral luminance base so material.color tints identically to Lake Miyazawa's dynamic waterColor
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#dfe8ec');
      grad.addColorStop(0.5, '#f6fafc');
      grad.addColorStop(1, '#dfe8ec');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Gentle flowing white ripple streaks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 24; i++) {
        const x = (i * 37) % w;
        const y = (i * 23) % h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 22, y - 5, x + 46, y + 2);
        ctx.stroke();
      }
    },
    [5, 1]
  );
}

/** Lighthouse Interior Moominmamma Hand-Painted Blue Roses & Furniture Mural (Ref 12) */
export function getLighthouseMuralTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('lighthouse-mural-v1', 512, 384, (ctx, w, h) => {
    // Warm aged off-white stucco plaster
    ctx.fillStyle = '#ece9e0';
    ctx.fillRect(0, 0, w, h);

    // Soft plaster shading
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, 'rgba(255, 253, 246, 0.3)');
    grad.addColorStop(1, 'rgba(165, 158, 145, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Hand-drawn chair & table with blue lamp on the left-center (Ref 12)
    ctx.strokeStyle = '#5c4b3a';
    ctx.lineWidth = 3;
    // Small oval-back chair
    ctx.beginPath();
    ctx.ellipse(175, 225, 18, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(158, 247, 34, 14);
    ctx.beginPath();
    ctx.moveTo(162, 261);
    ctx.lineTo(158, 290);
    ctx.moveTo(188, 261);
    ctx.lineTo(192, 290);
    ctx.stroke();

    // Small side table + blue lamp
    ctx.strokeRect(218, 215, 42, 10);
    ctx.beginPath();
    ctx.moveTo(239, 225);
    ctx.lineTo(239, 268);
    ctx.moveTo(222, 268);
    ctx.lineTo(256, 268);
    ctx.stroke();
    ctx.fillStyle = '#7bb0d6';
    ctx.strokeStyle = '#2d5c88';
    ctx.beginPath();
    ctx.moveTo(224, 198);
    ctx.lineTo(239, 174);
    ctx.lineTo(254, 198);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(239, 198);
    ctx.lineTo(239, 215);
    ctx.stroke();

    // Iconic Moominmamma Blue Roses & Green Leaves (right-center, Ref 12)
    const roses: Array<[number, number, number]> = [
      [340, 175, 24],
      [338, 228, 21],
      [368, 250, 18],
    ];
    // Leaves first
    ctx.fillStyle = '#2c8a57';
    ctx.strokeStyle = '#1b5937';
    ctx.lineWidth = 2;
    const leaves: Array<[number, number, number]> = [
      [304, 168, -0.5],
      [310, 215, -0.3],
      [368, 192, 0.5],
      [345, 276, 0.8],
      [316, 254, -0.7],
    ];
    leaves.forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Layered blue rose petals
    roses.forEach(([rx, ry, r]) => {
      ctx.fillStyle = '#2b78c2';
      ctx.strokeStyle = '#16467a';
      ctx.lineWidth = 2;
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(rx + Math.cos(a) * r * 0.48, ry + Math.sin(a) * r * 0.48, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#4e9ae0';
      ctx.beginPath();
      ctx.arc(rx, ry, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  });
}

/** Metsä Village Market Hall Warm Wood Center Gable with White Logo (Ref photo) */
export function getMetsaMarketSignTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('metsa-market-sign-v1', 512, 320, (ctx, w, h) => {
    // Warm cedar vertical plank background
    ctx.fillStyle = '#6b4a30';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = x % 48 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(x, 0, 12, h);
      ctx.strokeStyle = 'rgba(35,20,10,0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Minimalist white Nordic pine tree + house icon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Pine tree on left
    ctx.beginPath();
    ctx.moveTo(222, 66);
    ctx.lineTo(222, 132);
    ctx.moveTo(222, 72);
    ctx.lineTo(202, 92);
    ctx.moveTo(222, 72);
    ctx.lineTo(242, 92);
    ctx.moveTo(222, 92);
    ctx.lineTo(198, 114);
    ctx.moveTo(222, 92);
    ctx.lineTo(246, 114);
    ctx.stroke();
    // Little Nordic house on right
    ctx.beginPath();
    ctx.moveTo(260, 96);
    ctx.lineTo(286, 70);
    ctx.lineTo(312, 96);
    ctx.lineTo(312, 132);
    ctx.lineTo(260, 132);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(277, 102, 18, 16);

    // "metsä village." typography
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('metsä', w / 2, 186);
    ctx.fillText('village.', w / 2, 232);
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
