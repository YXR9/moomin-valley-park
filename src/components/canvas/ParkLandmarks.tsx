'use client';

import { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  LAKE_ELLIPSES,
  LANDMARKS,
  WESTERN_SEA_SHORE_X,
  type Landmark,
} from '@/lib/coordinates';
import { getLocalizedLandmark } from '@/lib/i18n';
import { usePlayerStore } from '@/store/usePlayerStore';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { getWeatherAtmosphere } from '@/lib/weather';
import {
  getEmmaStageBackdropTexture,
  getEmmaTheatreDrapeTexture,
  getFlowingStreamTexture,
  getFullBookCoverTexture,
  getInkwellPlaqueTexture,
  getKokemusFacadeTexture,
  getLighthouseMuralTexture,
  getMetsaMarketSignTexture,
  getMoominhousePlankTexture,
  getScallopedShingleTexture,
  getStorybookToonGradient,
} from '@/lib/storybookTextures';

/** Computes the exact same dynamic water tint as Lake Miyazawa for seamless river-to-lake blending */
function computeLakeWaterColor(target: THREE.Color): THREE.Color {
  const state = usePlayerStore.getState();
  const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
  const tod = evaluateTimeOfDay(hour);
  const activeWeather =
    state.weatherMode === 'manual'
      ? state.manualWeather
      : state.autoWeather.condition;
  const weather = getWeatherAtmosphere(activeWeather);
  target.copy(tod.waterColor);
  if (weather.lightTintAmount > 0) {
    target.lerp(weather.lightTintColor, weather.lightTintAmount * 0.6);
  }
  return target;
}

/**
 * Returns 1.0 (100% solid opaque) everywhere on land and across Lake Miyazawa's shoreline border (minR >= 0.99),
 * and dissolves smoothly 1.0 -> 0.0 immediately inside Lake Miyazawa's open water (0.99 -> 0.93)
 * so no river strip extends visibly across the lake!
 */
function getLakeInsideAlpha(worldX: number, worldZ: number): number {
  let minR = Infinity;
  for (const e of LAKE_ELLIPSES) {
    const r = Math.hypot((worldX - e.x) / e.rx, (worldZ - e.z) / e.rz);
    if (r < minR) minR = r;
  }
  if (minR >= 0.99) return 1;
  if (minR <= 0.93) return 0;
  return (minR - 0.93) / (0.99 - 0.93);
}

/**
 * Returns 1.0 everywhere on land and across the Western Sea coastline,
 * and feathers smoothly 1.0 -> 0.0 once inside the Western Sea open water.
 */
function getSeaInsideAlpha(worldX: number): number {
  const outer = WESTERN_SEA_SHORE_X - 1.2;
  const inner = WESTERN_SEA_SHORE_X - 6.4;
  if (worldX >= outer) return 1;
  if (worldX <= inner) return 0;
  return (worldX - inner) / (outer - inner);
}

function LandmarkBeacon({
  landmark,
  height,
}: {
  landmark: Landmark;
  height: number;
}) {
  const locale = usePlayerStore((s) => s.locale);
  const playerX = usePlayerStore((s) => s.x);
  const playerZ = usePlayerStore((s) => s.z);
  const visited = usePlayerStore((s) => s.visitedLandmarks.includes(landmark.id));
  const anyModalOpen = usePlayerStore(
    (s) =>
      s.isCollectionOpen ||
      s.isMapExpanded ||
      s.isNoticeBoardOpen ||
      Boolean(s.activeLandmark) ||
      Boolean(s.cloudConflict)
  );
  const dist = Math.hypot(playerX - landmark.x, playerZ - landmark.z);
  const showLabel = dist < 38 && !anyModalOpen;
  const localizedName = getLocalizedLandmark(locale, landmark).name;

  return (
    <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.32}>
      <group position={[0, height, 0]}>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color={visited ? '#628352' : '#e6b245'}
            emissive={visited ? '#47663a' : '#d6992e'}
            emissiveIntensity={0.5}
            roughness={0.35}
          />
        </mesh>
        {showLabel && (
          <Html
            center
            distanceFactor={24}
            position={[0, 1.3, 0]}
            occlude
            zIndexRange={[8, 0]}
          >
            <div className="world-label-pill">
              <span
                className="world-label-dot"
                style={{ background: landmark.accentColor }}
              />
              <span>{localizedName}</span>
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
}

/**
 * Build a 5.6m x 5.6m x 0.56m extruded giant hardcover book with a TRUE 3D
 * character-silhouette walk-through cutout matching Refs 2–5, with normalized
 * 0..1 UVs on front/back faces so the 1024x1024 cover art wraps seamlessly!
 */
function createSilhouetteBookGeometry(variant: 0 | 1 | 2 | 3): THREE.ExtrudeGeometry {
  const W = 5.6;
  const H = 5.6;
  const depth = 0.56;

  // Normalized (u, v) silhouette cutout points traced clockwise from bottom-left to bottom-right
  const cutouts: Array<Array<[number, number]>> = [
    // Book 1 (Ref 2): Snorkmaiden silhouette on left-center
    [
      [0.24, 0.0],
      [0.23, 0.14],
      [0.19, 0.28],
      [0.22, 0.44],
      [0.25, 0.62],
      [0.26, 0.77], // left ear peak
      [0.3, 0.71],  // between ears
      [0.34, 0.77], // right ear peak
      [0.38, 0.63],
      [0.44, 0.57], // snout tip
      [0.45, 0.5],
      [0.39, 0.45], // under chin
      [0.43, 0.36],
      [0.41, 0.2],
      [0.42, 0.0],
    ],
    // Book 2 (Ref 3): Snufkin wide-brimmed pointed hat & cloak silhouette on right-center
    [
      [0.59, 0.0],
      [0.57, 0.12],
      [0.5, 0.22],
      [0.55, 0.36],
      [0.52, 0.47],
      [0.58, 0.54],
      [0.49, 0.61], // left hat brim tip
      [0.61, 0.65],
      [0.67, 0.83], // tall pointed hat peak
      [0.73, 0.65],
      [0.85, 0.6],  // right hat brim tip
      [0.74, 0.53],
      [0.79, 0.44],
      [0.75, 0.31],
      [0.82, 0.21],
      [0.74, 0.12],
      [0.75, 0.0],
    ],
    // Book 3 (Ref 4): Moominmamma silhouette in center-right
    [
      [0.41, 0.0],
      [0.39, 0.14],
      [0.44, 0.28],
      [0.4, 0.42],
      [0.45, 0.47],
      [0.37, 0.55], // snout pointing left
      [0.38, 0.64],
      [0.46, 0.7],
      [0.49, 0.82], // left ear
      [0.53, 0.76],
      [0.57, 0.82], // right ear
      [0.61, 0.66],
      [0.64, 0.49],
      [0.71, 0.46],
      [0.67, 0.35],
      [0.72, 0.26],
      [0.64, 0.16],
      [0.65, 0.0],
    ],
    // Book 4 (Ref 5): Moominpappa tall top-hat silhouette on left-center
    [
      [0.2, 0.0],
      [0.18, 0.18],
      [0.2, 0.38],
      [0.24, 0.56],
      [0.21, 0.62], // left hat brim
      [0.27, 0.65],
      [0.28, 0.79], // top-hat top-left
      [0.44, 0.79], // top-hat top-right
      [0.44, 0.65],
      [0.5, 0.62],  // right hat brim
      [0.45, 0.56],
      [0.51, 0.5],  // snout
      [0.49, 0.4],
      [0.51, 0.22],
      [0.48, 0.0],
    ],
  ];

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  for (const [u, v] of cutouts[variant]) {
    shape.lineTo(u * W, v * H);
  }
  shape.lineTo(W, 0);
  shape.lineTo(W, H);
  shape.lineTo(0, H);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 1,
  });

  // Normalize UVs to 0..1 across W x H so the 1024x1024 full-cover texture maps 1:1
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) / W, uv.getY(i) / H);
  }
  uv.needsUpdate = true;

  // Center along X and Z, resting cleanly on ground (y = 0)
  geo.translate(-W / 2, 0, -depth / 2);
  return geo;
}

/**
 * 1. Welcome Cove — Giant Storybook Archways & Inkwell Monument (Refs 1–5)
 */
