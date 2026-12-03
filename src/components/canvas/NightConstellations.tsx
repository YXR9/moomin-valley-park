'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { usePlayerStore } from '@/store/usePlayerStore';

interface ConstellationDef {
  id: string;
  name: string;
  /** Azimuth in degrees around sky dome (0 = North/-Z, 90 = East/+X, 180 = South/+Z, -90 = West/-X) */
  azimuthDeg: number;
  /** Elevation in degrees above horizon */
  elevationDeg: number;
  /** Visual angular size on the sky dome */
  scale: number;
  /** Polyline strokes in normalized 2D coordinates [-1..1, -1..1] */
  strokes: Array<Array<[number, number]>>;
}

/**
 * 12 Iconic Moomin Character Constellations crafted from the official character sheets
 */
const CHARACTER_CONSTELLATIONS: ConstellationDef[] = [
  {
    id: 'moomintroll',
    name: 'Moomintroll',
    azimuthDeg: -8,
    elevationDeg: 38,
    scale: 24,
    strokes: [
      // Head, ears & iconic rounded snout
      [
        [-0.25, 0.55],
        [-0.32, 0.92],
        [-0.14, 0.68],
        [-0.02, 0.94],
        [0.06, 0.62],
        [0.42, 0.52],
        [0.64, 0.34],
        [0.54, 0.12],
        [0.24, 0.1],
      ],
      // Plump body & feet
      [
        [-0.25, 0.55],
        [-0.44, 0.05],
        [-0.5, -0.45],
        [-0.28, -0.78],
        [0.32, -0.78],
        [0.52, -0.42],
        [0.42, 0.1],
      ],
      // Tail with tuft
      [
        [-0.48, -0.52],
        [-0.78, -0.72],
        [-0.92, -0.62],
      ],
      // Eye star
      [
        [0.14, 0.44],
        [0.22, 0.44],
      ],
    ],
  },
  {
    id: 'moominpappa',
    name: 'Moominpappa',
    azimuthDeg: 28,
    elevationDeg: 40,
    scale: 24,
    strokes: [
      // Signature tall top hat
      [
        [-0.38, 0.64],
        [0.36, 0.64],
      ],
      [
        [-0.24, 0.64],
        [-0.28, 1.05],
        [0.26, 1.05],
        [0.22, 0.64],
      ],
      // Snout & body
      [
        [-0.2, 0.62],
        [-0.58, 0.46],
        [-0.54, 0.24],
        [-0.24, 0.18],
        [-0.4, -0.35],
        [-0.24, -0.78],
        [0.28, -0.78],
        [0.4, -0.25],
        [0.22, 0.58],
      ],
      // Walking cane
      [
        [-0.64, -0.02],
        [-0.54, 0.08],
        [-0.48, -0.02],
        [-0.6, -0.78],
      ],
      // Tail
      [
        [0.38, -0.48],
        [0.72, -0.68],
        [0.86, -0.54],
      ],
    ],
  },
  {
    id: 'moominmamma',
    name: 'Moominmamma',
    azimuthDeg: -42,
    elevationDeg: 42,
    scale: 23,
    strokes: [
      // Ears, snout & gentle head
      [
        [-0.18, 0.6],
        [-0.12, 0.94],
        [0.02, 0.7],
        [0.14, 0.92],
        [0.16, 0.62],
        [0.52, 0.42],
        [0.48, 0.2],
        [0.2, 0.15],
      ],
      // Body & apron
      [
        [-0.18, 0.6],
        [-0.44, 0.02],
        [-0.52, -0.68],
        [0.44, -0.68],
        [0.36, 0.12],
      ],
      // Iconic black handbag
      [
        [-0.16, -0.18],
        [-0.02, -0.02],
        [0.12, -0.18],
      ],
      [
        [-0.24, -0.18],
        [0.18, -0.18],
        [0.24, -0.58],
        [-0.3, -0.58],
        [-0.24, -0.18],
      ],
    ],
  },
  {
    id: 'snorkmaiden',
    name: 'Snorkmaiden',
    azimuthDeg: -74,
    elevationDeg: 38,
    scale: 22,
    strokes: [
      // Crown & fluffy forehead bangs
      [
        [-0.08, 0.68],
        [0.02, 0.92],
        [0.16, 0.78],
        [0.32, 0.88],
        [0.26, 0.6],
      ],
      // Snout facing left
      [
        [-0.08, 0.68],
        [-0.56, 0.44],
        [-0.54, 0.18],
        [-0.18, 0.12],
      ],
      // Seated body
      [
        [-0.18, 0.12],
        [-0.36, -0.45],
        [-0.14, -0.78],
        [0.38, -0.75],
        [0.44, -0.15],
        [0.26, 0.6],
      ],
    ],
  },
  {
    id: 'snufkin',
    name: 'Snufkin',
    azimuthDeg: 64,
    elevationDeg: 40,
    scale: 25,
    strokes: [
      // Wide-brimmed pointed hat
      [
        [-0.56, 0.48],
        [0.54, 0.48],
      ],
      [
        [-0.32, 0.48],
        [0.0, 1.04],
        [0.32, 0.48],
      ],
      // Flowing cloak
      [
        [-0.2, 0.36],
        [-0.44, -0.58],
        [0.42, -0.58],
        [0.2, 0.36],
      ],
      // Boots
      [
        [-0.14, -0.58],
        [-0.14, -0.88],
      ],
      [
        [0.16, -0.58],
        [0.16, -0.88],
      ],
      // Fishing rod
      [
        [-0.48, -0.4],
        [-0.64, 0.92],
        [-0.84, 0.12],
      ],
    ],
  },
  {
    id: 'little-my',
    name: 'Little My',
    azimuthDeg: 98,
    elevationDeg: 44,
    scale: 20,
    strokes: [
      // Iconic onion-bun hair
      [
        [-0.1, 0.62],
        [-0.14, 0.88],
        [0.0, 1.02],
        [0.14, 0.88],
        [0.1, 0.62],
      ],
      // Round determined face
      [
        [-0.1, 0.62],
        [-0.34, 0.44],
        [-0.28, 0.16],
        [0.0, 0.08],
        [0.28, 0.16],
        [0.34, 0.44],
        [0.1, 0.62],
      ],
      // Triangular flared dress
      [
        [-0.14, 0.06],
        [-0.48, -0.68],
        [0.48, -0.68],
        [0.14, 0.06],
      ],
      // Little boots
      [
        [-0.16, -0.68],
        [-0.22, -0.9],
      ],
      [
        [0.16, -0.68],
        [0.22, -0.9],
      ],
    ],
  },
  {
    id: 'sniff',
    name: 'Sniff',
    azimuthDeg: 132,
    elevationDeg: 38,
    scale: 23,
    strokes: [
      // Giant pointed ears
      [
        [-0.18, 0.56],
        [-0.52, 0.98],
        [-0.02, 0.72],
        [0.14, 0.94],
        [0.18, 0.62],
      ],
      // Long pointed snout
      [
        [0.18, 0.62],
        [0.68, 0.54],
        [0.24, 0.3],
      ],
      // Seated slender body & long tail
      [
        [-0.18, 0.56],
        [-0.42, -0.15],
        [-0.44, -0.72],
        [0.38, -0.72],
        [0.24, 0.3],
      ],
      [
        [-0.44, -0.58],
        [-0.86, -0.78],
      ],
    ],
  },
  {
    id: 'hattifatteners',
    name: 'Hattifatteners',
    azimuthDeg: 165,
    elevationDeg: 40,
    scale: 23,
    strokes: [
      // Left Hattifattener
      [
        [-0.64, -0.68],
        [-0.66, 0.25],
        [-0.52, 0.45],
        [-0.38, 0.25],
        [-0.4, -0.68],
      ],
      // Center tall Hattifattener
      [
        [-0.16, -0.72],
        [-0.18, 0.52],
        [0.0, 0.78],
        [0.18, 0.52],
        [0.16, -0.72],
      ],
      // Right Hattifattener
      [
        [0.4, -0.68],
        [0.38, 0.32],
        [0.54, 0.54],
        [0.68, 0.32],
        [0.64, -0.68],
      ],
      // Little waving arms
      [
        [-0.18, 0.14],
        [-0.34, 0.24],
      ],
      [
        [0.18, 0.14],
        [0.34, 0.24],
      ],
    ],
  },
  {
    id: 'fillyjonk',
    name: 'Fillyjonk',
    azimuthDeg: -162,
    elevationDeg: 38,
    scale: 22,
    strokes: [
      // Pointed bonnet cap
      [
        [-0.12, 0.68],
        [0.02, 1.04],
        [0.16, 0.68],
      ],
      // Long pointed nose
      [
        [0.16, 0.68],
        [0.54, 0.62],
        [0.14, 0.44],
      ],
      // Tall slender silhouette
      [
        [-0.12, 0.68],
        [-0.24, -0.18],
        [-0.22, -0.82],
        [0.34, -0.82],
        [0.24, -0.18],
        [0.14, 0.44],
      ],
    ],
  },
  {
    id: 'the-groke',
    name: 'The Groke',
    azimuthDeg: -130,
    elevationDeg: 38,
    scale: 24,
    strokes: [
      // Unmistakable wide bell silhouette & snout
      [
        [-0.58, -0.75],
        [-0.54, 0.05],
        [-0.74, 0.22],
        [-0.34, 0.52],
        [-0.14, 0.88],
        [0.16, 0.88],
        [0.44, 0.42],
        [0.64, -0.18],
        [0.62, -0.75],
        [-0.58, -0.75],
      ],
      // Glowing eyes
      [
        [-0.14, 0.56],
        [0.08, 0.56],
      ],
    ],
  },
  {
    id: 'stinky',
    name: 'Stinky',
    azimuthDeg: -102,
    elevationDeg: 44,
    scale: 19,
    strokes: [
      // Fuzzy oval body
      [
        [0.0, 0.64],
        [0.44, 0.42],
        [0.52, -0.1],
        [0.32, -0.58],
        [-0.32, -0.58],
        [-0.52, -0.1],
        [-0.44, 0.42],
        [0.0, 0.64],
      ],
      // Two mischievous antennae
      [
        [-0.22, 0.56],
        [-0.38, 0.92],
      ],
      [
        [0.22, 0.56],
        [0.38, 0.92],
      ],
      // Little legs
      [
        [-0.18, -0.58],
        [-0.24, -0.88],
      ],
      [
        [0.18, -0.58],
        [0.24, -0.88],
      ],
    ],
  },
  {
    id: 'moominhouse-star',
    name: 'Moominhouse',
    azimuthDeg: 10,
    elevationDeg: 66,
    scale: 21,
    strokes: [
      // Conical roof & spire
      [
        [0.0, 1.05],
        [0.0, 0.82],
      ],
      [
        [-0.52, 0.22],
        [0.0, 0.82],
        [0.52, 0.22],
        [-0.52, 0.22],
      ],
      // Cylindrical tower walls
      [
        [-0.38, 0.22],
        [-0.42, -0.82],
        [0.42, -0.82],
        [0.38, 0.22],
      ],
      // Window star
      [
        [-0.12, -0.15],
        [0.12, -0.15],
      ],
    ],
  },
];

