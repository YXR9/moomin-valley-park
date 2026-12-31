'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  LAKE_ELLIPSES,
  LANDMARKS,
  WESTERN_SEA_SHORE_X,
  WORLD_BOUNDS,
  isPointInLake,
  mapToWorld,
} from '@/lib/coordinates';
import {
  getFlowingStreamTexture,
  getStorybookMeadowTexture,
  getStorybookToonGradient,
} from '@/lib/storybookTextures';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { getBrowserSeason, type SeasonId } from '@/lib/constellations';
import { evaluateWindGust, getWeatherAtmosphere } from '@/lib/weather';
import { usePlayerStore } from '@/store/usePlayerStore';
import { StorybookFlora } from '@/components/canvas/StorybookFlora';
import { registerObstacleGroup } from '@/lib/worldObstacles';

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Walking trail waypoints calibrated to official HD map (image_3.png) */
const TRAIL_SEGMENTS: Array<Array<[number, number]>> = [
  [
    [0.485, 0.84],
    [0.485, 0.725],
    [0.41, 0.71],
    [0.285, 0.705],
    [0.225, 0.70],
    [0.205, 0.64],
    [0.175, 0.545],
    [0.275, 0.585],
    [0.35, 0.52],
    [0.39, 0.455],
    [0.38, 0.36],
    [0.43, 0.335],
    [0.465, 0.335],
    [0.42, 0.22],
    [0.415, 0.16],
  ],
  // Branch to Bathing Hut
  [
    [0.41, 0.71],
    [0.36, 0.63],
    [0.36, 0.605],
  ],
  // Branch to Lonely Mountain Observatory
  [
    [0.38, 0.36],
    [0.32, 0.32],
    [0.255, 0.295],
  ],
  // Promenade to Metsä Village
  [
    [0.485, 0.725],
    [0.57, 0.60],
    [0.68, 0.52],
    [0.78, 0.48],
    [0.855, 0.455],
  ],
  // Trail from Moominhouse/Kokemus west to Western Sea Boat Pier (Issue #14)
  [
    [0.175, 0.545],
    [0.11, 0.49],
    [0.068, 0.425],
  ],
  // Trail south-east from Metsä Village to The Lonely Mountains & The Groke (Issue #14)
  [
    [0.855, 0.455],
    [0.90, 0.56],
    [0.93, 0.65],
  ],
];

function isNearTrail(x: number, z: number, threshold = 4.6): boolean {
  for (const seg of TRAIL_SEGMENTS) {
    for (let i = 0; i < seg.length - 1; i++) {
      const p1 = mapToWorld(seg[i][0], seg[i][1]);
      const p2 = mapToWorld(seg[i + 1][0], seg[i + 1][1]);
      const vx = p2.x - p1.x;
      const vz = p2.z - p1.z;
      const lenSq = vx * vx + vz * vz;
      if (lenSq < 0.01) continue;
      const t = Math.max(
        0,
        Math.min(1, ((x - p1.x) * vx + (z - p1.z) * vz) / lenSq)
      );
      const px = p1.x + t * vx;
      const pz = p1.z + t * vz;
      if (Math.hypot(x - px, z - pz) < threshold) return true;
    }
  }
  return false;
}