function BookEntrance({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const inkwellPlaque = useMemo(() => getInkwellPlaqueTexture(), []);

  // Extruded rounded-hexagon glossy navy-blue inkwell bottle geometry (Ref 1)
  const inkwellGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.62, 0);
    s.lineTo(0.62, 0);
    s.quadraticCurveTo(1.22, 0.34, 1.22, 0.74);
    s.quadraticCurveTo(1.22, 1.18, 0.62, 1.46);
    s.lineTo(-0.62, 1.46);
    s.quadraticCurveTo(-1.22, 1.18, -1.22, 0.74);
    s.quadraticCurveTo(-1.22, 0.34, -0.62, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.9,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.1,
      bevelSegments: 4,
    });
    g.translate(0, 0, -0.45);
    return g;
  }, []);

  const books = useMemo(
    () => [
      {
        variant: 0 as const,
        z: 5.4,
        x: 0.25,
        spine: '#355c52',
        innerWall: '#b5d6c5',
      },
      {
        variant: 1 as const,
        z: 1.5,
        x: -0.45,
        spine: '#8a6b4f',
        innerWall: '#e2d0b4',
      },
      {
        variant: 2 as const,
        z: -2.4,
        x: -1.15,
        spine: '#966374',
        innerWall: '#e3bfc9',
      },
      {
        variant: 3 as const,
        z: -6.3,
        x: -1.85,
        spine: '#737c85',
        innerWall: '#d6d8dc',
      },
    ],
    []
  );

  const bookAssets = useMemo(
    () =>
      books.map((b) => ({
        geo: createSilhouetteBookGeometry(b.variant),
        coverTex: getFullBookCoverTexture(b.variant),
      })),
    [books]
  );

  // Colorful balloons/spheres along both vertical arch pillars & top arch (Ref 1)
  const archBalloons: Array<[number, number, number, string, number]> = [
    [-1.46, 0.65, 0.12, '#f5c23b', 0.15],
    [-1.52, 1.2, 0.14, '#388ee6', 0.16],
    [-1.4, 1.65, 0.12, '#f59eb8', 0.14],
    [-1.5, 2.15, 0.14, '#f59eb8', 0.16],
    [-1.42, 2.6, 0.12, '#34c4cf', 0.14],
    [-1.18, 3.05, 0.14, '#f59eb8', 0.16],
    [-0.62, 3.46, 0.14, '#34c4cf', 0.17],
    [-0.65, 3.22, 0.16, '#388ee6', 0.15],
    [0.08, 3.54, 0.14, '#f5d43b', 0.17],
    [0.82, 3.36, 0.14, '#34c4cf', 0.17],
    [1.36, 2.86, 0.14, '#f5d43b', 0.14],
    [1.52, 2.38, 0.14, '#54a6f2', 0.16],
    [1.42, 1.88, 0.12, '#34c4cf', 0.14],
    [1.5, 1.38, 0.14, '#f59eb8', 0.16],
    [1.46, 0.85, 0.14, '#34c4cf', 0.16],
  ];

  // 5 colorful hanging mini umbrellas dangling under the top of the floral arch (Ref 1)
  const miniUmbrellas: Array<[number, number, string]> = [
    [-1.08, 2.82, '#e66398'],
    [-0.6, 3.04, '#e33b84'],
    [-0.12, 3.16, '#2a7ec9'],
    [0.38, 3.12, '#4a4e54'],
    [0.86, 2.94, '#7d4ec2'],
  ];

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* 4 Giant Standing Hardcover Storybook Gates with True Silhouette Cutouts (Refs 2–5) */}
      {books.map((b, idx) => (
        <group key={idx} position={[b.x, 0, b.z]}>
          {/* Left thick book spine */}
          <mesh position={[-2.96, 2.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 5.62, 0.72]} />
            <meshToonMaterial color={b.spine} gradientMap={toonGrad} />
          </mesh>

          {/* Extruded Book Body with True 3D Character-Silhouette Cutout */}
          <mesh geometry={bookAssets[idx].geo} castShadow receiveShadow>
            {/* Group 0: Front & Back 1024x1024 full cover art */}
            <meshStandardMaterial
              attach="material-0"
              map={bookAssets[idx].coverTex}
              roughness={0.86}
            />
            {/* Group 1: Extruded inner silhouette tunnel walls & outer rim */}
            <meshToonMaterial
              attach="material-1"
              color={b.innerWall}
              gradientMap={toonGrad}
            />
          </mesh>
        </group>
      ))}

      {/* Navy-Blue Inkwell "MOOMIN VALLEY PARK" Welcome Monument (Ref 1, front-right) */}
      <group position={[4.55, 0, 6.45]} rotation={[0, -0.22, 0]}>
        {/* Decorative white-tan pebble bed */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[1.95, 2.1, 0.12, 20]} />
          <meshStandardMaterial color="#e8dfd0" roughness={0.95} />
        </mesh>

        {/* Glossy Rounded-Hexagon Deep Navy-Blue Inkwell Bottle (Ref 1) */}
        <mesh geometry={inkwellGeo} position={[0, 0.12, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#0e3e72" roughness={0.28} metalness={0.12} />
        </mesh>

        {/* Front Rounded-Hexagon White Plaque ("MOOMIN VALLEY — PARK —") */}
        <mesh position={[0, 0.85, 0.61]}>
          <planeGeometry args={[1.9, 1.32]} />
          <meshStandardMaterial map={inkwellPlaque} transparent roughness={0.65} />
        </mesh>

        {/* Light-Blue Cylindrical Bottle Cap (Ref 1) */}
        <mesh position={[0, 1.78, 0]} castShadow>
          <cylinderGeometry args={[0.68, 0.7, 0.42, 20]} />
          <meshToonMaterial color="#80acd4" gradientMap={toonGrad} />
        </mesh>

        {/* Giant Tan Wooden Paintbrush Handle leaning diagonally behind Moomin (Ref 1) */}
        <mesh position={[0.6, 2.55, -0.18]} rotation={[0, 0, -0.46]} castShadow>
          <capsuleGeometry args={[0.14, 1.15, 6, 12]} />
          <meshToonMaterial color="#d49359" gradientMap={toonGrad} />
        </mesh>

        {/* Sculpted White Moomin Sitting on Right Side of Cap (Ref 1) */}
        <group position={[0.25, 2.26, 0.04]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.28, 0.38, 8, 14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          {/* Round snout */}
          <mesh position={[0.04, 0.24, 0.22]} castShadow>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          {/* Cute blue dot eyes */}
          <mesh position={[-0.07, 0.36, 0.26]}>
            <sphereGeometry args={[0.028, 6, 6]} />
            <meshBasicMaterial color="#3c8cc9" />
          </mesh>
          <mesh position={[0.09, 0.36, 0.26]}>
            <sphereGeometry args={[0.028, 6, 6]} />
            <meshBasicMaterial color="#3c8cc9" />
          </mesh>
          {/* Two upright ears */}
          <mesh position={[-0.1, 0.56, 0.02]} rotation={[0, 0, 0.14]}>
            <capsuleGeometry args={[0.055, 0.14, 4, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          <mesh position={[0.1, 0.56, 0.02]} rotation={[0, 0, -0.14]}>
            <capsuleGeometry args={[0.055, 0.14, 4, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          {/* Sitting legs */}
          <mesh position={[-0.12, -0.22, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.08, 0.14, 4, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          <mesh position={[0.12, -0.22, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.08, 0.14, 4, 8]} />
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
        </group>

        {/* Sculpted Little My in Glossy Orange Dress Sitting beside Moomin (Ref 1) */}
        <group position={[-0.32, 2.16, 0.08]}>
          <mesh castShadow>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial color="#de7326" roughness={0.35} />
          </mesh>
          {/* Round pale face */}
          <mesh position={[0, 0.33, 0.02]} castShadow>
            <sphereGeometry args={[0.21, 12, 12]} />
            <meshStandardMaterial color="#f5e6d8" roughness={0.45} />
          </mesh>
          {/* Orange hair & tall bun */}
          <mesh position={[0, 0.44, -0.02]}>
            <sphereGeometry args={[0.18, 10, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#d4722c" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.62, -0.02]} castShadow>
            <capsuleGeometry args={[0.075, 0.15, 6, 8]} />
            <meshStandardMaterial color="#d4722c" roughness={0.45} />
          </mesh>
        </group>

        {/* Lush Green Foliage Floral Arch Framing the Inkwell (Ref 1) */}
        {[-1.46, 1.46].map((ax, i) => (
          <mesh key={i} position={[ax, 1.15, -0.04]} castShadow>
            <cylinderGeometry args={[0.13, 0.14, 2.3, 8]} />
            <meshToonMaterial color="#3c7a36" gradientMap={toonGrad} />
          </mesh>
        ))}
        <mesh position={[0, 2.25, -0.04]}>
          <torusGeometry args={[1.46, 0.13, 8, 28, Math.PI]} />
          <meshToonMaterial color="#3c7a36" gradientMap={toonGrad} />
        </mesh>

        {/* Colorful Balloons/Spheres climbing both sides & top of the arch (Ref 1) */}
        {archBalloons.map(([bx, by, bz, col, r], i) => (
          <mesh key={i} position={[bx, by, bz]} castShadow>
            <sphereGeometry args={[r, 10, 10]} />
            <meshStandardMaterial color={col} roughness={0.35} />
          </mesh>
        ))}

        {/* 5 Colorful Mini Hanging Umbrellas dangling under the arch (Ref 1!) */}
        {miniUmbrellas.map(([ux, uy, col], i) => (
          <group key={i} position={[ux, uy, 0.08]}>
            <mesh castShadow>
              <coneGeometry args={[0.22, 0.12, 8]} />
              <meshToonMaterial color={col} gradientMap={toonGrad} />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.24, 5]} />
              <meshStandardMaterial color="#d9dfe3" metalness={0.5} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>

      <LandmarkBeacon landmark={landmark} height={7.6} />
    </group>
  );
}

/**
 * 2. Lakefront Bathing Hut (Ref 10 enhanced details)
 *    - Timber pier bridge with double-slat railings & green diamond safety mesh net
 *    - Octagonal timber platform on pilings + white-and-orange lifebuoy
 *    - Honey-yellow octagonal cabin with dark-brown framed 2x6 multi-pane windows
 *    - Rustic plank door with iron hinges, curved handle, hanging welcome plaque & rope stanchions
 *    - Concave scalloped terracotta-brown shingle spire roof + golden orb & needle finial
 */
function BathingHut({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const shingleTex = useMemo(
    () => getScallopedShingleTexture('#a65c3b', '#c47850', '#542c1a'),
    []
  );

  const spireRoofGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(2.68, 0.0),
      new THREE.Vector2(1.96, 0.48),
      new THREE.Vector2(1.24, 1.18),
      new THREE.Vector2(0.66, 2.05),
      new THREE.Vector2(0.28, 3.05),
      new THREE.Vector2(0.06, 3.95),
    ];
    return new THREE.LatheGeometry(pts, 16);
  }, []);

  const pilingPositions: Array<[number, number]> = [
    [-2.8, -2.1],
    [0, -3.1],
    [2.8, -2.1],
    [3.1, 0.6],
    [1.8, 2.8],
    [-1.8, 2.8],
    [-3.1, 0.6],
    [-6.5, -1.35],
    [-6.5, 1.35],
    [-10.5, -1.35],
    [-10.5, 1.35],
    [-14.5, -1.35],
    [-14.5, 1.35],
  ];

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Long weathered timber pier bridge leading from shore (-X) to the octagonal deck */}
      <mesh position={[-8.8, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[13.2, 0.28, 3.1]} />
        <meshToonMaterial color="#78614a" gradientMap={toonGrad} />
      </mesh>

      {/* Bridge side railings with green safety mesh net (Ref 10) */}
      {[-1.45, 1.45].map((rz, sideIdx) => (
        <group key={sideIdx}>
          <mesh position={[-8.8, 1.92, rz]} castShadow>
            <boxGeometry args={[12.8, 0.14, 0.12]} />
            <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-8.8, 1.48, rz]} castShadow>
            <boxGeometry args={[12.8, 0.12, 0.1]} />
            <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-8.8, 1.4, rz]}>
            <boxGeometry args={[12.6, 0.92, 0.03]} />
            <meshStandardMaterial
              color="#3d6347"
              transparent
              opacity={0.38}
              roughness={0.9}
            />
          </mesh>
          {[-14.8, -12.4, -10.0, -7.6, -5.2, -2.8].map((px, pi) => (
            <mesh key={pi} position={[px, 1.45, rz]} castShadow>
              <boxGeometry args={[0.16, 1.15, 0.16]} />
              <meshToonMaterial color="#5e4a37" gradientMap={toonGrad} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Octagonal Wooden Deck Platform */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.55, 3.65, 0.34, 8]} />
        <meshToonMaterial color="#78614a" gradientMap={toonGrad} />
      </mesh>

      {/* Octagonal Deck Railings with green safety mesh net (Ref 10) */}
      {[0, 1, 2, 3, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 3.25;
        return (
          <group
            key={i}
            position={[Math.cos(angle) * r, 1.45, Math.sin(angle) * r]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          >
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[2.55, 0.14, 0.12]} />
              <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
            </mesh>
            <mesh position={[0, 0.0, 0]} castShadow>
              <boxGeometry args={[2.55, 0.12, 0.1]} />
              <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[2.45, 0.86, 0.03]} />
              <meshStandardMaterial color="#3d6347" transparent opacity={0.35} />
            </mesh>
            <mesh position={[-1.22, 0, 0]} castShadow>
              <boxGeometry args={[0.16, 1.12, 0.16]} />
              <meshToonMaterial color="#5e4a37" gradientMap={toonGrad} />
            </mesh>
          </group>
        );
      })}

      {/* White-and-orange Lifebuoy Ring hanging on the deck railing */}
      <group position={[-2.45, 1.42, 1.75]} rotation={[0, 0.55, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.34, 0.11, 10, 20]} />
          <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[0.16, 0.14, 0.24]} />
            <meshToonMaterial color="#d4593c" gradientMap={toonGrad} />
          </mesh>
        ))}
      </group>

      {/* Cylindrical Timber Pilings & Cross-Bracing down into the lake */}
      {pilingPositions.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, -0.35, pz]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 2.4, 10]} />
          <meshToonMaterial color="#5e4b3a" gradientMap={toonGrad} />
        </mesh>
      ))}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[5.8, 0.16, 0.18]} />
        <meshToonMaterial color="#574535" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.18, 0.16, 5.8]} />
        <meshToonMaterial color="#574535" gradientMap={toonGrad} />
      </mesh>

      {/* Octagonal Honey-Yellow Wooden Cabin (Ref 10) */}
      <mesh position={[0, 2.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.65, 1.65, 3.05, 8]} />
        <meshToonMaterial color="#ebd07b" gradientMap={toonGrad} />
      </mesh>

      {/* Tall Dark-Wood Framed 2x6 Multi-Pane Windows (Ref 10) */}
      {[0, 1, 2, 4, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 1.56;
        return (
          <group
            key={i}
            position={[Math.cos(angle) * r, 2.52, Math.sin(angle) * r]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          >
            <mesh>
              <boxGeometry args={[0.84, 2.1, 0.12]} />
              <meshToonMaterial color="#59402b" gradientMap={toonGrad} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[0.68, 1.92, 0.05]} />
              <meshStandardMaterial
                color="#2c414a"
                emissive="#f0c975"
                emissiveIntensity={0.22}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
              <boxGeometry args={[0.04, 1.92, 0.04]} />
              <meshToonMaterial color="#59402b" gradientMap={toonGrad} />
            </mesh>
            {[-0.64, -0.32, 0, 0.32, 0.64].map((my, mi) => (
              <mesh key={mi} position={[0, my, 0.08]}>
                <boxGeometry args={[0.7, 0.04, 0.04]} />
                <meshToonMaterial color="#59402b" gradientMap={toonGrad} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Rustic Wooden Door with Hanging Welcome Plaque & Rope Stanchions (Ref 10) */}
      <group position={[-1.56, 2.24, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.96, 2.42, 0.14]} />
          <meshToonMaterial color="#59402b" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <boxGeometry args={[0.82, 2.28, 0.1]} />
          <meshToonMaterial color="#b88d58" gradientMap={toonGrad} />
        </mesh>
        {/* Hanging wooden plaque on door */}
        <mesh position={[0, 0.42, 0.11]}>
          <boxGeometry args={[0.42, 0.2, 0.04]} />
          <meshToonMaterial color="#d4b37f" gradientMap={toonGrad} />
        </mesh>
        {/* Iron handle */}
        <mesh position={[-0.28, -0.1, 0.11]}>
          <torusGeometry args={[0.07, 0.018, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#2b2b2b" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
      {/* Two silver stanchions + yellow rope in front of the door (Ref 10) */}
      {[-0.62, 0.62].map((sz, i) => (
        <group key={i} position={[-2.15, 1.02, sz]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.14, 0.15, 0.04, 12]} />
            <meshStandardMaterial color="#b8bdc2" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.85, 8]} />
            <meshStandardMaterial color="#b8bdc2" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[-2.15, 1.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.24, 6]} />
        <meshStandardMaterial color="#e8c84a" roughness={0.6} />
      </mesh>

      {/* Dark Iron Chimney Pipe */}
      <group position={[1.55, 3.65, 0.2]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 1.1, 8]} />
          <meshStandardMaterial color="#3c3c3c" roughness={0.6} />
        </mesh>
        <mesh position={[0.52, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.78, 8]} />
          <meshStandardMaterial color="#3c3c3c" roughness={0.6} />
        </mesh>
        <mesh position={[0.52, 0.78, 0]} castShadow>
          <coneGeometry args={[0.2, 0.16, 8]} />
          <meshStandardMaterial color="#3c3c3c" roughness={0.6} />
        </mesh>
      </group>

      {/* Concave Witch-Hat Scalloped Terracotta-Brown Shingle Spire Roof */}
      <mesh
        geometry={spireRoofGeo}
        position={[0, 4.02, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={shingleTex} roughness={0.85} />
      </mesh>

      {/* Golden Orb & Needle Finial at the spire tip */}
      <mesh position={[0, 8.15, 0]} castShadow>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#e0b84c" metalness={0.45} roughness={0.3} />
      </mesh>
      <mesh position={[0, 8.65, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.04, 0.9, 8]} />
        <meshStandardMaterial color="#e0b84c" metalness={0.45} roughness={0.3} />
      </mesh>

      <LandmarkBeacon landmark={landmark} height={10.2} />
    </group>
  );
}

/**
 * 3. Moominhouse + Front Rustic Wooden Arch Bridge & Flowing Stream (Refs 8 & 9)
 */
function Moominhouse({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const roofTex = useMemo(
    () => getScallopedShingleTexture('#b5523b', '#cf6b52', '#6b291a'),
    []
  );
  const plankTex = useMemo(() => getMoominhousePlankTexture(), []);
  const streamTex = useMemo(() => getFlowingStreamTexture(), []);
  const streamMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const streamMeshRef = useRef<THREE.Mesh>(null);
  const tmpWaterCol = useMemo(() => new THREE.Color(), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const state = usePlayerStore.getState();
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const isRainy = activeWeather === 'rainy';

    // Flow westward under Moominhouse bridge out toward the Western Sea (faster when rainy)
    streamTex.offset.x += delta * (isRainy ? 0.95 : 0.34);
    if (streamMatRef.current) {
      streamMatRef.current.color.copy(computeLakeWaterColor(tmpWaterCol));
    }
    if (streamMeshRef.current) {
      const targetSwellY = isRainy ? 0.095 : 0;
      streamMeshRef.current.position.y = THREE.MathUtils.lerp(
        streamMeshRef.current.position.y,
        targetSwellY,
        delta * 2.5
      );
    }
  });

  // Curved bridge planks (9 arched steps across the flowing stream)
  const bridgePlanks = useMemo(
    () =>
      [-2.0, -1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5, 2.0].map((dz) => {
        const archY = 0.22 + Math.cos((dz / 2.2) * (Math.PI / 2)) * 0.42;
        const tilt = (dz / 2.2) * 0.24;
        return { dz, archY, tilt };
      }),
    []
  );

  // Continuous winding river connecting Western Sea (west) <-> under Moominhouse bridge <-> Lake Miyazawa (east)
  const { streamGeo, streamBankGeo, streamRocks } = useMemo(() => {
    // Coordinates relative to bridge group at (landmark.x, 0, landmark.z + 12.8) = (-76.7, 0, 20.0)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-32.0, 0, -4.6), // Merges seamlessly into Western Sea (world x = -108.7, z = 15.4)
      new THREE.Vector3(-24.5, 0, -2.6), // River mouth crossing sandy coastline (world x = -101.2, z = 17.4)
      new THREE.Vector3(-15.5, 0, -0.6), // Winding west across open meadow (world x = -92.2, z = 19.4)
      new THREE.Vector3(-6.5, 0, 0.1),
      new THREE.Vector3(0, 0, 0), // Passes straight under Moominhouse wooden arch bridge
      new THREE.Vector3(10, 0, -0.5),
      new THREE.Vector3(23, 0, -2.2),
      new THREE.Vector3(36, 0, -6.2),
      new THREE.Vector3(50, 0, -12.6),
      new THREE.Vector3(62, 0, -17.8),
      new THREE.Vector3(70, 0, -20.6), // Merges seamlessly into Lake Miyazawa!
    ]);

    const buildRibbon = (
      baseHalfW: number,
      landY: number,
      lakeY: number,
      deltaFlare: number,
      taperAtMouth = false,
      fadeAlphaAtMouth = false
    ) => {
      const segs = 104;
      const positions: number[] = [];
      const uvs: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];
      const totalLen = curve.getLength();

      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const pt = curve.getPointAt(t);
        const tan = curve.getTangentAt(t).normalize();
        const nx = -tan.z;
        const nz = tan.x;
        // Gently widen into natural river deltas at both the Western Sea mouth (t -> 0) and Lake Miyazawa (t -> 1)
        const westFlare = Math.pow(Math.max(0, 1 - t / 0.24), 2.1) * (deltaFlare * 1.15);
        const eastFlare = Math.pow(t, 2.6) * deltaFlare;
        let halfW = baseHalfW + westFlare + eastFlare;

        const eastMouthBlend = Math.max(0, Math.min(1, (t - 0.78) / 0.16));
        const westMouthBlend = Math.max(0, Math.min(1, (0.14 - t) / 0.14));
        const mouthBlend = Math.max(eastMouthBlend, westMouthBlend);

        // Gently slope down from landY to Western Sea level (0.048) at the west mouth
        const y =
          landY +
          (lakeY - landY) * eastMouthBlend +
          (0.048 - landY) * westMouthBlend;
        if (taperAtMouth) {
          halfW *= 1 - mouthBlend * 0.72;
        }

        positions.push(pt.x + nx * halfW, y, pt.z + nz * halfW);
        positions.push(pt.x - nx * halfW, y, pt.z - nz * halfW);

        const u = (t * totalLen) / 14;
        uvs.push(u, 0);
        uvs.push(u, 1);

        if (fadeAlphaAtMouth) {
          const worldX = landmark.x + pt.x;
          const worldZ = landmark.z + 12.8 + pt.z;
          // 100% solid on land; feather smoothly 1 -> 0 inside both Lake Miyazawa and Western Sea!
          const alpha = Math.min(
            getLakeInsideAlpha(worldX, worldZ),
            getSeaInsideAlpha(worldX)
          );
          colors.push(1, 1, 1, alpha, 1, 1, 1, alpha);
        }

        if (i < segs) {
          const a = i * 2;
          const b = a + 1;
          const c = a + 2;
          const d = a + 3;
          indices.push(a, c, b, b, c, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      if (fadeAlphaAtMouth) {
        geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
      }
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    };

    // Lake Miyazawa water sits at world y=0.07 (and its sand rim at y=0.03):
    // keeping stream at y=0.072 covers the sand rim seamlessly and stays flush with the lake!
    const waterG = buildRibbon(1.68, 0.072, 0.072, 1.85, false, true);
    const bankG = buildRibbon(2.35, 0.028, 0.012, 1.4, true, false);

    // Riverbank stones dotted naturally along both sides of the winding stream (skipping bridge & open water mouths)
    const rocks: Array<{ x: number; z: number; r: number; col: string }> = [];
    const rockCount = 32;
    for (let i = 1; i < rockCount; i++) {
      const t = i / rockCount;
      const pt = curve.getPointAt(t);
      const worldX = landmark.x + pt.x;
      if (Math.abs(pt.x) < 2.9 && Math.abs(pt.z) < 2.5) continue; // Keep bridge clear
      if (t > 0.87 || worldX < WESTERN_SEA_SHORE_X + 1.8) continue; // Open water mouths
      const tan = curve.getTangentAt(t).normalize();
      const nx = -tan.z;
      const nz = tan.x;
      const side = i % 2 === 0 ? 1 : -1;
      const westFlare = Math.pow(Math.max(0, 1 - t / 0.24), 2.1) * 1.9;
      const offset = 1.85 + westFlare + Math.pow(t, 2.6) * 1.7 + ((i * 7) % 5) * 0.08;
      rocks.push({
        x: pt.x + nx * side * offset,
        z: pt.z + nz * side * offset,
        r: 0.34 + (i % 3) * 0.12,
        col: i % 2 === 0 ? '#8f8b82' : '#9e988c',
      });
    }

    return { streamGeo: waterG, streamBankGeo: bankG, streamRocks: rocks };
  }, [landmark.x, landmark.z]);

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Cobblestone masonry foundation (Ref 8) */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[4.05, 4.25, 1.04, 24]} />
        <meshToonMaterial color="#b3a18d" gradientMap={toonGrad} />
      </mesh>

      {/* Lush semicircular front flowerbed flanking the stone steps (Ref 8) */}
      {[-3.2, 3.2].map((fx, i) => (
        <mesh key={i} position={[fx, 0.14, 4.35]} receiveShadow>
          <boxGeometry args={[4.1, 0.26, 2.4]} />
          <meshToonMaterial color="#7da865" gradientMap={toonGrad} />
        </mesh>
      ))}
      {/* Stone entry stairs */}
      {[0, 1, 2].map((step) => (
        <mesh
          key={step}
          position={[0, 0.16 + step * 0.24, 5.2 - step * 0.42]}
          receiveShadow
        >
          <boxGeometry args={[1.95, 0.24, 0.46]} />
          <meshToonMaterial color="#9e9992" gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Iconic Bright Sky-Azure Vertical-Plank 3-Story Cylindrical Tower (Ref 8) */}
      <mesh position={[0, 6.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.72, 3.88, 10.1, 28]} />
        <meshStandardMaterial map={plankTex} roughness={0.82} />
      </mesh>

      {/* Scalloped Terracotta Conical Roof + White Eave Trim */}
      <mesh position={[0, 11.1, 0]}>
        <torusGeometry args={[4.42, 0.12, 8, 28]} />
        <meshToonMaterial color="#3c464f" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 13.7, 0]} castShadow>
        <coneGeometry args={[4.55, 5.25, 28]} />
        <meshStandardMaterial map={roofTex} roughness={0.85} />
      </mesh>

      {/* Roof Gable Dormer Window on upper-right (Ref 8) */}
      <group position={[1.7, 12.6, 2.35]} rotation={[0, 0.55, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.35, 1.45, 1.3]} />
          <meshToonMaterial color="#2d89c8" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.15, 0.9, 4]} />
          <meshToonMaterial color="#b5523b" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0, 0.67]}>
          <boxGeometry args={[0.85, 0.95, 0.08]} />
          <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0, 0.72]}>
          <boxGeometry args={[0.62, 0.72, 0.04]} />
          <meshStandardMaterial color="#8eb4cc" emissive="#f5c65b" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Tall Flared Stove Chimney on upper-left of roof (Ref 8) */}
      <group position={[-1.45, 14.3, -0.4]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.2, 2.8, 10]} />
          <meshToonMaterial color="#9aaab8" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <cylinderGeometry args={[0.32, 0.16, 0.35, 10]} />
          <meshToonMaterial color="#8c9dab" gradientMap={toonGrad} />
        </mesh>
      </group>

      {/* White Spire Finial at Roof Tip (Ref 8) */}
      <mesh position={[0, 16.55, 0]} castShadow>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshToonMaterial color="#f7f5ee" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 17.25, 0]}>
        <cylinderGeometry args={[0.03, 0.09, 1.25, 8]} />
        <meshToonMaterial color="#f7f5ee" gradientMap={toonGrad} />
      </mesh>

      {/* Classic White Gabled Front Entrance Porch (Ref 8) */}
      <group position={[0, 0.9, 4.1]}>
        {/* Arched warm brown wooden front door */}
        <mesh position={[0, 1.35, -0.15]} castShadow>
          <boxGeometry args={[1.45, 2.55, 0.24]} />
          <meshToonMaterial color="#875534" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 2.62, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.24, 16, 1, false, 0, Math.PI]} />
          <meshToonMaterial color="#875534" gradientMap={toonGrad} />
        </mesh>
        {/* Turned white front columns */}
        {[-1.25, 1.25].map((cx, i) => (
          <mesh key={i} position={[cx, 1.45, 0.78]} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 2.9, 10]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
        ))}
        {/* Peaked gable porch roof */}
        <mesh position={[-0.92, 3.35, 0.4]} rotation={[0, 0, 0.7]} castShadow>
          <boxGeometry args={[2.1, 0.16, 2.05]} />
          <meshToonMaterial color="#b5523b" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0.92, 3.35, 0.4]} rotation={[0, 0, -0.7]} castShadow>
          <boxGeometry args={[2.1, 0.16, 2.05]} />
          <meshToonMaterial color="#b5523b" gradientMap={toonGrad} />
        </mesh>
        {/* White gable triangle */}
        <mesh position={[0, 3.12, 1.32]}>
          <coneGeometry args={[1.45, 1.2, 3]} />
          <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
        </mesh>
      </group>

      {/* Right-Side Veranda Porch with White Balustrade & Leaning Ladder (Ref 8) */}
      <group position={[3.65, 0.9, 2.05]} rotation={[0, 0.45, 0]}>
        <mesh position={[0, 0.12, 0]} receiveShadow>
          <boxGeometry args={[2.3, 0.24, 1.8]} />
          <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 1.32, -0.65]}>
          <boxGeometry args={[1.15, 2.25, 0.2]} />
          <meshToonMaterial color="#4a2b1c" gradientMap={toonGrad} />
        </mesh>
        {[-0.95, 0.95].map((px, i) => (
          <mesh key={i} position={[px, 1.42, 0.75]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 2.6, 8]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
        ))}
        {/* White balustrade railing */}
        <mesh position={[0, 0.85, 0.75]}>
          <boxGeometry args={[2.0, 0.12, 0.12]} />
          <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
        </mesh>
        {[-0.7, -0.35, 0, 0.35, 0.7].map((bx, i) => (
          <mesh key={i} position={[bx, 0.5, 0.75]}>
            <cylinderGeometry args={[0.05, 0.05, 0.65, 6]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
        ))}
        {/* Red hip roof over side veranda */}
        <mesh position={[0, 3.05, 0.1]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.9, 0.95, 4]} />
          <meshStandardMaterial map={roofTex} roughness={0.85} />
        </mesh>
      </group>

      {/* Multi-pane Crisp White Windows (Arched Pediment on 2F, Square on 3F, Ref 8) */}
      {[6.2, 9.2].map((h, levelIdx) =>
        [0, 1, 2, 3, 4, 5].map((idx) => {
          const angle = (idx / 6) * Math.PI * 2;
          const r = 3.82;
          return (
            <group
              key={`${levelIdx}-${idx}`}
              position={[Math.sin(angle) * r, h, Math.cos(angle) * r]}
              rotation={[0, angle, 0]}
            >
              <mesh>
                <boxGeometry args={[1.22, levelIdx === 0 ? 1.65 : 1.32, 0.2]} />
                <meshToonMaterial color="#fdfbf5" gradientMap={toonGrad} />
              </mesh>
              {levelIdx === 0 && (
                <mesh position={[0, 0.92, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.62, 0.62, 0.22, 14, 1, false, 0, Math.PI]} />
                  <meshToonMaterial color="#fdfbf5" gradientMap={toonGrad} />
                </mesh>
              )}
              <mesh position={[0, 0, 0.08]}>
                <boxGeometry args={[0.92, levelIdx === 0 ? 1.32 : 1.0, 0.08]} />
                <meshStandardMaterial
                  color="#fce7a2"
                  emissive="#f5c65b"
                  emissiveIntensity={0.42}
                />
              </mesh>
              {/* White cross mullions */}
              <mesh position={[0, 0, 0.13]}>
                <boxGeometry args={[0.06, levelIdx === 0 ? 1.34 : 1.02, 0.04]} />
                <meshToonMaterial color="#fdfbf5" gradientMap={toonGrad} />
              </mesh>
              <mesh position={[0, 0, 0.13]}>
                <boxGeometry args={[0.94, 0.06, 0.04]} />
                <meshToonMaterial color="#fdfbf5" gradientMap={toonGrad} />
              </mesh>
            </group>
          );
        })
      )}

      {/* === FRONT RUSTIC WOODEN ARCH BRIDGE & CONTINUOUS FLOWING STREAM TO LAKE MIYAZAWA (Ref 9) === */}
      <group position={[0, 0, 12.8]}>
        {/* Soft sandy/pebble creek bed border winding all the way to Lake Miyazawa */}
        <mesh geometry={streamBankGeo} receiveShadow>
          <meshStandardMaterial color="#e8dcbe" roughness={0.96} />
        </mesh>
        {/* Continuous animated flowing stream water ribbon pouring into Lake Miyazawa & Western Sea */}
        <mesh ref={streamMeshRef} geometry={streamGeo} receiveShadow>
          <meshStandardMaterial
            ref={streamMatRef}
            map={streamTex}
            vertexColors
            color="#79b3be"
            roughness={0.28}
            metalness={0.08}
            transparent
            opacity={1}
            depthWrite={false}
          />
        </mesh>
        {/* Natural creek boulders lining both winding banks */}
        {streamRocks.map((rk, i) => (
          <mesh key={i} position={[rk.x, 0.16, rk.z]} castShadow>
            <dodecahedronGeometry args={[rk.r, 0]} />
            <meshToonMaterial color={rk.col} gradientMap={toonGrad} />
          </mesh>
        ))}

        {/* Arched Rustic Timber Plank Bridge with Exposed Cut-Log Sides (Ref 9) */}
        <group>
          {bridgePlanks.map((p, idx) => (
            <group key={idx} position={[0, p.archY, p.dz]} rotation={[p.tilt, 0, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[3.5, 0.22, 0.46]} />
                <meshToonMaterial color="#8f6d4a" gradientMap={toonGrad} />
              </mesh>
              {/* Exposed light-tan cut round log ends on both sides (Ref 9 signature look!) */}
              <mesh position={[-1.76, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.21, 0.21, 0.12, 10]} />
                <meshToonMaterial color="#d9c29c" gradientMap={toonGrad} />
              </mesh>
              <mesh position={[1.76, -0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.21, 0.21, 0.12, 10]} />
                <meshToonMaterial color="#d9c29c" gradientMap={toonGrad} />
              </mesh>
            </group>
          ))}

          {/* Natural curved rustic log railings on both sides (Ref 9) */}
          {[-1.65, 1.65].map((rx, sideIdx) => (
            <group key={sideIdx}>
              {[-1.55, -0.52, 0.52, 1.55].map((pz, pi) => {
                const baseY = 0.22 + Math.cos((pz / 2.2) * (Math.PI / 2)) * 0.42;
                return (
                  <mesh key={pi} position={[rx, baseY + 0.56, pz]} castShadow>
                    <cylinderGeometry args={[0.075, 0.09, 1.12, 7]} />
                    <meshToonMaterial color="#8c6946" gradientMap={toonGrad} />
                  </mesh>
                );
              })}
              {/* Curved top handrail */}
              <mesh position={[rx, 1.62, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.085, 0.085, 3.65, 8]} />
                <meshToonMaterial color="#96724c" gradientMap={toonGrad} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Wooden Signpost & Mailbox beside the left end of the bridge (Ref 9) */}
        <group position={[-3.3, 0, 1.85]}>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.12, 2.3, 8]} />
            <meshToonMaterial color="#8c6b48" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0.14, 1.95, 0]} castShadow>
            <boxGeometry args={[0.72, 0.22, 0.08]} />
            <meshToonMaterial color="#a68158" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 1.18, 0.16]} castShadow>
            <boxGeometry args={[0.42, 0.48, 0.26]} />
            <meshToonMaterial color="#755236" gradientMap={toonGrad} />
          </mesh>
        </group>
      </group>

      <LandmarkBeacon landmark={landmark} height={19.0} />
    </group>
  );
}

