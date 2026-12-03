import * as THREE from 'three';
import type { GreetCharacterId } from '@/lib/greetSchedule';

const charTexCache = new Map<GreetCharacterId, THREE.CanvasTexture>();

function makeCanvasTexture(
  id: GreetCharacterId,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const cached = charTexCache.get(id);
  if (cached) return cached;

  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  charTexCache.set(id, tex);
  return tex;
}

/**
 * Shared classic Tove Jansson Moomin family silhouette renderer
 * (faithful to the attached Moomin character poster: seamless snout, pear belly,
 *  pointed ears, fuzzy-tuft tail, expressive oval eyes, clean dark ink linework).
 */
function drawBaseMoominBody(
  ctx: CanvasRenderingContext2D,
  options: {
    showEars?: boolean;
    eyelashes?: boolean;
    gentleEyes?: boolean;
    waveLeft?: boolean;
  } = {}
) {
  const { showEars = true, eyelashes = false, gentleEyes = false, waveLeft = false } = options;
  const ink = '#232c2f';

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Tail with classic fuzzy brush tuft (right/back side)
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(324, 520);
  ctx.quadraticCurveTo(388, 560, 424, 540);
  ctx.stroke();

  // Fuzzy tail tuft
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(438, 530, 26, 15, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 3.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(426, 535);
    ctx.lineTo(458 + i * 2, 522 + i * 7);
    ctx.stroke();
  }

  // Ears (hidden when wearing Moominpappa's top hat)
  if (showEars) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;

    // Left ear
    ctx.beginPath();
    ctx.moveTo(206, 156);
    ctx.quadraticCurveTo(188, 92, 224, 88);
    ctx.quadraticCurveTo(240, 114, 238, 152);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right ear
    ctx.beginPath();
    ctx.moveTo(256, 148);
    ctx.quadraticCurveTo(266, 86, 296, 98);
    ctx.quadraticCurveTo(298, 130, 282, 162);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Main pear-shaped body + legs + seamless large rounded snout
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7;
  ctx.beginPath();
  // Top of head
  ctx.moveTo(208, 154);
  ctx.quadraticCurveTo(252, 136, 292, 164);
  // Right cheek & neck curving into plump belly
  ctx.bezierCurveTo(322, 198, 326, 275, 344, 345);
  ctx.bezierCurveTo(372, 430, 366, 538, 312, 576);
  // Right foot
  ctx.lineTo(316, 608);
  ctx.quadraticCurveTo(286, 616, 266, 604);
  ctx.lineTo(262, 578);
  // Between feet
  ctx.quadraticCurveTo(242, 582, 220, 578);
  // Left foot
  ctx.lineTo(214, 604);
  ctx.quadraticCurveTo(182, 616, 160, 604);
  ctx.lineTo(168, 566);
  // Left plump belly curving up to neck
  ctx.bezierCurveTo(128, 518, 136, 412, 174, 332);
  ctx.quadraticCurveTo(184, 304, 184, 286);
  // Iconic big smooth Moomin snout extending left
  ctx.bezierCurveTo(116, 292, 78, 256, 82, 212);
  ctx.bezierCurveTo(86, 162, 142, 142, 208, 154);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle soft belly shadow for storybook depth
  ctx.fillStyle = 'rgba(205, 218, 224, 0.28)';
  ctx.beginPath();
  ctx.ellipse(298, 465, 36, 82, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.5;
  if (waveLeft) {
    // Raised welcoming left paw
    ctx.beginPath();
    ctx.moveTo(164, 355);
    ctx.quadraticCurveTo(106, 338, 92, 294);
    ctx.quadraticCurveTo(112, 272, 134, 298);
    ctx.quadraticCurveTo(148, 318, 182, 326);
    ctx.fill();
    ctx.stroke();
  } else {
    // Gentle resting left arm
    ctx.beginPath();
    ctx.moveTo(162, 344);
    ctx.quadraticCurveTo(122, 398, 148, 434);
    ctx.quadraticCurveTo(174, 444, 192, 408);
    ctx.fill();
    ctx.stroke();
  }

  // Right paw
  ctx.beginPath();
  ctx.moveTo(334, 348);
  ctx.quadraticCurveTo(378, 392, 352, 434);
  ctx.quadraticCurveTo(324, 442, 310, 404);
  ctx.fill();
  ctx.stroke();

  // Eyes (positioned right above snout ridge, authentic Tove Jansson style)
  if (gentleEyes) {
    // Moominmamma's warm gentle closed-arc eyes
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(198, 196, 11, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(236, 194, 11, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    for (const [ex, ey] of [
      [196, 192],
      [234, 190],
    ]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 11, 15, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(ex - 2, ey + 1, 5.5, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny white eye glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 4, ey - 2, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Delicate brow line
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - 8, ey - 21);
      ctx.quadraticCurveTo(ex, ey - 25, ex + 8, ey - 20);
      ctx.stroke();

      // Snorkmaiden's signature eyelashes
      if (eyelashes) {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ex + 8, ey - 9);
        ctx.lineTo(ex + 17, ey - 14);
        ctx.moveTo(ex + 10, ey - 3);
        ctx.lineTo(ex + 19, ey - 6);
        ctx.stroke();
      }
    }
  }
}

export function getCharacterStandeeTexture(
  id: GreetCharacterId
): THREE.CanvasTexture {
  switch (id) {
    case 'moomintroll':
      return makeCanvasTexture(id, (ctx) => {
        drawBaseMoominBody(ctx, { showEars: true, waveLeft: true });
      });

    case 'snorkmaiden':
      return makeCanvasTexture(id, (ctx) => {
        drawBaseMoominBody(ctx, {
          showEars: true,
          eyelashes: true,
          waveLeft: true,
        });
        const ink = '#232c2f';
        // Iconic fluffy golden-yellow bangs on forehead (Ref Poster Row 1 Col 2)
        ctx.fillStyle = '#f5d451';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(192, 156);
        ctx.quadraticCurveTo(186, 122, 212, 128);
        ctx.quadraticCurveTo(222, 110, 240, 126);
        ctx.quadraticCurveTo(260, 114, 264, 144);
        ctx.quadraticCurveTo(234, 164, 192, 156);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Golden anklet ring on left ankle
        ctx.strokeStyle = '#e8b931';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.ellipse(186, 582, 26, 9, 0.08, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

    case 'moominpappa':
      return makeCanvasTexture(id, (ctx) => {
        drawBaseMoominBody(ctx, { showEars: false, waveLeft: true });
        const ink = '#1e2428';

        // Iconic tall black top hat with white ribbon band (Ref Poster Row 1 Col 3)
        ctx.fillStyle = '#20262b';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 6;
        // Hat crown
        ctx.beginPath();
        ctx.moveTo(192, 150);
        ctx.lineTo(184, 48);
        ctx.quadraticCurveTo(246, 36, 306, 48);
        ctx.lineTo(298, 150);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp white ribbon band
        ctx.fillStyle = '#faf8f2';
        ctx.fillRect(190, 124, 110, 18);

        // Hat brim
        ctx.fillStyle = '#20262b';
        ctx.beginPath();
        ctx.ellipse(246, 150, 86, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Curved dark walking cane in right paw
        ctx.strokeStyle = '#3b2b20';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(362, 420);
        ctx.quadraticCurveTo(378, 392, 396, 412);
        ctx.lineTo(396, 608);
        ctx.stroke();
      });

    case 'moominmamma':
      return makeCanvasTexture(id, (ctx) => {
        drawBaseMoominBody(ctx, { showEars: true, gentleEyes: true });
        const ink = '#232c2f';

        // Iconic red-and-white vertical striped apron (Ref Poster Row 1 Col 4)
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(164, 382);
        ctx.quadraticCurveTo(248, 396, 334, 382);
        ctx.quadraticCurveTo(350, 495, 326, 566);
        ctx.quadraticCurveTo(248, 586, 168, 564);
        ctx.quadraticCurveTo(148, 488, 164, 382);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.clip();

        // Vertical crimson stripes
        ctx.fillStyle = '#cf4d3d';
        for (let sx = 152; sx < 355; sx += 28) {
          ctx.fillRect(sx, 375, 13, 215);
        }
        ctx.restore();

        // Apron outline & waist tie
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(164, 382);
        ctx.quadraticCurveTo(248, 396, 334, 382);
        ctx.quadraticCurveTo(350, 495, 326, 566);
        ctx.quadraticCurveTo(248, 586, 168, 564);
        ctx.quadraticCurveTo(148, 488, 164, 382);
        ctx.closePath();
        ctx.stroke();

        // Iconic black clasp handbag hanging on right arm
        ctx.strokeStyle = ink;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(368, 444, 24, Math.PI, 0);
        ctx.stroke();

        ctx.fillStyle = '#20262b';
        ctx.beginPath();
        ctx.moveTo(334, 446);
        ctx.lineTo(404, 446);
        ctx.lineTo(414, 524);
        ctx.quadraticCurveTo(368, 536, 324, 524);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Brass clasp
        ctx.fillStyle = '#e8c35a';
        ctx.fillRect(360, 441, 16, 10);
      });

    case 'little-my':
      return makeCanvasTexture(id, (ctx) => {
        const ink = '#232c2f';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // Petite boots
        ctx.fillStyle = '#23292e';
        ctx.strokeStyle = ink;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(216, 584, 26, 16, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(294, 584, 26, 16, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Coral-red flared dress (Ref Poster Row 2 Col 1)
        ctx.fillStyle = '#d94d3b';
        ctx.beginPath();
        ctx.moveTo(216, 366);
        ctx.lineTo(296, 366);
        ctx.lineTo(362, 558);
        ctx.quadraticCurveTo(256, 582, 150, 558);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Ruffled red collar & cuffs
        ctx.fillStyle = '#f28779';
        ctx.beginPath();
        ctx.ellipse(234, 376, 22, 11, 0.2, 0, Math.PI * 2);
        ctx.ellipse(278, 376, 22, 11, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Arms on hips (sassy Little My pose!)
        ctx.strokeStyle = ink;
        ctx.lineWidth = 7;
        ctx.fillStyle = '#d94d3b';
        ctx.beginPath();
        ctx.moveTo(212, 386);
        ctx.quadraticCurveTo(148, 424, 178, 464);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(300, 386);
        ctx.quadraticCurveTo(364, 424, 334, 464);
        ctx.stroke();

        // Warm brown hair base + iconic tall onion bun
        ctx.fillStyle = '#a85a32';
        ctx.beginPath();
        ctx.ellipse(256, 264, 86, 78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Onion bun on top
        ctx.beginPath();
        ctx.moveTo(234, 198);
        ctx.quadraticCurveTo(220, 128, 256, 98);
        ctx.quadraticCurveTo(294, 128, 278, 198);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Hair tie ribbon
        ctx.fillStyle = '#232c2f';
        ctx.fillRect(236, 186, 40, 11);

        // Round fair face
        ctx.fillStyle = '#fff5e6';
        ctx.beginPath();
        ctx.ellipse(256, 294, 78, 66, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Hair strands sweeping across forehead
        ctx.fillStyle = '#a85a32';
        ctx.beginPath();
        ctx.moveTo(182, 278);
        ctx.quadraticCurveTo(256, 212, 330, 278);
        ctx.quadraticCurveTo(292, 248, 256, 256);
        ctx.quadraticCurveTo(220, 248, 182, 278);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Determined sharp brows, bright eyes & mischievous grin
        for (const [ex, dir] of [
          [224, 1],
          [288, -1],
        ]) {
          ctx.fillStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(ex, 294, 15, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(ex, 294, 5.5, 0, Math.PI * 2);
          ctx.fill();

          // Fierce slanted eyebrow
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(ex - dir * 18, 274);
          ctx.lineTo(ex + dir * 16, 282);
          ctx.stroke();
        }
        // Mischievous smirk
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(234, 332);
        ctx.quadraticCurveTo(258, 344, 282, 326);
        ctx.stroke();
      });

    case 'hattifatteners':
      return makeCanvasTexture(id, (ctx) => {
        const ink = '#232c2f';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // Group of 5 swaying ghostly-white Hattifatteners (Ref Poster Row 3 Col 1)
        const group = [
          { x: 112, topY: 252, w: 38 },
          { x: 184, topY: 184, w: 42 },
          { x: 256, topY: 138, w: 46 },
          { x: 332, topY: 196, w: 42 },
          { x: 404, topY: 260, w: 38 },
        ];

        for (const h of group) {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = ink;
          ctx.lineWidth = 5.5;

          // Little waving side fingers/arms
          ctx.beginPath();
          ctx.moveTo(h.x - h.w * 0.85, h.topY + 128);
          ctx.lineTo(h.x - h.w * 1.45, h.topY + 104);
          ctx.moveTo(h.x + h.w * 0.85, h.topY + 128);
          ctx.lineTo(h.x + h.w * 1.45, h.topY + 104);
          ctx.stroke();

          // Tall slender rounded body
          ctx.beginPath();
          ctx.moveTo(h.x - h.w, 600);
          ctx.lineTo(h.x - h.w * 0.9, h.topY + h.w);
          ctx.arc(h.x, h.topY + h.w, h.w * 0.9, Math.PI, 0, false);
          ctx.lineTo(h.x + h.w, 600);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Iconic big round eyes
          for (const ex of [h.x - h.w * 0.34, h.x + h.w * 0.34]) {
            ctx.fillStyle = '#ffffff';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.arc(ex, h.topY + h.w + 18, 9.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#e8c34a';
            ctx.beginPath();
            ctx.arc(ex, h.topY + h.w + 18, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = ink;
            ctx.beginPath();
            ctx.arc(ex, h.topY + h.w + 18, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
  }
}