const TWINKLE_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    // Organic individual twinkling shimmer
    float wave = 0.52 + 0.48 * sin(uTime * aSpeed + aPhase);
    vTwinkle = wave * uOpacity;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (0.78 + 0.42 * wave) * (260.0 / max(40.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const TWINKLE_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Soft core glow + crisp 4-pointed storybook star rays
    float core = exp(-dist * 7.2);
    float rayH = exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 4.5);
    float rayV = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 4.5);
    float alpha = clamp((core + 0.65 * (rayH + rayV)) * vTwinkle, 0.0, 1.0);

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

/** Convert sky-dome spherical coordinates + local tangent 2D offset into 3D world point */
function projectOnSkyDome(
  azimuthDeg: number,
  elevationDeg: number,
  u: number,
  v: number,
  scale: number,
  radius = 152
): THREE.Vector3 {
  const az = THREE.MathUtils.degToRad(azimuthDeg);
  const el = THREE.MathUtils.degToRad(elevationDeg);

  // Center unit vector on upper sky hemisphere (0 deg = North/-Z, 90 deg = East/+X)
  const centerDir = new THREE.Vector3(
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
    -Math.cos(az) * Math.cos(el)
  ).normalize();

  // Tangent right & up vectors facing inward toward the park viewer
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(centerDir, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, centerDir).normalize();

  return centerDir
    .multiplyScalar(radius)
    .addScaledVector(right, u * scale)
    .addScaledVector(up, v * scale);
}