/**
 * 4. Emma's Theatre (Ref 6 — 2026 All-Weather Red Tent Pavilion)
 *    - Large polygonal vibrant crimson tensioned tent roof with circular iron emblem finial
 *    - Draped red curtain swags printed with teal-green botanical vines
 *    - Tall green flagpoles flying red triangular pennants
 *    - Recessed theatrical stage with painted storybook valley backdrop & rows of wooden benches
 */
function EmmasTheatre({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const drapeTex = useMemo(() => getEmmaTheatreDrapeTexture(), []);
  const backdropTex = useMemo(() => getEmmaStageBackdropTexture(), []);

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Red-tinted paved pavilion floor */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[8.4, 8.6, 0.12, 8]} />
        <meshToonMaterial color="#b55d4e" gradientMap={toonGrad} />
      </mesh>

      {/* Recessed wooden theatrical stage at back (-Z) */}
      <mesh position={[0, 0.55, -3.6]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 1.0, 3.8]} />
        <meshToonMaterial color="#7d593d" gradientMap={toonGrad} />
      </mesh>

      {/* Painted Storybook Valley Stage Backdrop (Ref 6) */}
      <mesh position={[0, 2.8, -5.35]}>
        <planeGeometry args={[7.4, 3.6]} />
        <meshStandardMaterial map={backdropTex} roughness={0.85} />
      </mesh>
      {/* Red stage side curtains */}
      {[-4.1, 4.1].map((cx, i) => (
        <mesh key={i} position={[cx, 2.8, -4.4]} castShadow>
          <cylinderGeometry args={[0.7, 0.85, 3.9, 10]} />
          <meshToonMaterial color="#a81e1a" gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Rows of wooden bench seating inside the pavilion (~300 seats feel) */}
      {[-0.2, 1.4, 3.0, 4.6].map((bz, rowIdx) => (
        <group key={rowIdx}>
          {[-2.8, 2.8].map((bx, colIdx) => (
            <mesh key={colIdx} position={[bx, 0.48, bz]} castShadow receiveShadow>
              <boxGeometry args={[3.9, 0.36, 0.65]} />
              <meshToonMaterial color="#c9a57b" gradientMap={toonGrad} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 6 Polygonal Concrete Plinths & Red Botanical-Drape Pillars around perimeter */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 7.6;
        return (
          <group
            key={i}
            position={[Math.sin(angle) * r, 0, Math.cos(angle) * r]}
            rotation={[0, angle, 0]}
          >
            {/* Concrete plinth base */}
            <mesh position={[0, 0.45, 0]} castShadow>
              <boxGeometry args={[1.45, 0.9, 0.85]} />
              <meshToonMaterial color="#b3b3b0" gradientMap={toonGrad} />
            </mesh>
            {/* Red botanical-printed fabric column wrap */}
            <mesh position={[0, 2.75, 0]} castShadow>
              <boxGeometry args={[1.28, 3.7, 0.7]} />
              <meshStandardMaterial map={drapeTex} roughness={0.78} />
            </mesh>
          </group>
        );
      })}

      {/* Botanical-printed crimson curtain valance swags around top eave */}
      <mesh position={[0, 4.45, 0]} castShadow>
        <cylinderGeometry args={[7.95, 7.85, 1.25, 8, 1, true]} />
        <meshStandardMaterial
          map={drapeTex}
          roughness={0.75}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Large Polygonal Vibrant Crimson Tensioned Tent Roof (Ref 6) */}
      <mesh position={[0, 6.45, 0]} castShadow receiveShadow>
        <coneGeometry args={[8.4, 3.1, 8]} />
        <meshToonMaterial color="#e02e28" gradientMap={toonGrad} />
      </mesh>
      {/* Roof peak cap & circular wrought-iron emblem finial (Ref 6) */}
      <mesh position={[0, 8.2, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.35, 0.6, 10]} />
        <meshToonMaterial color="#d92923" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 8.95, 0]} castShadow>
        <torusGeometry args={[0.55, 0.055, 8, 20]} />
        <meshStandardMaterial color="#3c464f" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* 4 Tall Green Flagpoles with Red Pennants around front corners (Ref 6) */}
      {[
        [-7.2, 3.8],
        [-3.4, 7.2],
        [3.4, 7.2],
        [7.2, 3.8],
      ].map(([fx, fz], i) => (
        <group key={i} position={[fx, 0, fz]}>
          <mesh position={[0, 4.1, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 8.2, 6]} />
            <meshStandardMaterial color="#2a5743" roughness={0.6} />
          </mesh>
          <mesh position={[0.38, 7.55, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.26, 0.85, 3]} />
            <meshToonMaterial color="#d92923" gradientMap={toonGrad} />
          </mesh>
        </group>
      ))}

      <LandmarkBeacon landmark={landmark} height={10.8} />
    </group>
  );
}

/**
 * 5. Kokemus Exhibition Facility (Ref 7)
 *    - 3-story stepped modernist Nordic building with geometric grey-taupe vertical patchwork facade
 *    - Cascading green ivy draping over each terrace parapet
 *    - Ground-floor glass gallery + outdoor timber pergola terrace with teal awnings
 *    - Signature white sculpted "KOKEMUS" mound + white Moomintroll holding a red rose on front lawn
 */