export function ParkTerrainAndForest() {
  // Instanced Refs for 2 Storybook Tree Styles + Tove Jansson Tulip Meadows
  const pineTrunkRef = useRef<THREE.InstancedMesh>(null);
  const pineLayer1Ref = useRef<THREE.InstancedMesh>(null);
  const pineLayer2Ref = useRef<THREE.InstancedMesh>(null);
  const pineLayer3Ref = useRef<THREE.InstancedMesh>(null);

  const seasonMode = usePlayerStore((s) => s.seasonMode);
  const manualSeason = usePlayerStore((s) => s.manualSeason);
  const activeSeason: SeasonId =
    seasonMode === 'manual' ? manualSeason : getBrowserSeason();

  const birchTrunkRef = useRef<THREE.InstancedMesh>(null);
  const birchCrown1Ref = useRef<THREE.InstancedMesh>(null);
  const birchCrown2Ref = useRef<THREE.InstancedMesh>(null);
  const winterBranchRef = useRef<THREE.InstancedMesh>(null);

  const tulipLeafRef = useRef<THREE.InstancedMesh>(null);
  const tulipBloomRef = useRef<THREE.InstancedMesh>(null);

  const lakeRef = useRef<THREE.Group>(null);
  const lakeWaterMatRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const canoe1Ref = useRef<THREE.Group>(null);
  const canoe2Ref = useRef<THREE.Group>(null);

  const meadowTex = useMemo(() => getStorybookMeadowTexture(), []);
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);

  // Precompute Painterly Nordic Pines, Pastel Storybook Trees (Ref 6), and Tulip Meadows (Ref 5)
  const { pines, pastelTrees, tulips } = useMemo(() => {
    const rand = mulberry32(20261204);
    const pineList: Array<{ x: number; z: number; scale: number; rot: number; color: string }> = [];
    const pastelList: Array<{
      x: number;
      z: number;
      scale: number;
      rot: number;
      trunkColor: string;
      crownColor: string;
    }> = [];
    const tulipList: Array<{ x: number; z: number; scale: number; rot: number; color: string }> = [];

    // Soft Nordic storybook sage-teal & muted moss pine palette (Ref 5 & 6)
    const pinePalette = ['#5e8772', '#6f997e', '#527868', '#7ba383', '#648d7a'];

    // Tove Jansson pastel blush, lilac, warm ochre & autumn rust canopy palette (Ref 6!)
    const pastelCrowns = [
      '#f0c8cf', // pastel blush pink
      '#e5d2e8', // soft lilac
      '#e8a056', // warm storybook ochre
      '#d46a4a', // warm autumn terracotta
      '#f5dfb0', // butter-cream birch
      '#9bc4a2', // soft sage crown
    ];
    const pastelTrunks = ['#8e9cb8', '#a38978', '#b8b2a8', '#7c8ca8'];

    // Tove Jansson Tulip Meadow palette (directly from Reference Image 5!)
    const tulipPalette = [
      '#e85947', // coral-red tulip
      '#f29a44', // marigold-orange tulip
      '#f7df65', // buttercup-yellow tulip
      '#9bcaf0', // powder sky-blue tulip
      '#fffbf0', // cream-white tulip
      '#ed7c68', // warm salmon tulip
    ];

    let attempts = 0;
    while (pineList.length + pastelList.length < 340 && attempts < 3600) {
      attempts++;
      const x =
        WORLD_BOUNDS.minX + 5 + rand() * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX - 10);
      const z =
        WORLD_BOUNDS.minZ + 5 + rand() * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ - 10);

      if (x < WESTERN_SEA_SHORE_X + 3.5) continue;
      if (isPointInLake(x, z, 4.0)) continue;
      if (isNearTrail(x, z, 5.2)) continue;

      let nearLandmark = false;
      for (const lm of LANDMARKS) {
        if (Math.hypot(x - lm.x, z - lm.z) < Math.max(lm.collisionRadius, 4) + 6.5) {
          nearLandmark = true;
          break;
        }
      }
      if (nearLandmark) continue;

      if (rand() < 0.58) {
        pineList.push({
          x,
          z,
          scale: 0.78 + rand() * 0.72,
          rot: rand() * Math.PI * 2,
          color: pinePalette[Math.floor(rand() * pinePalette.length)],
        });
      } else {
        pastelList.push({
          x,
          z,
          scale: 0.8 + rand() * 0.75,
          rot: rand() * Math.PI * 2,
          trunkColor: pastelTrunks[Math.floor(rand() * pastelTrunks.length)],
          crownColor: pastelCrowns[Math.floor(rand() * pastelCrowns.length)],
        });
      }
    }

    // Lush tulip flower clusters scattered across open meadows (Ref 5!)
    let tAttempts = 0;
    while (tulipList.length < 440 && tAttempts < 3000) {
      tAttempts++;
      const x =
        WORLD_BOUNDS.minX + 10 + rand() * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX - 20);
      const z =
        WORLD_BOUNDS.minZ + 10 + rand() * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ - 20);
      if (isPointInLake(x, z, 2.2)) continue;
      if (isNearTrail(x, z, 2.4)) continue;

      // Plant cozy clusters of 2-3 tulips together, strictly outside trails
      const clusterSize = 1 + Math.floor(rand() * 3);
      for (let c = 0; c < clusterSize && tulipList.length < 440; c++) {
        const tx = x + (rand() - 0.5) * 2.2;
        const tz = z + (rand() - 0.5) * 2.2;
        if (isPointInLake(tx, tz, 2.2)) continue;
        if (isNearTrail(tx, tz, 2.85)) continue;
        tulipList.push({
          x: tx,
          z: tz,
          scale: 0.75 + rand() * 0.65,
          rot: rand() * Math.PI * 2,
          color: tulipPalette[Math.floor(rand() * tulipPalette.length)],
        });
      }
    }

    return { pines: pineList, pastelTrees: pastelList, tulips: tulipList };
  }, []);

  // Register forest tree trunks/canopies so roaming characters steer clear of all trees
  useEffect(() => {
    registerObstacleGroup('forest-trees', [
      ...pines.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
      ...pastelTrees.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
    ]);
  }, [pines, pastelTrees]);

  // Populate InstancedMeshes dynamically for the active season (Spring/Summer/Autumn/Winter)
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    const springSakura = ['#f9b9cd', '#f59eb9', '#ffdbe7', '#f7aec5'];
    const summerGreens = ['#4f8f5c', '#63a36a', '#7ab576', '#4a8556', '#83b87a'];
    const autumnPalette = [
      '#d96b27', // vibrant autumn orange
      '#c74f24', // burnt sienna
      '#e38f30', // warm amber-orange
      '#8f512c', // rich coffee brown
      '#754224', // deep coffee brown
      '#b35c2a', // russet orange-brown
    ];
    const winterFrostedPine = ['#b8ccd9', '#d2e0eb', '#8fa5b3', '#c4d5e0'];

    pines.forEach((t, i) => {
      dummy.position.set(t.x, 1.35 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      pineTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      const baseCol =
        activeSeason === 'autumn'
          ? autumnPalette[i % autumnPalette.length]
          : activeSeason === 'winter'
          ? winterFrostedPine[i % winterFrostedPine.length]
          : activeSeason === 'summer'
          ? summerGreens[i % summerGreens.length]
          : t.color;

      // In winter, pines shed most lower needles leaving sparse frosted tops
      const winterThin = activeSeason === 'winter' ? 0.42 : 1;

      dummy.position.set(t.x, 3.1 * t.scale, t.z);
      dummy.scale.set(
        t.scale * 1.05 * winterThin,
        t.scale * 0.9 * winterThin,
        t.scale * 1.05 * winterThin
      );
      dummy.updateMatrix();
      pineLayer1Ref.current?.setMatrixAt(i, dummy.matrix);
      color.set(baseCol);
      pineLayer1Ref.current?.setColorAt(i, color);

      dummy.position.set(t.x, 4.7 * t.scale, t.z);
      dummy.scale.set(
        t.scale * 0.82 * (activeSeason === 'winter' ? 0.55 : 1),
        t.scale * 0.85 * (activeSeason === 'winter' ? 0.55 : 1),
        t.scale * 0.82 * (activeSeason === 'winter' ? 0.55 : 1)
      );
      dummy.updateMatrix();
      pineLayer2Ref.current?.setMatrixAt(i, dummy.matrix);
      color.set(baseCol).offsetHSL(0.01, 0.02, 0.04);
      pineLayer2Ref.current?.setColorAt(i, color);

      dummy.position.set(t.x, 6.1 * t.scale, t.z);
      dummy.scale.set(
        t.scale * 0.58 * (activeSeason === 'winter' ? 0.65 : 1),
        t.scale * 0.75 * (activeSeason === 'winter' ? 0.65 : 1),
        t.scale * 0.58 * (activeSeason === 'winter' ? 0.65 : 1)
      );
      dummy.updateMatrix();
      pineLayer3Ref.current?.setMatrixAt(i, dummy.matrix);
      color.set(baseCol).offsetHSL(0.01, 0.03, 0.08);
      pineLayer3Ref.current?.setColorAt(i, color);
    });

    [pineTrunkRef, pineLayer1Ref, pineLayer2Ref, pineLayer3Ref].forEach((r) => {
      if (r.current) {
        r.current.instanceMatrix.needsUpdate = true;
        if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
      }
    });

    pastelTrees.forEach((t, i) => {
      dummy.position.set(t.x, 2.1 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      birchTrunkRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(activeSeason === 'winter' ? '#5e544d' : t.trunkColor);
      birchTrunkRef.current?.setColorAt(i, color);

      // Bare forked winter branches (visible in winter when leaves shed!)
      const bScale = activeSeason === 'winter' ? t.scale : 0;
      for (let b = 0; b < 3; b++) {
        const ang = t.rot + (b * Math.PI * 2) / 3;
        dummy.position.set(
          t.x + Math.cos(ang) * 0.52 * t.scale,
          3.85 * t.scale + (b % 2) * 0.45 * t.scale,
          t.z + Math.sin(ang) * 0.52 * t.scale
        );
        dummy.rotation.set(Math.sin(ang) * 0.62, ang, -Math.cos(ang) * 0.62);
        dummy.scale.set(bScale, bScale, bScale);
        dummy.updateMatrix();
        winterBranchRef.current?.setMatrixAt(i * 3 + b, dummy.matrix);
      }

      // Seasonal canopy color & shedding
      let crownCol = t.crownColor;
      let crownMult = 1;
      if (activeSeason === 'spring') {
        // ~35% of deciduous trees burst into blooming cherry blossoms!
        crownCol = i % 3 === 0 ? springSakura[i % springSakura.length] : t.crownColor;
      } else if (activeSeason === 'summer') {
        crownCol = summerGreens[i % summerGreens.length];
      } else if (activeSeason === 'autumn') {
        crownCol = autumnPalette[i % autumnPalette.length];
      } else if (activeSeason === 'winter') {
        // Almost all leaves shed in winter (leaving bare trunks & branches!)
        crownMult = 0;
      }

      dummy.position.set(t.x, 4.8 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(
        t.scale * 1.15 * crownMult,
        t.scale * 1.4 * crownMult,
        t.scale * 1.15 * crownMult
      );
      dummy.updateMatrix();
      birchCrown1Ref.current?.setMatrixAt(i, dummy.matrix);
      color.set(crownCol);
      birchCrown1Ref.current?.setColorAt(i, color);

      dummy.position.set(
        t.x + Math.cos(t.rot) * 0.85 * t.scale,
        4.2 * t.scale,
        t.z + Math.sin(t.rot) * 0.85 * t.scale
      );
      dummy.scale.set(
        t.scale * 0.88 * crownMult,
        t.scale * 0.95 * crownMult,
        t.scale * 0.88 * crownMult
      );
      dummy.updateMatrix();
      birchCrown2Ref.current?.setMatrixAt(i, dummy.matrix);
      color.set(crownCol).offsetHSL(0, 0.02, 0.04);
      birchCrown2Ref.current?.setColorAt(i, color);
    });

    [birchTrunkRef, birchCrown1Ref, birchCrown2Ref, winterBranchRef].forEach((r) => {
      if (r.current) {
        r.current.instanceMatrix.needsUpdate = true;
        if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
      }
    });

    // Meadow tulips (buried under snow in winter)
    const tulipMult = activeSeason === 'winter' ? 0 : 1;
    tulips.forEach((f, i) => {
      dummy.position.set(f.x, 0.22 * f.scale, f.z);
      dummy.rotation.set(0, f.rot, 0);
      dummy.scale.set(f.scale * tulipMult, f.scale * tulipMult, f.scale * tulipMult);
      dummy.updateMatrix();
      tulipLeafRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(f.x, 0.56 * f.scale, f.z);
      dummy.rotation.set(0, f.rot, 0);
      dummy.scale.set(
        f.scale * tulipMult,
        f.scale * 1.2 * tulipMult,
        f.scale * tulipMult
      );
      dummy.updateMatrix();
      tulipBloomRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(f.color);
      tulipBloomRef.current?.setColorAt(i, color);
    });

    [tulipLeafRef, tulipBloomRef].forEach((r) => {
      if (r.current) {
        r.current.instanceMatrix.needsUpdate = true;
        if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
      }
    });
  }, [pines, pastelTrees, tulips, activeSeason]);

  const trailStrips = useMemo(() => {
    const strips: Array<{
      key: string;
      midX: number;
      midZ: number;
      length: number;
      angle: number;
    }> = [];
    TRAIL_SEGMENTS.forEach((seg, sIdx) => {
      for (let i = 0; i < seg.length - 1; i++) {
        const p1 = mapToWorld(seg[i][0], seg[i][1]);
        const p2 = mapToWorld(seg[i + 1][0], seg[i + 1][1]);
        const dx = p2.x - p1.x;
        const dz = p2.z - p1.z;
        const length = Math.hypot(dx, dz) + 2.0;
        const angle = Math.atan2(dx, dz);
        strips.push({
          key: `trail-${sIdx}-${i}`,
          midX: (p1.x + p2.x) / 2,
          midZ: (p1.z + p2.z) / 2,
          length,
          angle,
        });
      }
    });
    return strips;
  }, []);

  const ziplineGeo = useMemo(() => {
    const start = mapToWorld(0.39, 0.455);
    const end = mapToWorld(0.51, 0.69);
    const p1 = new THREE.Vector3(start.x, 12.5, start.z);
    const p2 = new THREE.Vector3(end.x, 6.2, end.z);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const length = p1.distanceTo(p2);
    const dir = p2.clone().sub(p1).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir
    );
    return { mid, length, quat, end };
  }, []);

  const lakeWaveTex = useMemo(() => {
    const base = getFlowingStreamTexture();
    const cloned = base.clone();
    cloned.wrapS = THREE.RepeatWrapping;
    cloned.wrapT = THREE.RepeatWrapping;
    cloned.repeat.set(5, 5);
    cloned.needsUpdate = true;
    return cloned;
  }, []);
  const lakeWaveCrestRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const tmpWaterCol = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const weather = getWeatherAtmosphere(activeWeather);
    const gust = evaluateWindGust(t);

    // 1. Lake Miyazawa scrolling water ripples & wind-driven wave crests (fixed steady water level at y=0.05)
    const wavePower = weather.waveStrength * (0.45 + gust * 0.85);
    lakeWaveTex.offset.x += delta * (0.04 + wavePower * 0.42);
    lakeWaveTex.offset.y += delta * (0.02 + wavePower * 0.18);

    if (lakeRef.current) {
      lakeRef.current.position.y = 0.05;
    }

    tmpWaterCol.copy(tod.waterColor);
    if (weather.lightTintAmount > 0) {
      tmpWaterCol.lerp(weather.lightTintColor, weather.lightTintAmount * 0.6);
    }
    for (const mat of lakeWaterMatRefs.current) {
      if (mat) mat.color.copy(tmpWaterCol);
    }
    for (const crest of lakeWaveCrestRefs.current) {
      if (crest) {
        crest.opacity = 0.08 + wavePower * 0.34;
      }
    }

    // 2. Canoes bob & roll dynamically with the lake waves
    const boatWave = 1 + wavePower * 2.6;
    if (canoe1Ref.current) {
      canoe1Ref.current.position.y = 0.22 + Math.sin(t * 1.6 * boatWave) * (0.05 + wavePower * 0.1);
      canoe1Ref.current.rotation.z = Math.sin(t * 1.3 * boatWave) * (0.04 + wavePower * 0.14);
      canoe1Ref.current.rotation.x = Math.cos(t * 1.1 * boatWave) * (0.02 + wavePower * 0.07);
    }
    if (canoe2Ref.current) {
      canoe2Ref.current.position.y =
        0.22 + Math.cos(t * 1.4 * boatWave + 1.5) * (0.05 + wavePower * 0.1);
      canoe2Ref.current.rotation.z =
        Math.cos(t * 1.1 * boatWave + 1.5) * (0.04 + wavePower * 0.14);
    }

    // 3. Forest canopies & meadow tulips gently sway in rolling wind gusts (一陣一陣的風)
    const canopySway = Math.sin(t * 2.4) * weather.windStrength * gust * 0.22;
    if (pineLayer2Ref.current) pineLayer2Ref.current.position.x = canopySway * 0.55;
    if (pineLayer3Ref.current) pineLayer3Ref.current.position.x = canopySway;
    if (birchCrown2Ref.current) birchCrown2Ref.current.position.x = canopySway * 0.8;
    if (tulipBloomRef.current) {
      tulipBloomRef.current.position.x =
        Math.sin(t * 3.2) * weather.windStrength * gust * 0.16;
    }
  });

  const canoe1Pos = mapToWorld(0.53, 0.42);
  const canoe2Pos = mapToWorld(0.67, 0.32);

  // Iconic Tove Jansson Horizon Mountains + Towering Eastern Lonely Mountains (Issue #14)
  const storybookMountains = [
    { pos: [-82, 22, -112] as [number, number, number], r: 40, h: 46, color: '#c4c9d4' },
    { pos: [-26, 26, -120] as [number, number, number], r: 48, h: 56, color: '#cfd3dc' },
    { pos: [34, 25, -116] as [number, number, number], r: 50, h: 54, color: '#d8ccd4' },
    { pos: [94, 24, -104] as [number, number, number], r: 46, h: 50, color: '#c4b8c7' },
    // Towering Eastern Lonely Mountains (環繞山谷東側的高聳山脈)
    { pos: [134, 28, -62] as [number, number, number], r: 40, h: 60, color: '#7a8399' },
    { pos: [142, 34, -15] as [number, number, number], r: 46, h: 72, color: '#6b758c' },
    { pos: [132, 31, 32] as [number, number, number], r: 42, h: 66, color: '#737d94' },
    { pos: [124, 24, 78] as [number, number, number], r: 38, h: 50, color: '#838da3' },
  ];

  return (
    <group>
      {/* Watercolor Gouache Storybook Meadow Ground (snow-covered in Winter!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[25, 0, 0]} receiveShadow>
        <planeGeometry args={[280, 300]} />
        <meshStandardMaterial
          key={`ground-${activeSeason === 'winter' ? 'snow' : 'meadow'}`}
          map={activeSeason === 'winter' ? null : meadowTex}
          color={
            activeSeason === 'winter'
              ? '#eef5fc'
              : activeSeason === 'autumn'
              ? '#e3c794'
              : activeSeason === 'summer'
              ? '#edf7e4'
              : '#ffffff'
          }
          roughness={activeSeason === 'winter' ? 0.85 : 0.97}
        />
      </mesh>

      {/* Painterly Jagged Storybook Horizon & Eastern Lonely Mountains */}
      {storybookMountains.map((m, idx) => (
        <group key={idx} position={m.pos}>
          <mesh>
            <coneGeometry args={[m.r, m.h, 5]} />
            <meshToonMaterial color={m.color} gradientMap={toonGrad} />
          </mesh>
          {/* Soft white snow-sketch peak cap */}
          <mesh position={[0, m.h * 0.34, 0]}>
            <coneGeometry args={[m.r * 0.34, m.h * 0.32, 5]} />
            <meshToonMaterial color="#faf8f2" gradientMap={toonGrad} />
          </mesh>
        </group>
      ))}

      {/* Warm Cream-Sand Storybook Walking Paths (frosted with snow in Winter) */}
      <group position={[0, 0.03, 0]}>
        {trailStrips.map((strip) => (
          <mesh
            key={strip.key}
            position={[strip.midX, 0, strip.midZ]}
            rotation={[-Math.PI / 2, 0, -strip.angle]}
            receiveShadow
          >
            <planeGeometry args={[3.5, strip.length]} />
            <meshStandardMaterial
              color={
                activeSeason === 'winter'
                  ? '#dce7f2'
                  : activeSeason === 'autumn'
                  ? '#e6d3b3'
                  : '#f5ebd6'
              }
              roughness={0.94}
            />
          </mesh>
        ))}
      </group>

      {/* === WESTERN SEA (西側外海 — Issue #14) === */}
      <group position={[0, 0.04, 0]}>
        {/* Sandy coastal beach strip along x = WESTERN_SEA_SHORE_X */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[WESTERN_SEA_SHORE_X + 1.8, -0.015, 0]}
          receiveShadow
        >
          <planeGeometry args={[8.5, 260]} />
          <meshStandardMaterial color="#e8dcbe" roughness={0.96} />
        </mesh>
        {/* Vast Western Sea water plane */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[WESTERN_SEA_SHORE_X - 130, 0.015, 0]}
          receiveShadow
        >
          <planeGeometry args={[260, 320]} />
          <meshStandardMaterial
            ref={(el) => {
              lakeWaterMatRefs.current[10] = el;
            }}
            color="#6ca8ba"
            roughness={0.26}
            metalness={0.1}
            transparent
            opacity={0.94}
          />
        </mesh>
        {/* Western Sea animated wave-crest ripples */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[WESTERN_SEA_SHORE_X - 130, 0.04, 0]}
        >
          <planeGeometry args={[258, 318]} />
          <meshBasicMaterial
            ref={(el) => {
              lakeWaveCrestRefs.current[10] = el;
            }}
            map={lakeWaveTex}
            color="#e8f7fc"
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Lake Miyazawa (pastel Nordic teal-blue water) */}
      <group ref={lakeRef} position={[0, 0.05, 0]}>
        {LAKE_ELLIPSES.map((e, idx) => (
          <group key={idx} position={[e.x, 0, e.z]}>
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, -0.02, 0]}
              scale={[e.rx + 2.2, e.rz + 2.2, 1]}
              receiveShadow
            >
              <circleGeometry args={[1, 36]} />
              <meshStandardMaterial color="#e8dcbe" roughness={0.96} />
            </mesh>
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.02, 0]}
              scale={[e.rx, e.rz, 1]}
              receiveShadow
            >
              <circleGeometry args={[1, 36]} />
              <meshStandardMaterial
                ref={(el) => {
                  lakeWaterMatRefs.current[idx] = el;
                }}
                color="#79b3be"
                roughness={0.28}
                metalness={0.08}
              />
            </mesh>
            {/* Shimmering scrolling wave-ripple surface (intensifies when windy/rainy) */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.045, 0]}
              scale={[e.rx * 0.98, e.rz * 0.98, 1]}
            >
              <circleGeometry args={[1, 36]} />
              <meshBasicMaterial
                ref={(el) => {
                  lakeWaveCrestRefs.current[idx] = el;
                }}
                map={lakeWaveTex}
                color="#e8f7fc"
                transparent
                opacity={0.12}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Floating Wooden Canoes */}
      <group ref={canoe1Ref} position={[canoe1Pos.x, 0.22, canoe1Pos.z]} rotation={[0, 0.6, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.4, 3.6]} />
          <meshToonMaterial color="#c4784a" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.9, 0.15, 0.4]} />
          <meshToonMaterial color="#f2e1bf" gradientMap={toonGrad} />
        </mesh>
      </group>

      <group ref={canoe2Ref} position={[canoe2Pos.x, 0.22, canoe2Pos.z]} rotation={[0, -0.8, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.45, 3.4]} />
          <meshToonMaterial color="#de715d" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 1.1, 0.2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
          <meshToonMaterial color="#faf5e8" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 2.0, 0.2]} castShadow>
          <coneGeometry args={[1.2, 0.45, 10]} />
          <meshToonMaterial color="#d45546" gradientMap={toonGrad} />
        </mesh>
      </group>

      {/* Hobgoblin's Zipline Cable */}
      <mesh position={ziplineGeo.mid} quaternion={ziplineGeo.quat}>
        <cylinderGeometry args={[0.06, 0.06, ziplineGeo.length, 6]} />
        <meshStandardMaterial color="#4c5452" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[ziplineGeo.end.x, 3.1, ziplineGeo.end.z]} castShadow>
        <cylinderGeometry args={[0.35, 0.45, 6.2, 8]} />
        <meshToonMaterial color="#876649" gradientMap={toonGrad} />
      </mesh>

      {/* Instanced Layered Nordic Pines (Storybook Toon Shading) */}
      <instancedMesh
        ref={pineTrunkRef}
        args={[undefined, undefined, pines.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.2, 0.34, 2.7, 7]} />
        <meshToonMaterial color="#7d624d" gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={pineLayer1Ref}
        args={[undefined, undefined, pines.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.9, 2.8, 7]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={pineLayer2Ref}
        args={[undefined, undefined, pines.length]}
        castShadow
      >
        <coneGeometry args={[1.55, 2.5, 7]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={pineLayer3Ref}
        args={[undefined, undefined, pines.length]}
        castShadow
      >
        <coneGeometry args={[1.15, 2.2, 7]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>

      {/* Instanced Pastel & Autumn Storybook Canopy Trees (Ref 6!) */}
      <instancedMesh
        ref={birchTrunkRef}
        args={[undefined, undefined, pastelTrees.length]}
        castShadow
      >
        <cylinderGeometry args={[0.16, 0.28, 4.2, 7]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={birchCrown1Ref}
        args={[undefined, undefined, pastelTrees.length]}
        castShadow
      >
        <dodecahedronGeometry args={[1.65, 1]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={birchCrown2Ref}
        args={[undefined, undefined, pastelTrees.length]}
        castShadow
      >
        <dodecahedronGeometry args={[1.25, 1]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>
      {/* Bare forked winter branches revealed when deciduous leaves shed in Winter */}
      <instancedMesh
        ref={winterBranchRef}
        args={[undefined, undefined, pastelTrees.length * 3]}
        castShadow
      >
        <cylinderGeometry args={[0.045, 0.09, 1.9, 5]} />
        <meshToonMaterial color="#594f48" gradientMap={toonGrad} />
      </instancedMesh>

      {/* Instanced Tove Jansson Tulip & Wildflower Meadows (Ref 5!) */}
      <instancedMesh
        ref={tulipLeafRef}
        args={[undefined, undefined, tulips.length]}
      >
        <coneGeometry args={[0.3, 0.55, 4]} />
        <meshToonMaterial color="#7bb356" gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={tulipBloomRef}
        args={[undefined, undefined, tulips.length]}
      >
        <cylinderGeometry args={[0.26, 0.1, 0.36, 6]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>

      {/* Issue #5: Rich Storybook Flowers, Blossom Trees, Berry Bushes, Ferns & Stones */}
      <StorybookFlora trailStrips={trailStrips} />
    </group>
  );
}