export function NightConstellations() {
  const groupRef = useRef<THREE.Group>(null);
  const lineMatRef = useRef<THREE.LineBasicMaterial>(null);

  const { lineGeo, starGeo, starMaterial } = useMemo(() => {
    const linePositions: number[] = [];
    const starPositions: number[] = [];
    const starSizes: number[] = [];
    const starPhases: number[] = [];
    const starSpeeds: number[] = [];
    const starColors: number[] = [];

    const palette = [
      new THREE.Color('#fff9d6'), // warm butter-white
      new THREE.Color('#ffffff'), // crisp star white
      new THREE.Color('#d2ecff'), // Nordic ice-blue
      new THREE.Color('#ffe89e'), // golden star
    ];

    let seed = 777123;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    // 1. Build all 12 Moomin Character Constellations (lines + bright vertex stars)
    for (const c of CHARACTER_CONSTELLATIONS) {
      const seenKeys = new Set<string>();
      for (const stroke of c.strokes) {
        const pts3D = stroke.map(([u, v]) =>
          projectOnSkyDome(c.azimuthDeg, c.elevationDeg, u, v, c.scale)
        );
        for (let i = 0; i < pts3D.length - 1; i++) {
          const a = pts3D[i];
          const b = pts3D[i + 1];
          linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
        pts3D.forEach((p, idx) => {
          const key = `${c.id}-${stroke[idx][0].toFixed(2)}-${stroke[idx][1].toFixed(2)}`;
          if (seenKeys.has(key)) return;
          seenKeys.add(key);

          starPositions.push(p.x, p.y, p.z);
          starSizes.push(5.6 + rand() * 3.8);
          starPhases.push(rand() * Math.PI * 2);
          starSpeeds.push(1.8 + rand() * 2.4);
          const col = palette[Math.floor(rand() * palette.length)];
          starColors.push(col.r, col.g, col.b);
        });
      }
    }

    // 2. Add 520 Ambient Twinkling Background Stars across the night sky dome
    for (let i = 0; i < 520; i++) {
      const az = rand() * Math.PI * 2;
      const el = 0.14 + Math.pow(rand(), 0.75) * (Math.PI * 0.44);
      const r = 158 + rand() * 14;
      const x = Math.sin(az) * Math.cos(el) * r;
      const y = Math.sin(el) * r;
      const z = -Math.cos(az) * Math.cos(el) * r;

      starPositions.push(x, y, z);
      starSizes.push(2.4 + rand() * 3.4);
      starPhases.push(rand() * Math.PI * 2);
      starSpeeds.push(1.4 + rand() * 3.2);
      const col = palette[Math.floor(rand() * palette.length)];
      starColors.push(col.r, col.g, col.b);
    }

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(linePositions, 3)
    );

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(starPositions, 3)
    );
    sGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(starSizes, 1));
    sGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(starPhases, 1));
    sGeo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(starSpeeds, 1));
    sGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(starColors, 3));

    const sMat = new THREE.ShaderMaterial({
      vertexShader: TWINKLE_VERTEX_SHADER,
      fragmentShader: TWINKLE_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { lineGeo: lGeo, starGeo: sGeo, starMaterial: sMat };
  }, []);

  useFrame(({ clock }) => {
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);

    // Gradually fade in as twilight turns to night, and fade out smoothly before sunrise
    const visibility = THREE.MathUtils.smoothstep(tod.nightFactor, 0.2, 0.85);

    if (groupRef.current) {
      groupRef.current.visible = visibility > 0.01;
      // Very slow poetic celestial drift
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.004;
    }

    starMaterial.uniforms.uTime.value = clock.getElapsedTime();
    starMaterial.uniforms.uOpacity.value = visibility;

    if (lineMatRef.current) {
      lineMatRef.current.opacity = visibility * 0.42;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Delicate glowing constellation connecting lines */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial
          ref={lineMatRef}
          color="#d8ecff"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Twinkling 4-pointed constellation & sky stars */}
      <points geometry={starGeo} material={starMaterial} frustumCulled={false} />
    </group>
  );
}