function Kokemus({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const facadeTex = useMemo(() => getKokemusFacadeTexture(), []);

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Ground Floor (1F) wide base */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.8, 3.6, 9.8]} />
        <meshStandardMaterial map={facadeTex} roughness={0.85} />
      </mesh>
      {/* 2nd Floor stepped back */}
      <mesh position={[-0.4, 4.8, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[14.2, 2.8, 8.6]} />
        <meshStandardMaterial map={facadeTex} roughness={0.85} />
      </mesh>
      {/* 3rd Floor stepped back */}
      <mesh position={[-0.8, 7.8, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[13.4, 3.4, 7.4]} />
        <meshStandardMaterial map={facadeTex} roughness={0.85} />
      </mesh>

      {/* Crisp white horizontal terrace trim bands */}
      <mesh position={[0, 3.62, 0.1]}>
        <boxGeometry args={[15.0, 0.18, 10.0]} />
        <meshToonMaterial color="#e8e5de" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[-0.4, 6.22, -0.4]}>
        <boxGeometry args={[14.4, 0.18, 8.8]} />
        <meshToonMaterial color="#e8e5de" gradientMap={toonGrad} />
      </mesh>

      {/* Cascading green ivy / trailing vines draping over 1F, 2F & 3F parapets (Ref 7) */}
      {[-5.8, -3.6, -1.2, 1.4, 3.8, 5.6].map((ix, idx) => (
        <group key={idx}>
          <mesh position={[ix, 3.25, 5.02]} castShadow>
            <boxGeometry args={[0.9, 0.95 + (idx % 3) * 0.3, 0.18]} />
            <meshToonMaterial color="#5c7d48" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[ix - 0.3, 5.85, 3.92]} castShadow>
            <boxGeometry args={[0.85, 0.85 + ((idx + 1) % 3) * 0.25, 0.18]} />
            <meshToonMaterial color="#678a52" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[ix - 0.6, 9.15, 2.75]} castShadow>
            <boxGeometry args={[0.8, 0.75 + (idx % 2) * 0.3, 0.18]} />
            <meshToonMaterial color="#5c7d48" gradientMap={toonGrad} />
          </mesh>
        </group>
      ))}

      {/* Ground-floor dark-framed glass gallery windows & outdoor pergola terrace (Ref 7) */}
      <mesh position={[0, 1.55, 4.94]}>
        <boxGeometry args={[13.6, 2.5, 0.1]} />
        <meshStandardMaterial
          color="#263c47"
          emissive="#f0d590"
          emissiveIntensity={0.22}
          roughness={0.2}
        />
      </mesh>
      {/* Outdoor wooden terrace deck + pergola posts + teal rolled awnings (Ref 7) */}
      <mesh position={[-2.2, 0.22, 6.4]} receiveShadow>
        <boxGeometry args={[9.4, 0.44, 3.0]} />
        <meshToonMaterial color="#d8d3c8" gradientMap={toonGrad} />
      </mesh>
      {[-6.5, -3.5, -0.5, 2.2].map((px, i) => (
        <group key={i} position={[px, 0, 7.7]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <boxGeometry args={[0.2, 3.6, 0.2]} />
            <meshToonMaterial color="#6b4e38" gradientMap={toonGrad} />
          </mesh>
          {/* Vintage terrace lamp globe */}
          {i % 2 === 0 && (
            <mesh position={[0, 3.72, 0]}>
              <sphereGeometry args={[0.16, 8, 8]} />
              <meshStandardMaterial color="#fff4d1" emissive="#ffd57a" emissiveIntensity={0.6} />
            </mesh>
          )}
        </group>
      ))}
      <mesh position={[-2.15, 3.25, 7.7]} castShadow>
        <boxGeometry args={[9.2, 0.22, 0.22]} />
        <meshToonMaterial color="#6b4e38" gradientMap={toonGrad} />
      </mesh>
      {/* Teal-blue rolled sun awnings under pergola */}
      {[-5.0, -2.0, 0.85].map((ax, i) => (
        <mesh key={i} position={[ax, 2.9, 6.4]} rotation={[0.25, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 2.4, 8]} />
          <meshToonMaterial color="#1b7c87" gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Front Lawn White Sculpted "KOKEMUS" Mound + Moomin Holding a Red Rose (Ref 7) */}
      <group position={[4.6, 0, 8.6]} rotation={[0, -0.35, 0]}>
        {/* Sculpted smooth white cloud-like mound bench */}
        <mesh position={[0, 0.52, 0]} scale={[1.65, 0.65, 0.92]} castShadow receiveShadow>
          <sphereGeometry args={[1.1, 16, 12]} />
          <meshToonMaterial color="#f5f5f2" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[-1.15, 0.36, 0.08]} scale={[1.15, 0.48, 0.82]} castShadow>
          <sphereGeometry args={[0.92, 14, 10]} />
          <meshToonMaterial color="#f5f5f2" gradientMap={toonGrad} />
        </mesh>
        {/* White Moomintroll statue standing on the mound */}
        <group position={[0.55, 1.55, 0]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.28, 0.45, 8, 12]} />
            <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-0.18, 0.32, 0.2]} castShadow>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0.08, 0.62, 0]}>
            <capsuleGeometry args={[0.055, 0.14, 4, 8]} />
            <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-0.08, 0.62, 0]}>
            <capsuleGeometry args={[0.055, 0.14, 4, 8]} />
            <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
          </mesh>
          {/* Red rose held in Moomin's hand (Ref 7) */}
          <mesh position={[-0.36, 0.12, 0.25]} rotation={[0, 0, 0.35]}>
            <cylinderGeometry args={[0.015, 0.015, 0.34, 6]} />
            <meshToonMaterial color="#3c7a47" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-0.42, 0.28, 0.25]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshToonMaterial color="#d93250" gradientMap={toonGrad} />
          </mesh>
        </group>
      </group>

      <LandmarkBeacon landmark={landmark} height={12.8} />
    </group>
  );
}

/**
 * 6. Little My Store — "Pikku Myy kauppa" (小不點商店／遊樂屋)
 *    - Bright sunflower-yellow Nordic timber cabin rotated 180° so entrance faces away from river
 *    - Wide white-soffit pitched dark roof with twin gable spotlights
 *    - Crimson-red scalloped awning with white cursive "Pikku Myy kauppa"
 *    - Open white French doors revealing cozy warm interior, chandelier & Little My display table
 *    - Wrought-iron hanging signboard on the right, white wall line-art mural, 3 stacked wooden crates & left wire basket
 */
function LittleMyHouse({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);

  // Custom gable pediment geometry
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-3.2, 0);
    shape.lineTo(3.2, 0);
    shape.lineTo(0, 1.88);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 5.2, bevelEnabled: false });
    geo.translate(0, 0, -2.6);
    return geo;
  }, []);

  // Crimson-red awning texture with white script "Pikku Myy kauppa"
  const awningTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#c82c26';
    ctx.fillRect(0, 0, 512, 256);
    // Subtle canvas fabric highlight & bottom scallop shadow
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255,255,255,0.08)');
    grad.addColorStop(0.82, 'rgba(0,0,0,0.02)');
    grad.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#fff9f0';
    ctx.font = 'italic 600 44px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Pikku Myy kauppa', 256, 134);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  // Right-side wrought-iron hanging signboard texture
  const hangingSignTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#242120';
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e7c45a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(128, 128, 112, 0, Math.PI * 2);
    ctx.stroke();
    // Little sunflower + Little My bun silhouette emblem
    ctx.fillStyle = '#f5cb32';
    ctx.beginPath();
    ctx.arc(128, 92, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c82c26';
    ctx.beginPath();
    ctx.moveTo(114, 116);
    ctx.lineTo(142, 116);
    ctx.lineTo(150, 148);
    ctx.lineTo(106, 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff8e8';
    ctx.font = 'italic 700 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Pikku Myy', 128, 184);
    ctx.font = '600 20px Georgia, serif';
    ctx.fillText('kauppa', 128, 210);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  // White line-art mural of Little My & Sunflower on right yellow wall
  const muralTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, 256, 384);
    ctx.strokeStyle = 'rgba(255, 253, 244, 0.94)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Little My head & onion bun
    ctx.beginPath();
    ctx.arc(92, 112, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(92, 68, 16, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Little eyes & cheeky smile
    ctx.fillStyle = 'rgba(255, 253, 244, 0.94)';
    ctx.beginPath();
    ctx.arc(80, 108, 4, 0, Math.PI * 2);
    ctx.arc(104, 108, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(92, 120, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Little My dress
    ctx.beginPath();
    ctx.moveTo(72, 146);
    ctx.lineTo(54, 216);
    ctx.lineTo(130, 216);
    ctx.lineTo(112, 146);
    ctx.closePath();
    ctx.stroke();
    // Tall blooming sunflower beside her
    ctx.beginPath();
    ctx.moveTo(176, 355);
    ctx.quadraticCurveTo(184, 290, 174, 232);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(174, 206, 16, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(
        174 + Math.cos(a) * 28,
        206 + Math.sin(a) * 28,
        7,
        13,
        a + Math.PI / 2,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Rotate 180° so the entrance faces away from the river toward the plaza */}
      <group rotation={[0, Math.PI, 0]}>
        {/* Paved Stone Terrace Apron & Brown Doormat */}
        <mesh position={[0, 0.04, 0.4]} receiveShadow>
          <boxGeometry args={[8.4, 0.08, 7.0]} />
          <meshToonMaterial color="#e6dcd0" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0.095, 3.0]} receiveShadow>
          <boxGeometry args={[2.1, 0.03, 0.85]} />
          <meshToonMaterial color="#9a753f" gradientMap={toonGrad} />
        </mesh>

        {/* Grey Concrete Foundation Plinth */}
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.48, 0.4, 5.26]} />
          <meshToonMaterial color="#c4c2bc" gradientMap={toonGrad} />
        </mesh>

        {/* Sunflower-Yellow Timber Cabin Walls (with open central doorway) */}
        {/* Left Front Wall */}
        <mesh position={[-2.1, 2.02, 2.48]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 3.24, 0.24]} />
          <meshToonMaterial color="#f5cb32" gradientMap={toonGrad} />
        </mesh>
        {/* Right Front Wall */}
        <mesh position={[2.1, 2.02, 2.48]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 3.24, 0.24]} />
          <meshToonMaterial color="#f5cb32" gradientMap={toonGrad} />
        </mesh>
        {/* Doorway Header Wall */}
        <mesh position={[0, 3.26, 2.48]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.76, 0.24]} />
          <meshToonMaterial color="#f5cb32" gradientMap={toonGrad} />
        </mesh>
        {/* Back Wall */}
        <mesh position={[0, 2.02, -2.48]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 3.24, 0.24]} />
          <meshToonMaterial color="#f5cb32" gradientMap={toonGrad} />
        </mesh>
        {/* Left & Right Side Walls */}
        <mesh position={[-3.08, 2.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 3.24, 5.2]} />
          <meshToonMaterial color="#f5cb32" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[3.08, 2.02, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 3.24, 5.2]} />
          <meshToonMaterial color="#f5cb32" gradientMap={toonGrad} />
        </mesh>

        {/* Triangular Gable Pediment */}
        <mesh geometry={gableGeo} position={[0, 3.62, 0]} castShadow receiveShadow>
          <meshToonMaterial color="#f5cb32" gradientMap={toonGrad} />
        </mesh>

        {/* Vertical Timber Plank Grooves & White Corner Trim */}
        {[-2.8, -2.35, -1.9, -1.45, 1.45, 1.9, 2.35, 2.8].map((px, i) => (
          <mesh key={i} position={[px, 2.02, 2.61]}>
            <boxGeometry args={[0.03, 3.2, 0.02]} />
            <meshBasicMaterial color="#e0b220" />
          </mesh>
        ))}
        {[-3.17, 3.17].map((cx, i) => (
          <mesh key={i} position={[cx, 2.02, 2.55]}>
            <boxGeometry args={[0.14, 3.28, 0.14]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
        ))}

        {/* Wide White-Soffit Pitched Gable Roof */}
        {/* Left Roof Slope */}
        <group position={[-2.06, 4.54, 0]} rotation={[0, 0, 0.52]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.6, 0.14, 6.4]} />
            <meshToonMaterial color="#2c2826" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[4.58, 0.12, 6.38]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
        </group>
        {/* Right Roof Slope */}
        <group position={[2.06, 4.54, 0]} rotation={[0, 0, -0.52]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.6, 0.14, 6.4]} />
            <meshToonMaterial color="#2c2826" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[4.58, 0.12, 6.38]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
        </group>
        {/* Ridge Cap & Twin Black Gable Spotlights */}
        <mesh position={[0, 5.66, 0]}>
          <boxGeometry args={[0.26, 0.16, 6.44]} />
          <meshToonMaterial color="#2c2826" gradientMap={toonGrad} />
        </mesh>
        {[-0.55, 0.55].map((sx, i) => (
          <mesh key={i} position={[sx, 5.08, 2.86]} rotation={[0.45, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 0.2, 8]} />
            <meshStandardMaterial color="#1f1f1f" roughness={0.5} />
          </mesh>
        ))}

        {/* Crimson-Red Scalloped Awning ("Pikku Myy kauppa") */}
        <group position={[0, 3.24, 2.88]}>
          <mesh rotation={[0.28, 0, 0]} castShadow>
            <boxGeometry args={[2.56, 0.96, 0.08]} />
            {awningTex ? (
              <meshStandardMaterial map={awningTex} roughness={0.78} />
            ) : (
              <meshToonMaterial color="#c82c26" gradientMap={toonGrad} />
            )}
          </mesh>
          {/* Scalloped Valance Trim along Bottom of Awning */}
          {Array.from({ length: 11 }).map((_, idx) => (
            <mesh
              key={idx}
              position={[-1.15 + idx * 0.23, -0.49, 0.14]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.115, 0.115, 0.06, 10]} />
              <meshToonMaterial color="#b6241f" gradientMap={toonGrad} />
            </mesh>
          ))}
        </group>

        {/* White Door Frame & Twin Open White Glass French Doors */}
        <mesh position={[0, 2.91, 2.58]}>
          <boxGeometry args={[2.22, 0.12, 0.12]} />
          <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
        </mesh>
        {/* Left Open French Door */}
        <group position={[-1.02, 1.62, 2.6]} rotation={[0, -2.05, 0]}>
          <mesh position={[0.48, 0, 0]} castShadow>
            <boxGeometry args={[0.96, 2.46, 0.07]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0.48, 0.42, 0]}>
            <boxGeometry args={[0.72, 1.15, 0.085]} />
            <meshStandardMaterial color="#dcebf2" transparent opacity={0.48} roughness={0.15} />
          </mesh>
          <mesh position={[0.48, -0.65, 0]}>
            <boxGeometry args={[0.72, 0.72, 0.085]} />
            <meshStandardMaterial color="#dcebf2" transparent opacity={0.48} roughness={0.15} />
          </mesh>
        </group>
        {/* Right Open French Door */}
        <group position={[1.02, 1.62, 2.6]} rotation={[0, 2.05, 0]}>
          <mesh position={[-0.48, 0, 0]} castShadow>
            <boxGeometry args={[0.96, 2.46, 0.07]} />
            <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-0.48, 0.42, 0]}>
            <boxGeometry args={[0.72, 1.15, 0.085]} />
            <meshStandardMaterial color="#dcebf2" transparent opacity={0.48} roughness={0.15} />
          </mesh>
          <mesh position={[-0.48, -0.65, 0]}>
            <boxGeometry args={[0.72, 0.72, 0.085]} />
            <meshStandardMaterial color="#dcebf2" transparent opacity={0.48} roughness={0.15} />
          </mesh>
        </group>

        {/* Cozy Warm Interior visible through Open Doors */}
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[5.9, 0.06, 4.7]} />
          <meshToonMaterial color="#c9b492" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 2.0, -2.32]}>
          <planeGeometry args={[5.8, 3.1]} />
          <meshStandardMaterial color="#f0d9ad" emissive="#e3b868" emissiveIntensity={0.22} />
        </mesh>
        {/* Warm Interior Chandelier */}
        <group position={[0, 3.05, 0.55]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.5, 6]} />
            <meshStandardMaterial color="#c9a55c" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.36, 0.03, 6, 16]} />
            <meshStandardMaterial color="#d8b566" metalness={0.6} roughness={0.3} />
          </mesh>
          {[0, 1, 2, 3, 4].map((bi) => {
            const a = (bi / 5) * Math.PI * 2;
            return (
              <mesh key={bi} position={[Math.cos(a) * 0.36, 0.08, Math.sin(a) * 0.36]}>
                <sphereGeometry args={[0.065, 8, 8]} />
                <meshStandardMaterial color="#fff7d6" emissive="#ffda75" emissiveIntensity={1.6} />
              </mesh>
            );
          })}
          <pointLight position={[0, -0.2, 0.3]} color="#ffe09e" intensity={3.2} distance={8} />
        </group>
        {/* Central Round Display Table with Little My Figurine */}
        <group position={[0, 0.45, 0.5]}>
          <mesh position={[0, 0.38, 0]}>
            <cylinderGeometry args={[0.14, 0.22, 0.76, 10]} />
            <meshToonMaterial color="#4a3424" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 0.78, 0]}>
            <cylinderGeometry args={[0.72, 0.72, 0.08, 16]} />
            <meshToonMaterial color="#593c28" gradientMap={toonGrad} />
          </mesh>
          {/* Tiny Little My Figurine on Display Table */}
          <mesh position={[0, 1.0, 0]}>
            <coneGeometry args={[0.16, 0.38, 10]} />
            <meshToonMaterial color="#c82c26" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 1.24, 0]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshToonMaterial color="#f9e2cc" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 1.38, 0]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshToonMaterial color="#b3542d" gradientMap={toonGrad} />
          </mesh>
        </group>

        {/* Twin Vintage Wall Sconces Flanking the Red Awning */}
        {[-1.72, 1.72].map((lx, i) => (
          <group key={i} position={[lx, 2.94, 2.66]}>
            <mesh position={[0, 0.06, 0]}>
              <coneGeometry args={[0.15, 0.1, 10]} />
              <meshStandardMaterial color="#232323" roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <sphereGeometry args={[0.065, 8, 8]} />
              <meshStandardMaterial color="#fff6d4" emissive="#ffd873" emissiveIntensity={1.1} />
            </mesh>
          </group>
        ))}

        {/* Right Side: Wrought-Iron Hanging Signboard ("門口的右方門牌") */}
        <group position={[3.22, 2.98, 2.25]}>
          {/* Black wrought-iron wall mounting plate & horizontal scroll arm */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.06, 0.72, 0.08]} />
            <meshStandardMaterial color="#1f1e1e" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0.36, 0.24, 0]}>
            <boxGeometry args={[0.72, 0.06, 0.06]} />
            <meshStandardMaterial color="#1f1e1e" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0.24, -0.04, 0]} rotation={[0, 0, 0.65]}>
            <boxGeometry args={[0.56, 0.045, 0.045]} />
            <meshStandardMaterial color="#1f1e1e" metalness={0.5} roughness={0.5} />
          </mesh>
          {/* Hanging Round Vintage Signboard */}
          <mesh position={[0.42, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.06, 20]} />
            {hangingSignTex ? (
              <meshStandardMaterial map={hangingSignTex} roughness={0.55} />
            ) : (
              <meshStandardMaterial color="#262321" roughness={0.5} />
            )}
          </mesh>
        </group>

        {/* Right Front Wall: White Hand-Drawn Line-Art Mural (Little My & Sunflower) */}
        {muralTex && (
          <mesh position={[2.22, 1.56, 2.62]}>
            <planeGeometry args={[1.15, 1.72]} />
            <meshBasicMaterial map={muralTex} transparent depthWrite={false} />
          </mesh>
        )}

        {/* Bottom-Right: 3 Stacked Rustic Wooden Crates */}
        {[
          { pos: [1.85, 0.34, 2.92] as [number, number, number], size: [0.56, 0.52, 0.46] as [number, number, number], rot: 0.05 },
          { pos: [2.46, 0.32, 2.88] as [number, number, number], size: [0.58, 0.48, 0.48] as [number, number, number], rot: -0.08 },
          { pos: [2.36, 0.78, 2.86] as [number, number, number], size: [0.52, 0.44, 0.44] as [number, number, number], rot: 0.04 },
        ].map((crate, i) => (
          <mesh key={i} position={crate.pos} rotation={[0, crate.rot, 0]} castShadow receiveShadow>
            <boxGeometry args={crate.size} />
            <meshToonMaterial color="#96662f" gradientMap={toonGrad} />
          </mesh>
        ))}

        {/* Left Front Wall: Small Black Wire Wall Basket */}
        <mesh position={[-2.15, 1.65, 2.66]} rotation={[0, 0, Math.PI]}>
          <cylinderGeometry args={[0.26, 0.16, 0.24, 10, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#242424" wireframe />
        </mesh>
      </group>

      <LandmarkBeacon landmark={landmark} height={7.6} />
    </group>
  );
}

/** 7. Hobgoblin's Zipline Lookout Tower */
function ZiplineTower({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {[
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 5.5, pz]} castShadow>
          <cylinderGeometry args={[0.25, 0.3, 11, 8]} />
          <meshToonMaterial color="#7d5c3e" gradientMap={toonGrad} />
        </mesh>
      ))}
      <mesh position={[0, 10.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.5, 4.4]} />
        <meshToonMaterial color="#b3885d" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 13.8, 0]} castShadow>
        <coneGeometry args={[3.4, 2.2, 6]} />
        <meshToonMaterial color="#5c856d" gradientMap={toonGrad} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={16.0} />
    </group>
  );
}

/**
 * 8. Lonely Mountain Observatory (Ref 13)
 *    - Craggy grey rocky mountain peak
 *    - Pale sage-cream cylindrical tower with small arched door & upper window
 *    - Overhanging circular gallery with dark-iron railing, ribbed pale-green dome & green top finial
 *    - 3 black silhouette cutouts (Moomintroll, Sniff, Snufkin) climbing the rocky slope!
 */
function Observatory({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Craggy grey rocky peak (multi-rock cluster matching Ref 13) */}
      <mesh position={[0, 1.35, 0]} scale={[5.6, 2.4, 5.2]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 1]} />
        <meshToonMaterial color="#8d969c" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[2.8, 0.9, 1.6]} scale={[2.6, 1.6, 2.4]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 1]} />
        <meshToonMaterial color="#7e878e" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[-2.6, 0.85, 1.3]} scale={[2.4, 1.5, 2.2]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 1]} />
        <meshToonMaterial color="#969ea3" gradientMap={toonGrad} />
      </mesh>

      {/* Pale sage-cream cylindrical observatory tower (Ref 13) */}
      <mesh position={[0, 5.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.15, 2.45, 5.4, 20]} />
        <meshToonMaterial color="#dce3ca" gradientMap={toonGrad} />
      </mesh>

      {/* Small arched dark-wood door at tower base + tiny arched upper window (Ref 13) */}
      <mesh position={[0.45, 3.25, 2.34]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.65, 1.15, 0.12]} />
        <meshToonMaterial color="#59463b" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0.35, 6.45, 2.18]} rotation={[0, 0.16, 0]}>
        <boxGeometry args={[0.38, 0.56, 0.12]} />
        <meshToonMaterial color="#4a3c35" gradientMap={toonGrad} />
      </mesh>

      {/* Overhanging circular gallery deck + dark iron railing */}
      <mesh position={[0, 8.05, 0]} castShadow>
        <cylinderGeometry args={[2.62, 2.52, 0.28, 22]} />
        <meshToonMaterial color="#c6cfb5" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 8.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.46, 0.045, 8, 28]} />
        <meshStandardMaterial color="#3c464f" metalness={0.5} roughness={0.4} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 2.46, 8.45, Math.sin(a) * 2.46]}>
            <cylinderGeometry args={[0.03, 0.03, 0.65, 6]} />
            <meshStandardMaterial color="#3c464f" metalness={0.5} roughness={0.4} />
          </mesh>
        );
      })}

      {/* Ribbed pale-green dome + green-tipped observatory finial (Ref 13) */}
      <mesh position={[0, 8.15, 0]} castShadow>
        <sphereGeometry args={[2.18, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshToonMaterial color="#c4cfbc" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 10.55, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 0.55, 10]} />
        <meshToonMaterial color="#67b878" gradientMap={toonGrad} />
      </mesh>

      {/* 3 Black Silhouette Cutouts Climbing Lonely Mountain (Moomin, Sniff, Snufkin — Ref 13) */}
      <group position={[2.65, 2.35, 2.75]} rotation={[0, -0.32, 0]}>
        {/* Moomintroll silhouette */}
        <mesh position={[-0.75, 0.55, 0]} castShadow>
          <capsuleGeometry args={[0.24, 0.42, 4, 8]} />
          <meshStandardMaterial color="#27323b" roughness={0.8} />
        </mesh>
        {/* Sniff silhouette (tall ears) */}
        <group position={[0.05, 0.35, 0.2]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.16, 0.58, 4, 8]} />
            <meshStandardMaterial color="#27323b" roughness={0.8} />
          </mesh>
          <mesh position={[-0.08, 0.55, 0]} rotation={[0, 0, 0.25]}>
            <coneGeometry args={[0.06, 0.3, 5]} />
            <meshStandardMaterial color="#27323b" roughness={0.8} />
          </mesh>
          <mesh position={[0.08, 0.55, 0]} rotation={[0, 0, -0.25]}>
            <coneGeometry args={[0.06, 0.3, 5]} />
            <meshStandardMaterial color="#27323b" roughness={0.8} />
          </mesh>
        </group>
        {/* Snufkin silhouette (pointed hat & cloak) */}
        <group position={[0.85, -0.05, 0.42]}>
          <mesh castShadow>
            <coneGeometry args={[0.28, 0.65, 6]} />
            <meshStandardMaterial color="#27323b" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <coneGeometry args={[0.24, 0.36, 6]} />
            <meshStandardMaterial color="#27323b" roughness={0.8} />
          </mesh>
        </group>
      </group>

      <LandmarkBeacon landmark={landmark} height={12.4} />
    </group>
  );
}

/**
 * 9. Hemulen's Playground (Ref 14 — Dedicated Multi-Level Adventure Treehouse)
 *    - 3-tier rustic natural-timber treehouse decks built around a soaring pine tree
 *    - Organic crooked vertical wooden-branch picket railings & pointed fairy-hat post caps
 *    - Cozy peaked-roof treehouse cabin on the 3rd tier
 *    - Curved open spiral slide (front-left) + enclosed red tube slide (front-right) + hammock
 */
function HemulensPlayground({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Wood-chip playground ground pad */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[7.4, 7.6, 0.08, 16]} />
        <meshToonMaterial color="#c9ab81" gradientMap={toonGrad} />
      </mesh>

      {/* Main Support Timber Stilts */}
      {[
        [-4.2, -2.4],
        [0, -2.6],
        [4.2, -2.4],
        [-4.2, 2.4],
        [-0.8, 2.6],
        [4.2, 2.4],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 2.1, pz]} castShadow>
          <cylinderGeometry args={[0.22, 0.28, 4.2, 8]} />
          <meshToonMaterial color="#8f633d" gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Tier 1 Main Wooden Deck (y = 2.35) */}
      <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.6, 0.3, 5.8]} />
        <meshToonMaterial color="#a6784b" gradientMap={toonGrad} />
      </mesh>

      {/* Organic vertical branch picket fence along Tier 1 front */}
      {Array.from({ length: 24 }).map((_, i) => {
        const x = -4.5 + i * 0.39;
        const tilt = ((i % 5) - 2) * 0.045;
        return (
          <mesh key={i} position={[x, 3.1, 2.82]} rotation={[0, 0, tilt]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 1.35 + (i % 3) * 0.12, 5]} />
            <meshToonMaterial color="#b88c5c" gradientMap={toonGrad} />
          </mesh>
        );
      })}
      <mesh position={[0, 3.65, 2.82]}>
        <boxGeometry args={[9.4, 0.1, 0.1]} />
        <meshToonMaterial color="#8c623b" gradientMap={toonGrad} />
      </mesh>

      {/* Tier 2 Upper Deck (y = 4.35) */}
      <mesh position={[0.2, 4.35, -0.4]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 0.28, 4.2]} />
        <meshToonMaterial color="#9c6f44" gradientMap={toonGrad} />
      </mesh>
      {Array.from({ length: 18 }).map((_, i) => {
        const x = -3.2 + i * 0.4;
        return (
          <mesh
            key={i}
            position={[x, 5.05, 1.62]}
            rotation={[0, 0, ((i % 3) - 1) * 0.05]}
            castShadow
          >
            <cylinderGeometry args={[0.04, 0.05, 1.25, 5]} />
            <meshToonMaterial color="#bd9364" gradientMap={toonGrad} />
          </mesh>
        );
      })}

      {/* Tier 3 Top Storybook Peaked-Roof Treehouse Cabin (Ref 14) */}
      <group position={[-0.2, 5.75, -0.5]}>
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 2.1, 2.4]} />
          <meshToonMaterial color="#e0cba8" gradientMap={toonGrad} />
        </mesh>
        {/* Curved fairytale peaked timber roof */}
        <mesh position={[-0.85, 2.25, 0]} rotation={[0, 0, 0.72]} castShadow>
          <boxGeometry args={[2.1, 0.22, 2.85]} />
          <meshToonMaterial color="#b07443" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0.85, 2.25, 0]} rotation={[0, 0, -0.72]} castShadow>
          <boxGeometry args={[2.1, 0.22, 2.85]} />
          <meshToonMaterial color="#b07443" gradientMap={toonGrad} />
        </mesh>
        {/* Arched doorway & round attic window */}
        <mesh position={[0, 0.55, 1.24]}>
          <boxGeometry args={[0.72, 1.25, 0.08]} />
          <meshToonMaterial color="#593c28" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 1.52, 1.24]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.08, 12]} />
          <meshToonMaterial color="#593c28" gradientMap={toonGrad} />
        </mesh>
      </group>

      {/* Tall Whimsical Corner Poles with Pointed Fairy-Hat Bark Caps (Ref 14) */}
      {[
        [-4.55, 2.55, 6.2],
        [-3.6, 1.4, 7.3],
        [3.65, 1.4, 6.9],
        [4.55, 2.55, 5.4],
      ].map(([cx, cz, ch], i) => (
        <group key={i} position={[cx, 0, cz]}>
          <mesh position={[0, ch / 2, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.2, ch, 7]} />
            <meshToonMaterial color="#966c44" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, ch + 0.35, 0]} castShadow>
            <coneGeometry args={[0.48, 0.85, 8]} />
            <meshToonMaterial color="#785436" gradientMap={toonGrad} />
          </mesh>
        </group>
      ))}

      {/* Soaring Pine Tree rising right through the treehouse (Ref 14) */}
      <group position={[2.2, 0, -1.2]}>
        <mesh position={[0, 6.2, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.42, 12.4, 8]} />
          <meshToonMaterial color="#6e4f38" gradientMap={toonGrad} />
        </mesh>
        {[8.8, 10.6, 12.2].map((ty, i) => (
          <mesh key={i} position={[0, ty, 0]} castShadow>
            <coneGeometry args={[2.8 - i * 0.65, 2.6, 9]} />
            <meshToonMaterial color="#4e7848" gradientMap={toonGrad} />
          </mesh>
        ))}
      </group>

      {/* Curved Open Spiral Slide on Front-Left (Ref 14) */}
      <group position={[-2.95, 0, 3.15]}>
        <mesh position={[0, 2.1, -0.25]} rotation={[0.45, -0.35, 0.2]} castShadow>
          <cylinderGeometry args={[0.55, 0.6, 1.6, 10, 1, true, 0, Math.PI]} />
          <meshToonMaterial color="#c7664a" gradientMap={toonGrad} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.25, 1.05, 0.55]} rotation={[0.7, 0.25, -0.15]} castShadow>
          <cylinderGeometry args={[0.55, 0.62, 1.9, 10, 1, true, 0, Math.PI]} />
          <meshToonMaterial color="#d47a5b" gradientMap={toonGrad} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Enclosed Red Tube Slide emerging underneath Right Deck (Ref 14) */}
      <mesh position={[1.15, 1.15, 2.4]} rotation={[0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.56, 0.56, 2.8, 14]} />
        <meshToonMaterial color="#b84a40" gradientMap={toonGrad} />
      </mesh>
      {/* Cozy Red Woven Hammock slung under the main deck */}
      <mesh position={[-0.5, 0.72, 1.6]} rotation={[0, 0, 0.08]}>
        <boxGeometry args={[2.1, 0.08, 0.85]} />
        <meshToonMaterial color="#b53b35" gradientMap={toonGrad} />
      </mesh>

      <LandmarkBeacon landmark={landmark} height={14.2} />
    </group>
  );
}

/**
 * 10. Peninsula Lighthouse (Refs 11 & 12 — Exterior + Peekable Interior!)
 *     - Tapered smooth off-white stucco tower with deep-red top balcony ring & glass lantern room
 *     - Open arched double wooden doors at the base revealing Moominmamma's interior:
 *       blue-rose & furniture hand-painted wall mural, vertical iron ladder with red-white striped apron,
 *       wooden table with paint cans, black handbag, overturned wooden bucket & warm glowing lantern!
 *     - Rocky stone embankment, white concrete steps & black iron overlook railing
 */
function Lighthouse({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const muralTex = useMemo(() => getLighthouseMuralTexture(), []);
  const beamRef = useRef<THREE.Group>(null);
  const beamMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lanternMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    if (beamRef.current) {
      beamRef.current.rotation.y += delta * 0.85;
    }
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);
    if (beamMatRef.current) {
      beamMatRef.current.opacity = 0.06 + tod.nightFactor * 0.42;
    }
    if (lanternMatRef.current) {
      lanternMatRef.current.emissiveIntensity = 0.3 + tod.windowEmissive * 1.15;
    }
  });

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Natural rocky embankment & white concrete platform (Ref 11) */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.4, 4.1, 0.9, 16]} />
        <meshToonMaterial color="#8f8679" gradientMap={toonGrad} />
      </mesh>
      {/* White concrete entry steps facing West/South-West toward walkway (-X) */}
      {[0, 1, 2].map((s) => (
        <mesh key={s} position={[-2.95 - s * 0.36, 0.68 - s * 0.22, 0]} receiveShadow>
          <boxGeometry args={[0.42, 0.22, 1.9]} />
          <meshToonMaterial color="#e8e6e0" gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Lower Hollow Interior Room Shell (open arch facing -X so players can peek inside! Ref 12) */}
      <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[2.32, 2.52, 3.7, 24, 1, true, Math.PI * 0.68, Math.PI * 1.64]}
        />
        <meshToonMaterial
          color="#f2efe6"
          gradientMap={toonGrad}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Interior floor & wooden beam ceiling */}
      <mesh position={[0, 0.92, 0]} receiveShadow>
        <cylinderGeometry args={[2.45, 2.45, 0.08, 20]} />
        <meshToonMaterial color="#dbd6cb" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 4.55, 0]}>
        <cylinderGeometry args={[2.3, 2.3, 0.14, 20]} />
        <meshToonMaterial color="#6e5a47" gradientMap={toonGrad} />
      </mesh>

      {/* === LIGHTHOUSE INTERIOR DETAILS (Ref 12 — visible right through open doors!) === */}
      {/* Curved Moominmamma Blue-Rose & Furniture Mural on back inner wall (+X) */}
      <mesh position={[1.45, 2.45, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.5, 1.9]} />
        <meshStandardMaterial map={muralTex} roughness={0.9} />
      </mesh>
      {/* Dark iron vertical ladder climbing up to the ceiling hatch */}
      <group position={[0.75, 2.7, -0.95]} rotation={[0, -0.45, 0]}>
        {[-0.24, 0.24].map((lx, i) => (
          <mesh key={i} position={[lx, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 3.6, 6]} />
            <meshStandardMaterial color="#2b2b2b" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
        {[-1.3, -0.85, -0.4, 0.05, 0.5, 0.95, 1.4].map((ry, i) => (
          <mesh key={i} position={[0, ry, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.5, 6]} />
            <meshStandardMaterial color="#2b2b2b" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
        {/* Moominmamma's Red-and-White Striped Apron draped on ladder (Ref 12) */}
        <mesh position={[0.1, -0.92, 0.06]}>
          <boxGeometry args={[0.38, 0.62, 0.05]} />
          <meshToonMaterial color="#d43d35" gradientMap={toonGrad} />
        </mesh>
        {[-1.08, -0.92, -0.76].map((sy, i) => (
          <mesh key={i} position={[0.1, sy, 0.095]}>
            <boxGeometry args={[0.38, 0.06, 0.02]} />
            <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
          </mesh>
        ))}
      </group>
      {/* Rustic wooden table with paint cans */}
      <group position={[1.05, 1.38, 0]}>
        <mesh position={[0, 0.32, 0]} castShadow>
          <boxGeometry args={[0.65, 0.08, 1.05]} />
          <meshToonMaterial color="#9e7850" gradientMap={toonGrad} />
        </mesh>
        {[
          [-0.25, -0.42],
          [0.25, -0.42],
          [-0.25, 0.42],
          [0.25, 0.42],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, -0.05, lz]}>
            <boxGeometry args={[0.08, 0.72, 0.08]} />
            <meshToonMaterial color="#876340" gradientMap={toonGrad} />
          </mesh>
        ))}
        {/* Small paint cans on table */}
        <mesh position={[0, 0.46, -0.22]}>
          <cylinderGeometry args={[0.09, 0.09, 0.2, 8]} />
          <meshStandardMaterial color="#6e8ca3" roughness={0.5} />
        </mesh>
        <mesh position={[0.08, 0.45, 0.24]}>
          <cylinderGeometry args={[0.08, 0.08, 0.18, 8]} />
          <meshStandardMaterial color="#4a6375" roughness={0.5} />
        </mesh>
      </group>
      {/* Moominmamma's Black Handbag on the floor (Ref 12) */}
      <mesh position={[0.62, 1.12, 0.42]} castShadow>
        <boxGeometry args={[0.24, 0.3, 0.36]} />
        <meshStandardMaterial color="#1f2124" roughness={0.45} />
      </mesh>
      {/* Wooden crate + warm glowing brass lantern on the right (Ref 12) */}
      <group position={[0.55, 1.15, 1.15]}>
        <mesh castShadow>
          <boxGeometry args={[0.55, 0.42, 0.55]} />
          <meshToonMaterial color="#7d6042" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 0.38, 8]} />
          <meshStandardMaterial
            color="#ffdf8e"
            emissive="#ffae38"
            emissiveIntensity={1.2}
          />
        </mesh>
        <pointLight position={[0, 0.55, 0]} color="#ffbe5c" intensity={2.5} distance={6} />
      </group>

      {/* Swung-Open Arched Brown Wooden Double Doors facing -X (Refs 11 & 12) */}
      <mesh position={[-2.52, 2.25, -0.95]} rotation={[0, -0.75, 0]} castShadow>
        <boxGeometry args={[0.12, 2.65, 0.95]} />
        <meshToonMaterial color="#75492c" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[-2.52, 2.25, 0.95]} rotation={[0, 0.75, 0]} castShadow>
        <boxGeometry args={[0.12, 2.65, 0.95]} />
        <meshToonMaterial color="#75492c" gradientMap={toonGrad} />
      </mesh>

      {/* Upper Smooth Tapered Off-White Stucco Tower (Ref 11 — clean white, no middle red band) */}
      <mesh position={[0, 8.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.82, 2.32, 7.3, 24]} />
        <meshToonMaterial color="#f2efe6" gradientMap={toonGrad} />
      </mesh>

      {/* Staggered deep-set dark-framed arched windows along tower */}
      {[
        [10.2, 0],
        [7.4, 2.1],
        [5.6, -1.9],
        [2.6, 1.4],
      ].map(([wy, ang], i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 2.1, wy, Math.sin(ang) * 2.1]}
          rotation={[0, -ang + Math.PI / 2, 0]}
        >
          <boxGeometry args={[0.42, 0.82, 0.14]} />
          <meshStandardMaterial color="#3c464f" roughness={0.5} />
        </mesh>
      ))}

      {/* Deep Red-Terracotta Balcony Ring & Black Iron Gallery Railing (Ref 11) */}
      <mesh position={[0, 11.95, 0]} castShadow>
        <cylinderGeometry args={[2.16, 2.02, 0.45, 22]} />
        <meshToonMaterial color="#b84240" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 12.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.08, 0.04, 8, 28]} />
        <meshStandardMaterial color="#2b2e33" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Glass Lantern Room with Vertical Iron Mullions */}
      <mesh position={[0, 12.85, 0]}>
        <cylinderGeometry args={[1.55, 1.55, 1.5, 16]} />
        <meshStandardMaterial
          ref={lanternMatRef}
          color="#fff0b3"
          emissive="#f5c647"
          emissiveIntensity={0.6}
        />
      </mesh>
      <group ref={beamRef} position={[0, 12.85, 0]}>
        <mesh position={[5.8, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[1.8, 10.5, 12, 1, true]} />
          <meshBasicMaterial
            ref={beamMatRef}
            color="#ffe99c"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Domed Copper-Brown Cap & White Finial Ball + Spire (Ref 11) */}
      <mesh position={[0, 13.6, 0]} castShadow>
        <sphereGeometry args={[1.62, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshToonMaterial color="#8c7a62" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 15.35, 0]}>
        <sphereGeometry args={[0.18, 10, 10]} />
        <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 15.85, 0]}>
        <cylinderGeometry args={[0.02, 0.04, 0.85, 8]} />
        <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
      </mesh>

      {/* Black Iron Safety Fence along the lakeside edge (Ref 11) */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = -0.8 + i * 0.42;
        const r = 3.85;
        return (
          <mesh key={i} position={[Math.cos(a) * r, 1.15, Math.sin(a) * r]}>
            <cylinderGeometry args={[0.035, 0.035, 1.1, 6]} />
            <meshStandardMaterial color="#25282c" metalness={0.5} roughness={0.5} />
          </mesh>
        );
      })}

      <LandmarkBeacon landmark={landmark} height={17.2} />
    </group>
  );
}

/**
 * 11. Snufkin's Tent (Ref 15 enhanced details)
 *     - Raised square weathered wooden-plank deck edged with vertical short round log posts
 *     - Deep forest-green canvas conical tent with parted flaps & wooden cot inside
 *     - Snufkin statue sitting on a fallen log in front (green conical hat, olive cloak, yellow scarf, pipe)
 *     - Stone-ringed pyramid twig campfire, tree-stump stool & rustic split-log bench
 */
/** Always-front-facing 2D storybook Snufkin cutout (preserves 339:512 aspect ratio) */
function Snufkin2DBillboard({
  position,
}: {
  position: [number, number, number];
}) {
  const texture = useTexture('/images/characters/snufkin.png');
  texture.colorSpace = THREE.SRGBColorSpace;
  const groupRef = useRef<THREE.Group>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  const height = 1.95;
  const width = height * (339 / 512);

  useFrame(({ camera }) => {
    if (!groupRef.current) return;
    groupRef.current.getWorldPosition(worldPos);
    groupRef.current.rotation.y = Math.atan2(
      camera.position.x - worldPos.x,
      camera.position.z - worldPos.z
    );
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Soft ground shadow underneath Snufkin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[width * 0.44, 20]} />
        <meshBasicMaterial color="#1f362c" transparent opacity={0.22} />
      </mesh>
      {/* Front-facing 2D illustrated Snufkin cutout */}
      <mesh position={[0, height / 2, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          alphaTest={0.28}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function SnufkinsTent({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const flameRef = useRef<THREE.Mesh>(null);

  const mistGroupRef = useRef<THREE.Group>(null);
  const streamMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const tmpWaterCol = useMemo(() => new THREE.Color(), []);

  const streamTex = useMemo(() => {
    const tex = getFlowingStreamTexture().clone();
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 1);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Continuous 3D mountain-to-lake stream with genuine perspective & atmospheric depth (遠近層次):
  // - Hugs the exact triangular facet of Mountain 1 ([-26, 26, -120], r=48, h=56, 5-sided cone)
  // - Strong perspective taper: slender silvery spring near summit (0.24m) -> mid cascade -> wide foreground creek (1.45m -> 2.2m)
  // - Atmospheric vertex colors: misty glacier-white high on distant peak -> soft spring aqua mid-slope -> rich Lake Miyazawa hue in valley + feathered alpha into lake
  const { streamGeo, bankGeo, streamRocks, mistPuffs, footPos } = useMemo(() => {
    const mCx = -5.94; // Mountain 1 center X relative to Snufkin's Tent (-26 - (-20.06))
    const mCz = -65.6; // Mountain 1 center Z relative to Snufkin's Tent (-120 - (-54.4))
    const coneR = 48;
    const coneH = 56;
    const apexY = 54;
    const cos36 = Math.cos((36 * Math.PI) / 180);

    // Exact surface point on the front-east facet (0°..72°) of the 5-sided mountain cone
    const onMountainSlope = (y: number, thetaDeg: number, outward = 0.36) => {
      const rVertex = (coneR * (apexY - y)) / coneH;
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const rFacet = (rVertex * cos36) / Math.cos((36 * Math.PI) / 180 - thetaRad);
      const dist = rFacet + outward;
      return new THREE.Vector3(
        mCx + Math.sin(thetaRad) * dist,
        y,
        mCz + Math.cos(thetaRad) * dist
      );
    };

    const footPt = onMountainSlope(0.072, 10.5, 0.75);

    // Natural winding mountain ravine -> valley creek -> Snufkin's footbridge -> Lake Miyazawa
    const mountainCurve = new THREE.CatmullRomCurve3([
      onMountainSlope(48.5, 7.5, 0.25), // High distant snowy spring
      onMountainSlope(39.0, 12.0, 0.3), // Upper alpine bend
      onMountainSlope(28.5, 8.2, 0.34), // Mid-upper slope
      onMountainSlope(18.0, 13.5, 0.38), // Mid-slope cascade
      onMountainSlope(8.5, 9.6, 0.44), // Lower cliff chute
      onMountainSlope(2.4, 10.2, 0.6), // Gentle transition into foot basin
      footPt, // Mountain foot splash pool
      new THREE.Vector3(footPt.x + 1.5, 0.072, -11.5), // Northern meadow bend
      new THREE.Vector3(5.8, 0.072, 1.4), // Straight under Snufkin's wooden footbridge
      new THREE.Vector3(11.5, 0.072, 7.2), // Curving southeast toward Lake Miyazawa
      new THREE.Vector3(21.5, 0.072, 11.2), // Lake Miyazawa northwest shoreline
      new THREE.Vector3(34.0, 0.072, 13.5), // Blending seamlessly into Lake Miyazawa
    ]);

    const buildRibbon = (
      curve: THREE.CatmullRomCurve3,
      steps: number,
      widthFn: (t: number, y: number) => number,
      minYFn: (t: number) => number,
      mouthDropStart: number,
      mouthDropAmount: number,
      useAtmosphericColor = false
    ) => {
      const positions: number[] = [];
      const uvs: number[] = [];
      const colors: number[] = [];
      const indices: number[] = [];

      const distantPeakCol = new THREE.Color('#f4f9fc'); // Bright misty snow-spring near distant summit
      const midSlopeCol = new THREE.Color('#dceef6'); // Hazy alpine spring tint
      const valleyCol = new THREE.Color('#ffffff'); // Full Lake Miyazawa tint in valley
      const tmpCol = new THREE.Color();

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const pt = curve.getPointAt(t);
        const mouthBlend = Math.max(
          0,
          Math.min(1, (t - mouthDropStart) / (1 - mouthDropStart))
        );
        const floorY = minYFn(t);
        const clampedY = Math.max(floorY, pt.y) - mouthBlend * mouthDropAmount;
        const tan = curve.getTangentAt(t).normalize();
        const rx = -tan.z;
        const rz = tan.x;
        const rLen = Math.hypot(rx, rz) || 1;
        const nx = rx / rLen;
        const nz = rz / rLen;
        const hw = widthFn(t, clampedY);
        positions.push(
          pt.x - nx * hw,
          clampedY,
          pt.z - nz * hw,
          pt.x + nx * hw,
          clampedY,
          pt.z + nz * hw
        );
        uvs.push(t, 0, t, 1);

        if (useAtmosphericColor) {
          // Smooth atmospheric perspective gradient on slope + solid across shoreline, feathered ONLY inside Lake Miyazawa
          const elevRatio = Math.min(1, Math.max(0, clampedY / 48));
          if (elevRatio > 0.45) {
            tmpCol.lerpColors(
              midSlopeCol,
              distantPeakCol,
              (elevRatio - 0.45) / 0.55
            );
          } else {
            tmpCol.lerpColors(valleyCol, midSlopeCol, elevRatio / 0.45);
          }
          const alpha =
            clampedY > 0.4
              ? 1
              : getLakeInsideAlpha(landmark.x + pt.x, landmark.z + pt.z);
          colors.push(
            tmpCol.r,
            tmpCol.g,
            tmpCol.b,
            alpha,
            tmpCol.r,
            tmpCol.g,
            tmpCol.b,
            alpha
          );
        }

        if (i < steps) {
          const b = i * 2;
          indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      if (useAtmosphericColor) {
        geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
      }
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    };

    const waterG = buildRibbon(
      mountainCurve,
      120,
      (t, y) => {
        if (y > 0.4) {
          // Strong perspective taper from slender distant summit spring to wider lower waterfall
          const elevRatio = Math.min(1, y / 48.5);
          return 0.24 + Math.pow(1 - elevRatio, 1.35) * 0.96;
        }
        if (t < 0.82) return 1.25 + ((t - 0.5) / 0.32) * 0.3; // Valley stream under bridge
        return 1.55 + ((t - 0.82) / 0.18) * 0.85; // Widens into Lake Miyazawa delta
      },
      () => 0.072, // Flush with Lake Miyazawa (y=0.07) and completely covers its 0.03 sand rim!
      0.85,
      0,
      true
    );

    const flatCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(footPt.x + 0.5, 0.028, footPt.z + 1.8),
      new THREE.Vector3(footPt.x + 1.5, 0.028, -11.5),
      new THREE.Vector3(5.8, 0.028, 1.4),
      new THREE.Vector3(11.5, 0.028, 7.2),
      new THREE.Vector3(21.5, 0.028, 11.2),
      new THREE.Vector3(25.5, 0.028, 12.1),
    ]);

    const bankG = buildRibbon(
      flatCurve,
      54,
      (t) => {
        // Taper smoothly from 0 at the mountain foot and fade out at the lake shoreline
        const fadeIn = Math.min(1, t / 0.14);
        const fadeOut = 1 - Math.max(0, Math.min(1, (t - 0.72) / 0.28)) * 0.65;
        return (1.75 + t * 0.45) * fadeIn * fadeOut;
      },
      () => 0.028,
      0.72,
      0.016,
      false
    );

    // Riverbank stones along flat valley stream
    const rocks: Array<{ x: number; z: number; r: number; col: string }> = [];
    const rockCount = 24;
    for (let i = 2; i < rockCount; i++) {
      const t = i / rockCount;
      const pt = flatCurve.getPointAt(t);
      if (Math.hypot(pt.x - 5.8, pt.z - 1.4) < 3.2) continue;
      if (t > 0.76) continue;
      const tan = flatCurve.getTangentAt(t).normalize();
      const nx = -tan.z;
      const nz = tan.x;
      const side = i % 2 === 0 ? 1 : -1;
      const offset = 1.9 + (i % 3) * 0.28;
      rocks.push({
        x: pt.x + nx * side * offset,
        z: pt.z + nz * side * offset,
        r: 0.32 + (i % 3) * 0.13,
        col: i % 2 === 0 ? '#8a8d89' : '#9c968b',
      });
    }

    // Translucent waterfall mist puffs at the alpine plunge basin
    const puffs = [
      { x: footPt.x - 0.9, y: 0.85, z: footPt.z + 0.6, r: 1.35, opacity: 0.36 },
      { x: footPt.x + 0.8, y: 1.15, z: footPt.z + 0.2, r: 1.55, opacity: 0.32 },
      { x: footPt.x, y: 1.85, z: footPt.z - 0.6, r: 1.25, opacity: 0.26 },
      { x: footPt.x - 0.3, y: 3.1, z: footPt.z - 1.8, r: 1.1, opacity: 0.2 },
    ];

    return {
      streamGeo: waterG,
      bankGeo: bankG,
      streamRocks: rocks,
      mistPuffs: puffs,
      footPos: [footPt.x, 0.08, footPt.z] as [number, number, number],
    };
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    streamTex.offset.x -= delta * 0.56;
    if (streamMatRef.current) {
      streamMatRef.current.color.copy(computeLakeWaterColor(tmpWaterCol));
    }
    if (flameRef.current) {
      const s = 0.88 + Math.sin(t * 7) * 0.14;
      flameRef.current.scale.set(s, s * 1.15, s);
    }
    if (mistGroupRef.current) {
      mistGroupRef.current.children.forEach((child, idx) => {
        const pulse = 0.92 + Math.sin(t * 1.4 + idx * 1.7) * 0.12;
        child.scale.setScalar(pulse);
      });
    }
  });

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Raised weathered wooden-plank deck edged with short round log posts (Ref 15) */}
      <mesh position={[0, 0.22, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 0.26, 4.4]} />
        <meshToonMaterial color="#87725c" gradientMap={toonGrad} />
      </mesh>
      {Array.from({ length: 13 }).map((_, i) => (
        <mesh key={i} position={[-2.4 + i * 0.4, 0.16, 1.72]} castShadow>
          <cylinderGeometry args={[0.14, 0.15, 0.34, 7]} />
          <meshToonMaterial color="#6e5b47" gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Deep Forest-Green Canvas Conical Tent (Ref 15) */}
      <mesh position={[0.15, 2.32, -0.45]} castShadow receiveShadow>
        <coneGeometry args={[2.15, 4.05, 10]} />
        <meshToonMaterial color="#1b5443" gradientMap={toonGrad} />
      </mesh>
      {/* Top wooden finial pole */}
      <mesh position={[0.15, 4.45, -0.45]}>
        <cylinderGeometry args={[0.04, 0.05, 0.45, 6]} />
        <meshToonMaterial color="#4a3828" gradientMap={toonGrad} />
      </mesh>
      {/* Parted dark tent doorway revealing rustic wooden cot inside (Ref 15) */}
      <mesh position={[0.15, 1.08, 1.18]} rotation={[-0.25, 0, 0]}>
        <coneGeometry args={[0.82, 1.85, 3]} />
        <meshToonMaterial color="#18211d" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0.15, 0.58, 0.35]}>
        <boxGeometry args={[1.15, 0.28, 1.4]} />
        <meshToonMaterial color="#967a5c" gradientMap={toonGrad} />
      </mesh>

      {/* 2D Illustrated Snufkin Cutout (Always Front-Facing Toward Viewer) */}
      <Suspense fallback={null}>
        <Snufkin2DBillboard position={[-0.45, 0.02, 2.75]} />
      </Suspense>

      {/* Tree-Stump Stool beside Snufkin (Ref 15) */}
      <mesh position={[-2.15, 0.42, 2.3]} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.48, 0.84, 10]} />
        <meshToonMaterial color="#877a6c" gradientMap={toonGrad} />
      </mesh>

      {/* Rustic Split-Log Bench to the Left (Ref 15) */}
      <group position={[-3.6, 0, 2.75]} rotation={[0, 0.3, 0]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.22, 0.58]} />
          <meshToonMaterial color="#8c7256" gradientMap={toonGrad} />
        </mesh>
        {[-0.75, 0.75].map((bx, i) => (
          <mesh key={i} position={[bx, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.56, 8]} />
            <meshToonMaterial color="#6e5a47" gradientMap={toonGrad} />
          </mesh>
        ))}
      </group>

      {/* Pyramid Twig Campfire Ringed with River Stones in Front of Snufkin (Ref 15) */}
      <group position={[-0.75, 0, 4.35]}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (i / 7) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.65, 0.14, Math.sin(a) * 0.65]}>
              <dodecahedronGeometry args={[0.2, 0]} />
              <meshToonMaterial color="#85837d" gradientMap={toonGrad} />
            </mesh>
          );
        })}
        {/* Stacked upward-pointing teepee/pyramid campfire twigs */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <mesh
                position={[0.23, 0.44, 0]}
                rotation={[0, 0, 0.46]}
                castShadow
              >
                <cylinderGeometry args={[0.035, 0.055, 1.05, 5]} />
                <meshToonMaterial color="#735b44" gradientMap={toonGrad} />
              </mesh>
            </group>
          );
        })}
        {/* Warm flickering campfire flame */}
        <mesh ref={flameRef} position={[0, 0.42, 0]}>
          <coneGeometry args={[0.26, 0.72, 7]} />
          <meshStandardMaterial
            color="#ff9e3b"
            emissive="#ff6a00"
            emissiveIntensity={1.1}
          />
        </mesh>
        <pointLight position={[0, 1.1, 0]} color="#ff9d42" intensity={3.8} distance={10} />
      </group>

      {/* Continuous Flowing Stream from Nearest Mountain Peak -> Snufkin's Bridge -> Lake Miyazawa */}
      <mesh geometry={bankGeo} receiveShadow>
        <meshStandardMaterial color="#e8dcbe" roughness={0.96} />
      </mesh>
      <mesh geometry={streamGeo} receiveShadow>
        <meshStandardMaterial
          ref={streamMatRef}
          map={streamTex}
          vertexColors
          color="#79b3be"
          roughness={0.28}
          metalness={0.08}
          transparent
          opacity={1}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Foamy alpine splash pool & gentle animated waterfall mist puffs */}
      <mesh position={footPos} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.3, 18]} />
        <meshStandardMaterial color="#e6f5fa" roughness={0.38} transparent opacity={0.68} />
      </mesh>
      <group ref={mistGroupRef}>
        {mistPuffs.map((mf, i) => (
          <mesh key={i} position={[mf.x, mf.y, mf.z]}>
            <sphereGeometry args={[mf.r, 10, 8]} />
            <meshBasicMaterial
              color="#f2f9fc"
              transparent
              opacity={mf.opacity}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
      {/* Natural creek stones lining both banks */}
      {streamRocks.map((rk, i) => (
        <mesh key={i} position={[rk.x, 0.16, rk.z]} castShadow>
          <dodecahedronGeometry args={[rk.r, 0]} />
          <meshToonMaterial color={rk.col} gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Storybook Wooden Footbridge Crossing Snufkin's Mountain Stream (Issue #14) */}
      <group position={[5.8, 0, 1.4]} rotation={[0, 0.41, 0]}>
        {[-1.7, -0.85, 0, 0.85, 1.7].map((bx, i) => {
          const archY = 0.28 + Math.cos((bx / 2.0) * (Math.PI / 2)) * 0.38;
          return (
            <mesh key={i} position={[bx, archY, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.16, 2.4]} />
              <meshToonMaterial color="#8f6b47" gradientMap={toonGrad} />
            </mesh>
          );
        })}
        {[-1.08, 1.08].map((rz, side) => (
          <group key={side}>
            {[-1.5, 0, 1.5].map((px, pi) => (
              <mesh key={pi} position={[px, 0.78, rz]} castShadow>
                <cylinderGeometry args={[0.06, 0.08, 1.05, 6]} />
                <meshToonMaterial color="#735539" gradientMap={toonGrad} />
              </mesh>
            ))}
            <mesh position={[0, 1.24, rz]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.065, 0.065, 3.6, 7]} />
              <meshToonMaterial color="#8c6844" gradientMap={toonGrad} />
            </mesh>
          </group>
        ))}
      </group>

      <LandmarkBeacon landmark={landmark} height={6.2} />
    </group>
  );
}

/**
 * 12. Metsä Village Market Hall & Lakeside Plaza (Ref photo)
 *     - Modern Nordic 2-story wide-gabled barn-style Market Hall
 *     - Dark charred-cedar (charcoal) side wings + warm cedar central bay with white "metsä village." logo
 *     - Wide overhanging pitched gable roof with warm wood soffit underside
 *     - Full-height glass window bays on 1F & 2F, 2F balcony deck with iron railing & wide wooden doors
 *     - Signature wide black exterior staircase on the right, boardwalk plaza, café umbrellas & flagpole on left
 */
function MetsaVillage({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const signTex = useMemo(() => getMetsaMarketSignTexture(), []);
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-6.4, 0);
    shape.lineTo(6.4, 0);
    shape.lineTo(0, 2.75);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 8.6, bevelEnabled: false });
    geo.translate(0, 0, -4.3);
    return geo;
  }, []);

  return (
    <group position={[landmark.x, 0, landmark.z]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Weathered boardwalk entrance decking & plaza */}
      <mesh position={[0, 0.05, 6.2]} receiveShadow>
        <boxGeometry args={[9.2, 0.1, 3.8]} />
        <meshToonMaterial color="#6e655e" gradientMap={toonGrad} />
      </mesh>

      {/* Main 2-story Dark Charred-Cedar Barn Body */}
      <mesh position={[0, 3.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.8, 6.6, 8.6]} />
        <meshToonMaterial color="#24272a" gradientMap={toonGrad} />
      </mesh>

      {/* Exact Triangular Gable Wall Fill */}
      <mesh geometry={gableGeo} position={[0, 6.6, 0]} castShadow>
        <meshToonMaterial color="#24272a" gradientMap={toonGrad} />
      </mesh>

      {/* Warm Cedar Central Recessed Bay (1F + 2F + Gable Logo, Ref photo) */}
      <mesh position={[0, 5.2, 4.35]}>
        <boxGeometry args={[4.4, 4.1, 0.16]} />
        <meshToonMaterial color="#6b4a30" gradientMap={toonGrad} />
      </mesh>
      {/* White "metsä village." pine+house logo panel on upper gable */}
      <mesh position={[0, 6.45, 4.46]}>
        <planeGeometry args={[3.9, 2.4]} />
        <meshStandardMaterial map={signTex} roughness={0.82} />
      </mesh>
      {/* 2F Warm Wood Double Sliding Doors */}
      <mesh position={[0, 4.35, 4.44]}>
        <boxGeometry args={[3.4, 2.0, 0.12]} />
        <meshToonMaterial color="#7d5234" gradientMap={toonGrad} />
      </mesh>
      {/* 1F Recessed Entrance Doors */}
      <mesh position={[0, 1.55, 4.34]}>
        <boxGeometry args={[3.6, 2.65, 0.14]} />
        <meshToonMaterial color="#2e231c" gradientMap={toonGrad} />
      </mesh>

      {/* Full-Height Dark-Mullioned Glass Window Bays flanking the Center (Ref photo) */}
      {[-3.05, 3.05].map((wx, i) => (
        <group key={i} position={[wx, 0, 4.36]}>
          {/* 1F & 2F Glass panes */}
          <mesh position={[0, 1.65, 0]}>
            <boxGeometry args={[1.45, 2.75, 0.08]} />
            <meshStandardMaterial
              color="#22353d"
              emissive="#f5d996"
              emissiveIntensity={0.32}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 5.0, 0]}>
            <boxGeometry args={[1.45, 3.1, 0.08]} />
            <meshStandardMaterial
              color="#2c444f"
              emissive="#f5d996"
              emissiveIntensity={0.28}
              roughness={0.2}
            />
          </mesh>
          {/* Black horizontal window transoms */}
          {[3.8, 5.2, 6.2].map((ty, ti) => (
            <mesh key={ti} position={[0, ty, 0.06]}>
              <boxGeometry args={[1.5, 0.08, 0.06]} />
              <meshStandardMaterial color="#1a1c1e" roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 2F Black Steel Balcony Deck & Slender Vertical Iron Railing (Ref photo) */}
      <mesh position={[0, 3.3, 4.85]} castShadow>
        <boxGeometry args={[8.4, 0.24, 1.25]} />
        <meshStandardMaterial color="#1d2023" roughness={0.55} />
      </mesh>
      {/* Balcony support posts */}
      {[-2.2, 2.2].map((px, i) => (
        <mesh key={i} position={[px, 1.65, 5.35]} castShadow>
          <boxGeometry args={[0.16, 3.3, 0.16]} />
          <meshStandardMaterial color="#1d2023" roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 4.35, 5.42]}>
        <boxGeometry args={[8.4, 0.06, 0.06]} />
        <meshStandardMaterial color="#1d2023" metalness={0.5} roughness={0.4} />
      </mesh>
      {Array.from({ length: 17 }).map((_, i) => (
        <mesh key={i} position={[-4.0 + i * 0.5, 3.85, 5.42]}>
          <cylinderGeometry args={[0.02, 0.02, 1.0, 5]} />
          <meshStandardMaterial color="#1d2023" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* Wide Overhanging Pitched Gable Roof with Warm Cedar Underside Soffit (Ref photo) */}
      <group position={[0, 6.65, 0]}>
        {/* Left roof slope (dark top + warm cedar underside) */}
        <group position={[-3.55, 1.32, 0.2]} rotation={[0, 0, 0.42]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.2, 0.18, 10.6]} />
            <meshToonMaterial color="#2a2d30" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <boxGeometry args={[8.1, 0.12, 10.4]} />
            <meshToonMaterial color="#bf824e" gradientMap={toonGrad} />
          </mesh>
        </group>
        {/* Right roof slope (dark top + warm cedar underside) */}
        <group position={[3.55, 1.32, 0.2]} rotation={[0, 0, -0.42]}>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.2, 0.18, 10.6]} />
            <meshToonMaterial color="#2a2d30" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <boxGeometry args={[8.1, 0.12, 10.4]} />
            <meshToonMaterial color="#bf824e" gradientMap={toonGrad} />
          </mesh>
        </group>
      </group>

      {/* Signature Wide Black Exterior Staircase Sweeping Down on the Right (Ref photo) */}
      <group position={[5.6, 0, 5.2]}>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh
            key={i}
            position={[0, 0.14 + i * 0.27, 3.6 - i * 0.34]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[3.2, 0.14, 0.38]} />
            <meshStandardMaterial color="#26292c" roughness={0.65} />
          </mesh>
        ))}
        {/* Diagonal stair side stringers & handrails */}
        {[-1.58, 1.58].map((sx, i) => (
          <group key={i} position={[sx, 2.35, 1.75]} rotation={[0.66, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.07, 0.08, 4.9]} />
              <meshStandardMaterial color="#1d2023" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Dark Grey Wayfinding Directory Sign beside Stairs (Ref photo) */}
      <mesh position={[3.2, 0.95, 7.8]} castShadow>
        <boxGeometry args={[0.68, 1.9, 0.16]} />
        <meshStandardMaterial color="#4a4d50" roughness={0.6} />
      </mesh>

      {/* Left Outdoor Café Tables with Cream Sun Umbrellas & Tall Silver Flagpole (Ref photo) */}
      {[-7.2, -9.2].map((ux, i) => (
        <group key={i} position={[ux, 0, 5.4 + i * 1.4]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 2.8, 6]} />
            <meshStandardMaterial color="#3c3f42" roughness={0.5} />
          </mesh>
          <mesh position={[0, 2.65, 0]} castShadow>
            <coneGeometry args={[1.25, 0.45, 8]} />
            <meshToonMaterial color="#f5efe0" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <cylinderGeometry args={[0.55, 0.55, 0.08, 10]} />
            <meshStandardMaterial color="#2d3033" roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* Tall Silver Flagpole on Far Left */}
      <mesh position={[-10.2, 4.6, 6.2]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 9.2, 8]} />
        <meshStandardMaterial color="#cfd4d9" metalness={0.7} roughness={0.25} />
      </mesh>

      <LandmarkBeacon landmark={landmark} height={11.5} />
    </group>
  );
}

/** Always-front-facing 2D illustrated Hattifatteners trio (preserves 173:203 aspect ratio) */
function Hattifatteners2DBillboard({
  position,
  height = 2.0,
  phase = 0,
  flipX = false,
}: {
  position: [number, number, number];
  height?: number;
  phase?: number;
  flipX?: boolean;
}) {
  const texture = useTexture('/images/characters/hattifatteners.png?v=3');
  texture.colorSpace = THREE.SRGBColorSpace;
  const groupRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Mesh>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const touchBoostRef = useRef(0);

  const width = height * 0.6734;

  const handleTouch = () => {
    const state = usePlayerStore.getState();
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    if (activeWeather === 'rainy') {
      state.triggerElectricShock();
    } else {
      touchBoostRef.current = 1.0;
    }
  };

  useFrame(({ camera, clock }, rawDelta) => {
    if (!groupRef.current) return;
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    groupRef.current.getWorldPosition(worldPos);
    groupRef.current.lookAt(camera.position.x, worldPos.y, camera.position.z);

    const state = usePlayerStore.getState();
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const isRainy = activeWeather === 'rainy';
    const dist = Math.hypot(state.x - worldPos.x, state.z - worldPos.z);

    if (isRainy && dist < 3.0) {
      state.triggerElectricShock();
    }

    touchBoostRef.current = Math.max(0, touchBoostRef.current - delta * 1.4);
    const proxFactor = dist < 5.8 ? 1 - dist / 5.8 : 0;
    const swayBoost = Math.max(proxFactor, touchBoostRef.current);

    if (spriteRef.current) {
      const rate = isRainy ? 14 : 2.1 + swayBoost * 8.5;
      const amp = isRainy ? 0.09 + swayBoost * 0.1 : 0.035 + swayBoost * 0.18;
      spriteRef.current.rotation.z = Math.sin(t * rate + phase) * amp;
      spriteRef.current.position.y =
        height / 2 + Math.abs(Math.sin(t * (isRainy ? 8 : 5.5) + phase)) * swayBoost * 0.12;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Soft ground shadow underneath the Hattifatteners trio */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[width * 0.45, 20]} />
        <meshBasicMaterial color="#1f362c" transparent opacity={0.2} />
      </mesh>
      {/* Front-facing 2D illustrated Hattifatteners trio cutout */}
      <mesh
        ref={spriteRef}
        position={[0, height / 2, 0]}
        scale={[flipX ? -1 : 1, 1, 1]}
        onClick={(e) => {
          e.stopPropagation();
          handleTouch();
        }}
      >
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={texture}
          alphaTest={0.25}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * 13. Hattifatteners' Island (溜溜們的島 — Issue #14)
 *     - Sandy-rocky uninhabited island out in the Western Sea
 *     - Double-row curving procession of 2D Hattifatteners trios (Image 1 layout + Image 2 character)
 *     - Overhead strung paper lanterns, lavender berry vines, backdrop Nordic pine grove & brass barometer
 */
function HattifattenersIsland({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const lightRef = useRef<THREE.PointLight>(null);

  // Double-row curving procession matching reference Image 1 (oriented facing East dock)
  const hattifattenerClusters = useMemo(
    () => [
      // Foreground arc (left -> center -> dense right gathering)
      { pos: [-5.1, 1.07, 2.7] as [number, number, number], height: 2.05, phase: 0.2, flipX: false },
      { pos: [-1.7, 1.07, 2.55] as [number, number, number], height: 1.98, phase: 1.1, flipX: true },
      { pos: [0.5, 1.07, 2.45] as [number, number, number], height: 1.92, phase: 2.0, flipX: false },
      { pos: [2.85, 1.07, 2.65] as [number, number, number], height: 2.08, phase: 2.8, flipX: false },
      { pos: [4.35, 1.07, 2.05] as [number, number, number], height: 1.95, phase: 3.6, flipX: true },
      { pos: [5.35, 1.07, 0.95] as [number, number, number], height: 1.82, phase: 4.4, flipX: false },
      // Background curving ridge row along the pine grove
      { pos: [-3.3, 1.07, -1.1] as [number, number, number], height: 1.56, phase: 0.7, flipX: true },
      { pos: [-1.5, 1.07, -1.75] as [number, number, number], height: 1.5, phase: 1.6, flipX: false },
      { pos: [0.3, 1.07, -2.05] as [number, number, number], height: 1.46, phase: 2.5, flipX: true },
      { pos: [2.05, 1.07, -2.0] as [number, number, number], height: 1.5, phase: 3.3, flipX: false },
      { pos: [3.75, 1.07, -1.45] as [number, number, number], height: 1.48, phase: 4.1, flipX: true },
      { pos: [5.05, 1.07, -0.45] as [number, number, number], height: 1.4, phase: 5.0, flipX: false },
    ],
    []
  );

  // Backdrop Nordic spruce/pine trees curving behind the rear row
  const backdropPines = useMemo(
    () => [
      { x: -5.4, z: -3.2, h: 4.2, r: 1.15, col: '#2f4742' },
      { x: -3.5, z: -4.4, h: 5.1, r: 1.3, col: '#38534b' },
      { x: -1.4, z: -5.0, h: 5.6, r: 1.35, col: '#2c433e' },
      { x: 0.9, z: -5.1, h: 5.2, r: 1.25, col: '#354f47' },
      { x: 3.1, z: -4.5, h: 4.9, r: 1.2, col: '#2f4742' },
      { x: 5.0, z: -3.5, h: 4.4, r: 1.15, col: '#38534b' },
      { x: 6.3, z: -2.0, h: 3.8, r: 1.0, col: '#2c433e' },
    ],
    []
  );

  // Overhead string curve & 4 Nordic paper lanterns matching Image 1
  const lanternStringGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.3, 5.15, 2.2),
      new THREE.Vector3(-3.2, 4.65, 2.3),
      new THREE.Vector3(0.0, 4.45, 2.25),
      new THREE.Vector3(3.2, 4.65, 2.05),
      new THREE.Vector3(6.1, 5.15, 1.75),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.028, 6, false);
  }, []);

  const paperLanterns = useMemo(
    () => [
      { pos: [-4.1, 4.42, 2.26] as [number, number, number], rx: 0.44, ry: 0.56, color: '#f5cbb7', shape: 'round' as const },
      { pos: [-1.4, 4.18, 2.28] as [number, number, number], rx: 0.34, ry: 0.52, color: '#f4e89b', shape: 'cylinder' as const },
      { pos: [1.3, 4.18, 2.18] as [number, number, number], rx: 0.38, ry: 0.52, color: '#f5cfa8', shape: 'cylinder' as const },
      { pos: [3.8, 4.4, 2.0] as [number, number, number], rx: 0.42, ry: 0.44, color: '#9fd6b8', shape: 'round' as const },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const stormGlow = activeWeather === 'rainy' ? 1.8 : 0;
    if (lightRef.current) {
      lightRef.current.intensity =
        2.2 + tod.nightFactor * 3.4 + stormGlow + Math.sin(t * 3.5) * 0.3;
    }
  });

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Raised Sandy-Gravel Island Mound in the Western Sea */}
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <cylinderGeometry args={[12.8, 15.2, 0.9, 28]} />
        <meshToonMaterial color="#e5d7b3" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 0.85, 0]} receiveShadow>
        <cylinderGeometry args={[9.2, 11.4, 0.45, 24]} />
        <meshToonMaterial color="#b5c98f" gradientMap={toonGrad} />
      </mesh>

      {/* Coastal Reef Rocks around the Island (keep east dock approach at ~0.34 rad clear) */}
      {[1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 13.6, 0.35, Math.sin(a) * 13.6]}
            castShadow
          >
            <dodecahedronGeometry args={[0.9 + (i % 3) * 0.35, 0]} />
            <meshToonMaterial color="#878d94" gradientMap={toonGrad} />
          </mesh>
        );
      })}

      {/* Scenic Island Composition oriented facing the East Boat Dock (+X) */}
      <group rotation={[0, Math.PI / 2, 0]}>
        {/* Backdrop Nordic Pine/Spruce Grove */}
        {backdropPines.map((tree, idx) => (
          <group key={idx} position={[tree.x, 1.05, tree.z]}>
            <mesh position={[0, 0.6, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.22, 1.2, 7]} />
              <meshToonMaterial color="#594a3f" gradientMap={toonGrad} />
            </mesh>
            <mesh position={[0, tree.h * 0.42, 0]} castShadow>
              <coneGeometry args={[tree.r, tree.h * 0.55, 7]} />
              <meshToonMaterial color={tree.col} gradientMap={toonGrad} />
            </mesh>
            <mesh position={[0, tree.h * 0.72, 0]} castShadow>
              <coneGeometry args={[tree.r * 0.72, tree.h * 0.45, 7]} />
              <meshToonMaterial color={tree.col} gradientMap={toonGrad} />
            </mesh>
          </group>
        ))}

        {/* Two Wooden Poles + Overhead String & 4 Festive Nordic Paper Lanterns */}
        {[
          [-6.3, 1.05, 2.2],
          [6.1, 1.05, 1.75],
        ].map(([px, py, pz], idx) => (
          <group key={idx} position={[px, py, pz]}>
            <mesh position={[0, 2.15, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.13, 4.3, 8]} />
              <meshToonMaterial color="#6e5a4b" gradientMap={toonGrad} />
            </mesh>
            {/* Decorative Lavender Berry Clusters & Mint Leaves (matching Image 1 sides) */}
            {[
              [0.22, 2.9, 0.15],
              [-0.18, 2.1, 0.22],
              [0.16, 1.35, 0.18],
            ].map(([bx, by, bz], bIdx) => (
              <group key={bIdx} position={[bx, by, bz]}>
                <mesh>
                  <sphereGeometry args={[0.24, 8, 8]} />
                  <meshToonMaterial color="#b7b0e0" gradientMap={toonGrad} />
                </mesh>
                <mesh position={[0.16, 0.18, 0.05]}>
                  <sphereGeometry args={[0.15, 7, 7]} />
                  <meshToonMaterial color="#9ed9b6" gradientMap={toonGrad} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        <mesh geometry={lanternStringGeo}>
          <meshBasicMaterial color="#4a4642" />
        </mesh>

        {paperLanterns.map((lantern, idx) => (
          <group key={idx} position={lantern.pos}>
            {/* Hanging cord */}
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.35, 5]} />
              <meshBasicMaterial color="#4a4642" />
            </mesh>
            {/* Paper lantern body */}
            <mesh>
              {lantern.shape === 'round' ? (
                <sphereGeometry args={[lantern.rx, 14, 12]} />
              ) : (
                <cylinderGeometry args={[lantern.rx, lantern.rx, lantern.ry, 14]} />
              )}
              <meshStandardMaterial
                color={lantern.color}
                emissive={lantern.color}
                emissiveIntensity={0.62}
                roughness={0.5}
              />
            </mesh>
            {/* Lantern tassel */}
            <mesh position={[0, -lantern.ry * 0.65, 0]}>
              <coneGeometry args={[0.07, 0.24, 6]} />
              <meshBasicMaterial color={lantern.color} />
            </mesh>
          </group>
        ))}

        {/* Brass Barometer Column tucked neatly beside the procession */}
        <group position={[-3.3, 1.05, 1.2]}>
          <mesh position={[0, 1.0, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 2.0, 8]} />
            <meshToonMaterial color="#6b4e38" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 2.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.14, 14]} />
            <meshStandardMaterial color="#d9b25f" metalness={0.65} roughness={0.3} />
          </mesh>
        </group>

        {/* Double-Row Curving Procession of 2D Illustrated Hattifatteners Trios */}
        <Suspense fallback={null}>
          {hattifattenerClusters.map((c, idx) => (
            <Hattifatteners2DBillboard
              key={idx}
              position={c.pos}
              height={c.height}
              phase={c.phase}
              flipX={c.flipX}
            />
          ))}
        </Suspense>
      </group>

      <pointLight ref={lightRef} position={[0, 4.2, 0]} color="#cbe7ff" intensity={2.6} distance={18} />

      <LandmarkBeacon landmark={landmark} height={7.6} />
    </group>
  );
}

/**
 * 14. The Lonely Mountains & The Groke (孤山山脈・莫拉的邊界 — Issue #14)
 *     - Craggy eastern mountain foothills with icy-blue frost aura
 *     - Sculpted 3D Groke (wide slate-purple cloak, round grey face, solemn eyes)
 */
function LonelyMountainsGroke({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Frosty Icy Ground Aura underneath The Groke */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.4, 24]} />
        <meshStandardMaterial
          color="#c5e6f7"
          emissive="#8bc4e3"
          emissiveIntensity={0.28}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Dark Craggy Lonely Mountain Foothill Boulders behind The Groke */}
      {[
        [3.4, 1.4, -2.2, 2.2],
        [4.2, 2.4, 1.4, 2.8],
        [2.2, 1.1, 3.2, 1.7],
      ].map(([rx, ry, rz, rr], i) => (
        <mesh key={i} position={[rx, ry, rz]} scale={[1.1, 1.35, 1.0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[rr, 1]} />
          <meshToonMaterial color="#586478" gradientMap={toonGrad} />
        </mesh>
      ))}

      {/* Sculpted 3D Groke (莫拉) facing West toward the valley */}
      <group position={[0, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Wide conical slate-purple body cloak */}
        <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
          <coneGeometry args={[1.65, 3.1, 16]} />
          <meshToonMaterial color="#5c5f7d" gradientMap={toonGrad} />
        </mesh>
        {/* Rounded shoulders & head */}
        <mesh position={[0, 2.65, 0]} castShadow>
          <sphereGeometry args={[0.96, 14, 14]} />
          <meshToonMaterial color="#676a8a" gradientMap={toonGrad} />
        </mesh>
        {/* Pale grey-lavender face */}
        <mesh position={[0, 2.7, 0.56]}>
          <sphereGeometry args={[0.64, 12, 12]} />
          <meshToonMaterial color="#b9bed1" gradientMap={toonGrad} />
        </mesh>
        {/* Big solemn eyes */}
        {[-0.22, 0.22].map((ex, i) => (
          <group key={i} position={[ex, 2.86, 1.1]}>
            <mesh>
              <sphereGeometry args={[0.12, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
              <sphereGeometry args={[0.055, 6, 6]} />
              <meshBasicMaterial color="#1d2230" />
            </mesh>
          </group>
        ))}
        {/* Subtle cold icy glow */}
        <pointLight position={[0, 2.4, 1.2]} color="#9fd4f5" intensity={2.2} distance={9} />
      </group>

      <LandmarkBeacon landmark={landmark} height={6.8} />
    </group>
  );
}

export function ParkLandmarks() {
  return (
    <group>
      {LANDMARKS.map((lm) => {
        switch (lm.id) {
          case 'park-entrance':
            return <BookEntrance key={lm.id} landmark={lm} />;
          case 'moominhouse':
            return <Moominhouse key={lm.id} landmark={lm} />;
          case 'bathing-hut':
            return <BathingHut key={lm.id} landmark={lm} />;
          case 'emmas-theatre':
            return <EmmasTheatre key={lm.id} landmark={lm} />;
          case 'kokemus':
            return <Kokemus key={lm.id} landmark={lm} />;
          case 'little-my-attraction':
            return <LittleMyHouse key={lm.id} landmark={lm} />;
          case 'hobgoblin-zipline':
            return <ZiplineTower key={lm.id} landmark={lm} />;
          case 'observatory':
            return <Observatory key={lm.id} landmark={lm} />;
          case 'hemulens-playground':
            return <HemulensPlayground key={lm.id} landmark={lm} />;
          case 'lighthouse':
            return <Lighthouse key={lm.id} landmark={lm} />;
          case 'snufkins-tent':
            return <SnufkinsTent key={lm.id} landmark={lm} />;
          case 'metsa-village':
            return <MetsaVillage key={lm.id} landmark={lm} />;
          case 'hattifatteners-island':
            return <HattifattenersIsland key={lm.id} landmark={lm} />;
          case 'lonely-mountains-groke':
            return <LonelyMountainsGroke key={lm.id} landmark={lm} />;
          default:
            return null;
        }
      })}
    </group>
  );
}
