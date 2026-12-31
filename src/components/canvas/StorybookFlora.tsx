'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  LAKE_ELLIPSES,
  LANDMARKS,
  WALKABLE_PIERS,
  WORLD_BOUNDS,
  isPointInLake,
} from '@/lib/coordinates';
import { registerObstacleGroup } from '@/lib/worldObstacles';
import {
  getBlossomCanopyTexture,
  getBlueWhiteBellTexture,
  getCrownTulipTexture,
  getFernGrassTexture,
  getHandInkedEmeraldFirTexture,
  getHostaWhiteUmbelTexture,
  getInkBlossomTreeTexture,
  getInkDroopingSpruceTexture,
  getStarLilyTexture,
  getWhiteDaisyTexture,
  getYellowDaisyTexture,
} from '@/lib/plantTextures';
import { getStorybookToonGradient } from '@/lib/storybookTextures';
import { setRegisteredFlowers, type WorldFlowerSpot } from '@/lib/flowers';
import { getBrowserSeason } from '@/lib/constellations';
import { evaluateWindGust, getWeatherAtmosphere } from '@/lib/weather';
import { usePlayerStore } from '@/store/usePlayerStore';

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface FloraSpot {
  x: number;
  z: number;
  scale: number;
  rot: number;
}

const SHARED_FLORA_WIND_UNIFORMS = {
  uWindTime: { value: 0 },
  uWindPower: { value: 0.08 },
};

/**
 * Reusable Crossed-Plane InstancedMesh for painted storybook flowers & ferns.
 * Includes GPU vertex-shader rolling wind gust sway (一陣一陣的隨風飄逸)!
 */
function CrossedFloraInstances({
  spots,
  texture,
  width = 1.1,
  height = 1.1,
}: {
  spots: FloraSpot[];
  texture: THREE.Texture;
  width?: number;
  height?: number;
}) {
  const planeARef = useRef<THREE.InstancedMesh>(null);
  const planeBRef = useRef<THREE.InstancedMesh>(null);

  const windMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      alphaTest: 0.38,
      transparent: true,
      side: THREE.DoubleSide,
      roughness: 0.92,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = SHARED_FLORA_WIND_UNIFORMS.uWindTime;
      shader.uniforms.uWindPower = SHARED_FLORA_WIND_UNIFORMS.uWindPower;
      shader.vertexShader =
        `uniform float uWindTime;\nuniform float uWindPower;\n` +
        shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float bendFactor = pow(clamp(uv.y, 0.0, 1.0), 1.65);
        #ifdef USE_INSTANCING
          vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 instPos = vec3(0.0);
        #endif
        float gustWave = sin(uWindTime * 2.8 - instPos.x * 0.16 - instPos.z * 0.11);
        float flutter = sin(uWindTime * 6.4 + instPos.x * 0.55 + instPos.z * 0.43) * 0.25;
        float sway = (0.35 + gustWave * 0.65 + flutter) * uWindPower * bendFactor;
        transformed.x += sway;
        transformed.z += sway * 0.35;
        transformed.y -= abs(sway) * 0.18;
        `
      );
    };
    mat.customProgramCacheKey = () => 'storybook-flora-wind-v1';
    return mat;
  }, [texture]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    spots.forEach((s, i) => {
      dummy.position.set(s.x, (height * s.scale) / 2, s.z);
      dummy.rotation.set(0, s.rot, 0);
      dummy.scale.set(s.scale, s.scale, s.scale);
      dummy.updateMatrix();
      planeARef.current?.setMatrixAt(i, dummy.matrix);

      dummy.rotation.set(0, s.rot + Math.PI / 2, 0);
      dummy.updateMatrix();
      planeBRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (planeARef.current) planeARef.current.instanceMatrix.needsUpdate = true;
    if (planeBRef.current) planeBRef.current.instanceMatrix.needsUpdate = true;
  }, [spots, height]);

  if (spots.length === 0) return null;

  return (
    <group>
      <instancedMesh
        ref={planeARef}
        args={[undefined, undefined, spots.length]}
        material={windMaterial}
        frustumCulled={false}
      >
        <planeGeometry args={[width, height, 1, 3]} />
      </instancedMesh>
      <instancedMesh
        ref={planeBRef}
        args={[undefined, undefined, spots.length]}
        material={windMaterial}
        frustumCulled={false}
      >
        <planeGeometry args={[width, height, 1, 3]} />
      </instancedMesh>
    </group>
  );
}

/**
 * 3-Plane Star-Crossed InstancedMesh (0°, 60°, 120°) for hand-inked Tove Jansson trees.
 * Looks lush from 360° and sways smoothly in rolling wind gusts!
 */
function StorybookTreeInstances({
  spots,
  texture,
  width = 5.2,
  height = 6.2,
  tintColor = '#ffffff',
}: {
  spots: FloraSpot[];
  texture: THREE.Texture;
  width?: number;
  height?: number;
  tintColor?: string;
}) {
  const planeARef = useRef<THREE.InstancedMesh>(null);
  const planeBRef = useRef<THREE.InstancedMesh>(null);
  const planeCRef = useRef<THREE.InstancedMesh>(null);

  const windMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      alphaTest: 0.4,
      transparent: true,
      side: THREE.DoubleSide,
      roughness: 0.94,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = SHARED_FLORA_WIND_UNIFORMS.uWindTime;
      shader.uniforms.uWindPower = SHARED_FLORA_WIND_UNIFORMS.uWindPower;
      shader.vertexShader =
        `uniform float uWindTime;\nuniform float uWindPower;\n` +
        shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float bendFactor = pow(clamp(uv.y, 0.0, 1.0), 1.9);
        #ifdef USE_INSTANCING
          vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 instPos = vec3(0.0);
        #endif
        float gustWave = sin(uWindTime * 2.1 - instPos.x * 0.12 - instPos.z * 0.09);
        float sway = (0.28 + gustWave * 0.72) * uWindPower * 1.45 * bendFactor;
        transformed.x += sway;
        transformed.z += sway * 0.3;
        `
      );
    };
    mat.customProgramCacheKey = () => 'storybook-tree-wind-v1';
    return mat;
  }, [texture]);

  useEffect(() => {
    windMaterial.color.set(tintColor);
  }, [windMaterial, tintColor]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    spots.forEach((s, i) => {
      dummy.position.set(s.x, (height * s.scale) / 2, s.z);
      dummy.scale.set(s.scale, s.scale, s.scale);

      dummy.rotation.set(0, s.rot, 0);
      dummy.updateMatrix();
      planeARef.current?.setMatrixAt(i, dummy.matrix);

      dummy.rotation.set(0, s.rot + Math.PI / 3, 0);
      dummy.updateMatrix();
      planeBRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.rotation.set(0, s.rot + (2 * Math.PI) / 3, 0);
      dummy.updateMatrix();
      planeCRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (planeARef.current) planeARef.current.instanceMatrix.needsUpdate = true;
    if (planeBRef.current) planeBRef.current.instanceMatrix.needsUpdate = true;
    if (planeCRef.current) planeCRef.current.instanceMatrix.needsUpdate = true;
  }, [spots, height]);

  if (spots.length === 0) return null;

  return (
    <group>
      <instancedMesh
        ref={planeARef}
        args={[undefined, undefined, spots.length]}
        material={windMaterial}
        frustumCulled={false}
      >
        <planeGeometry args={[width, height, 1, 4]} />
      </instancedMesh>
      <instancedMesh
        ref={planeBRef}
        args={[undefined, undefined, spots.length]}
        material={windMaterial}
        frustumCulled={false}
      >
        <planeGeometry args={[width, height, 1, 4]} />
      </instancedMesh>
      <instancedMesh
        ref={planeCRef}
        args={[undefined, undefined, spots.length]}
        material={windMaterial}
        frustumCulled={false}
      >
        <planeGeometry args={[width, height, 1, 4]} />
      </instancedMesh>
    </group>
  );
}

export function StorybookFlora({
  trailStrips,
}: {
  trailStrips: Array<{ midX: number; midZ: number; length: number; angle: number }>;
}) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const seasonMode = usePlayerStore((s) => s.seasonMode);
  const manualSeason = usePlayerStore((s) => s.manualSeason);
  const activeSeason = seasonMode === 'manual' ? manualSeason : getBrowserSeason();
  const isSpring = activeSeason === 'spring';
  const isAutumn = activeSeason === 'autumn';
  const isWinter = activeSeason === 'winter';

  // Drive GPU wind-gust vertex shader for all flowers & ferns (一陣一陣的隨風飄逸)
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const weather = getWeatherAtmosphere(activeWeather);
    const gust = evaluateWindGust(t);
    SHARED_FLORA_WIND_UNIFORMS.uWindTime.value = t;
    SHARED_FLORA_WIND_UNIFORMS.uWindPower.value =
      0.04 + weather.windStrength * gust * 0.48;
  });

  // Textures from References 1-11
  const texYellowDaisy = useMemo(() => getYellowDaisyTexture(), []);
  const texHostaUmbel = useMemo(() => getHostaWhiteUmbelTexture(), []);
  const texWhiteDaisy = useMemo(() => getWhiteDaisyTexture(), []);
  const texStarLily = useMemo(() => getStarLilyTexture(), []);
  const texCrownTulip = useMemo(() => getCrownTulipTexture(), []);
  const texBlueBell = useMemo(() => getBlueWhiteBellTexture(), []);
  const texFern = useMemo(() => getFernGrassTexture(), []);

  const texInkYellowTree = useMemo(() => getInkBlossomTreeTexture('yellow'), []);
  const texInkWhiteTree = useMemo(() => getInkBlossomTreeTexture('white'), []);
  const texInkSpruce = useMemo(() => getInkDroopingSpruceTexture(), []);
  const texInkFir = useMemo(() => getHandInkedEmeraldFirTexture(), []);
  const texCanopyChestnut = useMemo(
    () => getBlossomCanopyTexture('chestnut-cones'),
    []
  );

  // Refs for 3D Trees, Berry Bushes, and Stones
  const stoneRef = useRef<THREE.InstancedMesh>(null);
  const berryBushLeafRef = useRef<THREE.InstancedMesh>(null);
  const berryDotRef = useRef<THREE.InstancedMesh>(null);
  const pinkTreeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const pinkTreeCanopyRef = useRef<THREE.InstancedMesh>(null);

  const blossomTrunkRef = useRef<THREE.InstancedMesh>(null);
  const blossomChestnutRef = useRef<THREE.InstancedMesh>(null);
  const winterBareBranchRef = useRef<THREE.InstancedMesh>(null);

  // Helper to check trail & wooden pier proximity
  const isOnTrail = (x: number, z: number, margin = 2.85) => {
    for (const pier of WALKABLE_PIERS) {
      if (
        x >= pier.minX - margin &&
        x <= pier.maxX + margin &&
        z >= pier.minZ - margin &&
        z <= pier.maxZ + margin
      ) {
        return true;
      }
    }
    for (const s of trailStrips) {
      const dx = x - s.midX;
      const dz = z - s.midZ;
      const cos = Math.cos(s.angle);
      const sin = Math.sin(s.angle);
      const localX = dx * cos - dz * sin;
      const localZ = dx * sin + dz * cos;
      if (Math.abs(localX) < margin && Math.abs(localZ) < s.length * 0.5 + 1.2) {
        return true;
      }
    }
    return false;
  };

  // Generate clustered layouts inspired by Reference 9 & Reference 11
  const {
    yellowDaisies,
    hostaUmbels,
    whiteDaisies,
    starLilies,
    crownTulips,
    blueBells,
    ferns,
    stones,
    berryBushes,
    pinkTrees,
    yellowBlossomTrees,
    whiteBlossomTrees,
    inkSpruces,
    inkFirs,
    chestnutTrees,
  } = useMemo(() => {
    const rand = mulberry32(20261205);

    const safeGround = (
      x: number,
      z: number,
      lakeMargin = 2.0,
      trailMargin = 2.95
    ) => {
      if (
        x < WORLD_BOUNDS.minX + 8 ||
        x > WORLD_BOUNDS.maxX - 8 ||
        z < WORLD_BOUNDS.minZ + 8 ||
        z > WORLD_BOUNDS.maxZ - 8
      ) {
        return false;
      }
      if (isPointInLake(x, z, lakeMargin)) return false;
      if (isOnTrail(x, z, trailMargin)) return false;
      for (const lm of LANDMARKS) {
        if (Math.hypot(x - lm.x, z - lm.z) < lm.collisionRadius + 2.0) {
          return false;
        }
      }
      return true;
    };

    const spawnCluster = (
      target: FloraSpot[],
      centerCount: number,
      perCluster: number,
      radius: number,
      scaleMin: number,
      scaleMax: number,
      lakeMargin = 2.0,
      trailMargin = 2.95
    ) => {
      let tries = 0;
      let clusters = 0;
      while (clusters < centerCount && tries < centerCount * 24) {
        tries++;
        const cx =
          WORLD_BOUNDS.minX + 12 + rand() * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX - 24);
        const cz =
          WORLD_BOUNDS.minZ + 12 + rand() * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ - 24);
        if (!safeGround(cx, cz, lakeMargin, trailMargin)) continue;
        clusters++;
        for (let i = 0; i < perCluster; i++) {
          const ang = rand() * Math.PI * 2;
          const dist = Math.pow(rand(), 0.7) * radius;
          const x = cx + Math.cos(ang) * dist;
          const z = cz + Math.sin(ang) * dist;
          if (!safeGround(x, z, lakeMargin * 0.7, trailMargin)) continue;
          target.push({
            x,
            z,
            scale: scaleMin + rand() * (scaleMax - scaleMin),
            rot: rand() * Math.PI,
          });
        }
      }
    };

    const yDaisies: FloraSpot[] = [];
    const hUmbels: FloraSpot[] = [];
    const wDaisies: FloraSpot[] = [];
    const sLilies: FloraSpot[] = [];
    const cTulips: FloraSpot[] = [];
    const bBells: FloraSpot[] = [];
    const fernList: FloraSpot[] = [];

    // Ref 9 & 11 Clustered Meadow Patches (all strictly outside trails)
    spawnCluster(wDaisies, 18, 9, 4.5, 0.75, 1.15, 2.0, 2.95);
    spawnCluster(yDaisies, 14, 7, 3.8, 0.85, 1.25, 2.0, 2.95);
    spawnCluster(sLilies, 16, 6, 3.2, 0.9, 1.35, 2.0, 2.95);
    spawnCluster(cTulips, 12, 6, 3.0, 0.8, 1.15, 2.0, 2.95);
    spawnCluster(bBells, 16, 7, 3.6, 0.85, 1.25, 2.0, 2.95);
    spawnCluster(hUmbels, 12, 5, 3.5, 1.0, 1.45, 2.0, 3.1);
    spawnCluster(fernList, 28, 6, 4.2, 0.9, 1.5, 1.0, 2.95);

    // Line walking trail edges with Star Lilies & Ferns strictly outside trail surface
    trailStrips.forEach((strip, idx) => {
      if (idx % 2 !== 0) return;
      for (const side of [-1, 1]) {
        const ox = Math.cos(strip.angle) * side * 3.15;
        const oz = -Math.sin(strip.angle) * side * 3.15;
        const fx = strip.midX + ox + (rand() - 0.5) * 0.9;
        const fz = strip.midZ + oz + (rand() - 0.5) * 0.9;
        if (!isPointInLake(fx, fz, 1.4) && !isOnTrail(fx, fz, 2.75)) {
          sLilies.push({ x: fx, z: fz, scale: 0.95 + rand() * 0.35, rot: rand() * Math.PI });
          const gx = fx + (rand() - 0.5) * 1.1;
          const gz = fz + (rand() - 0.5) * 1.1;
          if (!isPointInLake(gx, gz, 1.4) && !isOnTrail(gx, gz, 2.75)) {
            fernList.push({
              x: gx,
              z: gz,
              scale: 1.0 + rand() * 0.4,
              rot: rand() * Math.PI,
            });
          }
        }
      }
    });

    // Smooth dark lakeside stones & stepping stones (Ref 9!) — never on trails or piers
    const stoneList: Array<{
      x: number;
      y: number;
      z: number;
      sx: number;
      sy: number;
      sz: number;
      rot: number;
      color: string;
    }> = [];
    const stonePalette = ['#384247', '#4a5459', '#6e7573', '#2e363b', '#878b85'];

    // Ring stones along Lake Miyazawa shoreline
    for (const e of LAKE_ELLIPSES) {
      const count = 18;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + rand() * 0.2;
        const rScale = 0.86 + rand() * 0.24;
        const x = e.x + Math.cos(a) * e.rx * rScale;
        const z = e.z + Math.sin(a) * e.rz * rScale;
        if (isOnTrail(x, z, 3.8)) continue;
        stoneList.push({
          x,
          y: 0.16,
          z,
          sx: 0.9 + rand() * 1.6,
          sy: 0.32 + rand() * 0.45,
          sz: 0.8 + rand() * 1.3,
          rot: rand() * Math.PI,
          color: stonePalette[Math.floor(rand() * stonePalette.length)],
        });
      }
    }
    // Additional meadow & Lonely Mountain boulders
    for (let i = 0; i < 45; i++) {
      const x =
        WORLD_BOUNDS.minX + 12 + rand() * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX - 24);
      const z =
        WORLD_BOUNDS.minZ + 12 + rand() * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ - 24);
      if (!safeGround(x, z, 2.2, 3.8)) continue;
      stoneList.push({
        x,
        y: 0.24,
        z,
        sx: 0.65 + rand() * 1.1,
        sy: 0.4 + rand() * 0.5,
        sz: 0.6 + rand() * 1.0,
        rot: rand() * Math.PI,
        color: stonePalette[Math.floor(rand() * stonePalette.length)],
      });
    }

    // Ref 10: Red Berry Bushes (keep well clear of trails)
    const berryList: FloraSpot[] = [];
    spawnCluster(berryList, 14, 3, 2.8, 0.85, 1.25, 2.4, 3.6);

    // Ref 9, 10, 11: Special Flowering Trees
    const pinkList: FloraSpot[] = [];
    const yBlossomList: FloraSpot[] = [];
    const wBlossomList: FloraSpot[] = [];
    const chestnutList: FloraSpot[] = [];

    const spawnTreeSpots = (target: FloraSpot[], count: number) => {
      let t = 0;
      while (target.length < count && t < count * 35) {
        t++;
        const x =
          WORLD_BOUNDS.minX + 12 + rand() * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX - 24);
        const z =
          WORLD_BOUNDS.minZ + 12 + rand() * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ - 24);
        if (!safeGround(x, z, 4.2)) continue;
        if (isOnTrail(x, z, 5.0)) continue;
        target.push({ x, z, scale: 0.9 + rand() * 0.45, rot: rand() * Math.PI * 2 });
      }
    };

    const inkSpruceList: FloraSpot[] = [];
    const inkFirList: FloraSpot[] = [];
    spawnTreeSpots(pinkList, 18);      // Airy pink blossom trees
    spawnTreeSpots(yBlossomList, 28);  // Ref 1: yellow sunburst dark-ink trees
    spawnTreeSpots(wBlossomList, 26);  // Ref 2: white sunburst dark-ink trees
    spawnTreeSpots(inkSpruceList, 34); // Ref 3: slender drooping dark-ink spruces
    spawnTreeSpots(inkFirList, 36);    // Ref 4: hand-inked tiered emerald firs
    spawnTreeSpots(chestnutList, 14);  // Horse-chestnut cone blossom trees

    return {
      yellowDaisies: yDaisies,
      hostaUmbels: hUmbels,
      whiteDaisies: wDaisies,
      starLilies: sLilies,
      crownTulips: cTulips,
      blueBells: bBells,
      ferns: fernList,
      stones: stoneList,
      berryBushes: berryList,
      pinkTrees: pinkList,
      yellowBlossomTrees: yBlossomList,
      whiteBlossomTrees: wBlossomList,
      inkSpruces: inkSpruceList,
      inkFirs: inkFirList,
      chestnutTrees: chestnutList,
    };
  }, [trailStrips]);

  // Register all collectible flower coordinates for proximity picking (Issue #6)
  useEffect(() => {
    const allSpots: WorldFlowerSpot[] = [
      ...yellowDaisies.map((f) => ({ speciesId: 'yellow-daisy' as const, x: f.x, z: f.z })),
      ...hostaUmbels.map((f) => ({ speciesId: 'hosta-umbel' as const, x: f.x, z: f.z })),
      ...whiteDaisies.map((f) => ({ speciesId: 'white-daisy' as const, x: f.x, z: f.z })),
      ...starLilies.map((f) => ({ speciesId: 'star-lily' as const, x: f.x, z: f.z })),
      ...crownTulips.map((f) => ({ speciesId: 'crown-tulip' as const, x: f.x, z: f.z })),
      ...blueBells.map((f) => ({ speciesId: 'blue-bell' as const, x: f.x, z: f.z })),
      ...ferns.map((f) => ({ speciesId: 'forest-fern' as const, x: f.x, z: f.z })),
    ];
    setRegisteredFlowers(allSpots);
  }, [yellowDaisies, hostaUmbels, whiteDaisies, starLilies, crownTulips, blueBells, ferns]);

  // Register stones, berry bushes, and flowering/ink trees so roaming characters never walk through them
  useEffect(() => {
    registerObstacleGroup('flora-obstacles', [
      ...stones.map((s) => ({ x: s.x, z: s.z, r: Math.max(s.sx, s.sz) + 0.5 })),
      ...berryBushes.map((b) => ({ x: b.x, z: b.z, r: 0.95 * b.scale })),
      ...pinkTrees.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
      ...yellowBlossomTrees.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
      ...whiteBlossomTrees.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
      ...inkSpruces.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
      ...inkFirs.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
      ...chestnutTrees.map((t) => ({ x: t.x, z: t.z, r: 1.25 * t.scale })),
    ]);
  }, [
    stones,
    berryBushes,
    pinkTrees,
    yellowBlossomTrees,
    whiteBlossomTrees,
    inkSpruces,
    inkFirs,
    chestnutTrees,
  ]);

  // Populate Stone, Berry Bush, and Flowering Tree InstancedMeshes
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // 1. Stones
    stones.forEach((st, i) => {
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(0, st.rot, 0);
      dummy.scale.set(st.sx, st.sy, st.sz);
      dummy.updateMatrix();
      stoneRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(st.color);
      stoneRef.current?.setColorAt(i, color);
    });
    if (stoneRef.current) {
      stoneRef.current.instanceMatrix.needsUpdate = true;
      if (stoneRef.current.instanceColor) stoneRef.current.instanceColor.needsUpdate = true;
    }

    // 2. Red Berry Bushes (Ref 10)
    berryBushes.forEach((b, i) => {
      dummy.position.set(b.x, 0.7 * b.scale, b.z);
      dummy.rotation.set(0, b.rot, 0);
      dummy.scale.set(b.scale * 1.15, b.scale * 0.85, b.scale * 1.15);
      dummy.updateMatrix();
      berryBushLeafRef.current?.setMatrixAt(i, dummy.matrix);

      // Populate 5 red berry clusters per bush
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + b.rot;
        dummy.position.set(
          b.x + Math.cos(a) * 0.65 * b.scale,
          (0.65 + (k % 2) * 0.35) * b.scale,
          b.z + Math.sin(a) * 0.65 * b.scale
        );
        dummy.scale.setScalar(0.14 * b.scale);
        dummy.updateMatrix();
        berryDotRef.current?.setMatrixAt(i * 5 + k, dummy.matrix);
      }
    });
    if (berryBushLeafRef.current) berryBushLeafRef.current.instanceMatrix.needsUpdate = true;
    if (berryDotRef.current) berryDotRef.current.instanceMatrix.needsUpdate = true;

    // 3. Pink Blossom Trees (Ref 10)
    pinkTrees.forEach((t, i) => {
      dummy.position.set(t.x, 2.4 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      pinkTreeTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      // 3 airy pink blossom puffs per tree
      const offsets: Array<[number, number, number, number]> = [
        [0, 5.1, 0, 1.3],
        [-1.1, 4.4, 0.7, 0.95],
        [1.1, 4.6, -0.6, 1.0],
      ];
      offsets.forEach(([ox, oy, oz, sc], k) => {
        dummy.position.set(t.x + ox * t.scale, oy * t.scale, t.z + oz * t.scale);
        dummy.scale.set(t.scale * sc, t.scale * sc * 0.7, t.scale * sc);
        dummy.updateMatrix();
        pinkTreeCanopyRef.current?.setMatrixAt(i * 3 + k, dummy.matrix);
      });
    });
    if (pinkTreeTrunkRef.current) pinkTreeTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (pinkTreeCanopyRef.current) pinkTreeCanopyRef.current.instanceMatrix.needsUpdate = true;

    // 4. Chestnut Cone Blossom Trees
    chestnutTrees.forEach((t, i) => {
      dummy.position.set(t.x, 2.2 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      blossomTrunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 4.9 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale * 1.45, t.scale * 1.15, t.scale * 1.45);
      dummy.updateMatrix();
      blossomChestnutRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (blossomTrunkRef.current) blossomTrunkRef.current.instanceMatrix.needsUpdate = true;
    if (blossomChestnutRef.current) blossomChestnutRef.current.instanceMatrix.needsUpdate = true;

    // 5. Bare forked winter branches for deciduous pinkTrees & chestnutTrees
    const bareDeciduous = [...pinkTrees, ...chestnutTrees];
    bareDeciduous.forEach((t, idx) => {
      for (let b = 0; b < 3; b++) {
        const yaw = t.rot + (b * Math.PI * 2) / 3 + 0.35;
        const tilt = 0.52 + (b % 2) * 0.22;
        const bh = (3.4 + b * 0.45) * t.scale;
        dummy.position.set(
          t.x + Math.cos(yaw) * 0.62 * t.scale,
          bh,
          t.z + Math.sin(yaw) * 0.62 * t.scale
        );
        dummy.rotation.set(Math.sin(yaw) * tilt, yaw, -Math.cos(yaw) * tilt);
        dummy.scale.set(t.scale * 0.78, t.scale * (0.95 + (b % 2) * 0.28), t.scale * 0.78);
        dummy.updateMatrix();
        winterBareBranchRef.current?.setMatrixAt(idx * 3 + b, dummy.matrix);
      }
    });
    if (winterBareBranchRef.current) {
      winterBareBranchRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [
    stones,
    berryBushes,
    pinkTrees,
    chestnutTrees,
  ]);

  const pinkCanopyColor = isSpring
    ? '#f9acc6'
    : isAutumn
      ? '#d4692c'
      : '#629a5b';

  const berryBushColor = isAutumn ? '#a65a2e' : '#588a54';
  const chestnutCanopyColor = isAutumn ? '#d9874c' : '#ffffff';

  const yellowTreeTint = isAutumn ? '#e08b4a' : '#ffffff';
  const whiteTreeTint = isAutumn
    ? '#c77542'
    : isSpring
      ? '#ffdce8'
      : '#ffffff';
  const spruceTint = isAutumn
    ? '#c97d46'
    : isWinter
      ? '#cfe0ee'
      : '#ffffff';
  const firTint = isAutumn
    ? '#b86e3b'
    : isWinter
      ? '#d8e6f2'
      : '#ffffff';

  const bareBranchCount = (pinkTrees.length + chestnutTrees.length) * 3;

  return (
    <group>
      {/* 7 Hand-Drawn Storybook Flower & Fern Species (buried under snow in winter) */}
      {!isWinter && (
        <>
          <CrossedFloraInstances spots={yellowDaisies} texture={texYellowDaisy} width={1.1} height={1.1} />
          <CrossedFloraInstances spots={hostaUmbels} texture={texHostaUmbel} width={1.25} height={1.35} />
          <CrossedFloraInstances spots={whiteDaisies} texture={texWhiteDaisy} width={0.95} height={0.95} />
          <CrossedFloraInstances spots={starLilies} texture={texStarLily} width={1.15} height={1.15} />
          <CrossedFloraInstances spots={crownTulips} texture={texCrownTulip} width={0.95} height={1.0} />
          <CrossedFloraInstances spots={blueBells} texture={texBlueBell} width={1.0} height={1.05} />
          <CrossedFloraInstances spots={ferns} texture={texFern} width={1.35} height={1.15} />
        </>
      )}

      {/* 4 Hand-Inked Tove Jansson Tree Species (Refs 1–4, 3-plane 360° volumetric + wind sway!) */}
      {!isWinter && (
        <>
          <StorybookTreeInstances
            spots={yellowBlossomTrees}
            texture={texInkYellowTree}
            width={5.6}
            height={6.3}
            tintColor={yellowTreeTint}
          />
          <StorybookTreeInstances
            spots={whiteBlossomTrees}
            texture={texInkWhiteTree}
            width={5.6}
            height={6.3}
            tintColor={whiteTreeTint}
          />
        </>
      )}
      <StorybookTreeInstances
        spots={inkSpruces}
        texture={texInkSpruce}
        width={4.2}
        height={8.4}
        tintColor={spruceTint}
      />
      <StorybookTreeInstances
        spots={inkFirs}
        texture={texInkFir}
        width={4.8}
        height={7.8}
        tintColor={firTint}
      />

      {/* Smooth Lakeside & Meadow Stones */}
      <instancedMesh
        ref={stoneRef}
        args={[undefined, undefined, stones.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1, 1]} />
        <meshToonMaterial gradientMap={toonGrad} />
      </instancedMesh>

      {/* Red Berry Bushes (tucked under snow in winter) */}
      <instancedMesh
        ref={berryBushLeafRef}
        args={[undefined, undefined, berryBushes.length]}
        castShadow
        visible={!isWinter}
      >
        <dodecahedronGeometry args={[0.95, 1]} />
        <meshToonMaterial color={berryBushColor} gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={berryDotRef}
        args={[undefined, undefined, berryBushes.length * 5]}
        visible={!isWinter}
      >
        <sphereGeometry args={[1, 7, 7]} />
        <meshToonMaterial color="#e04338" gradientMap={toonGrad} />
      </instancedMesh>

      {/* Airy Blossom Trees (Spring Sakura / Summer Green / Autumn Orange / Winter Bare) */}
      <instancedMesh
        ref={pinkTreeTrunkRef}
        args={[undefined, undefined, pinkTrees.length]}
        castShadow
      >
        <cylinderGeometry args={[0.12, 0.24, 4.8, 7]} />
        <meshToonMaterial color="#5c6270" gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={pinkTreeCanopyRef}
        args={[undefined, undefined, pinkTrees.length * 3]}
        castShadow
        visible={!isWinter}
      >
        <dodecahedronGeometry args={[1.45, 1]} />
        <meshToonMaterial color={pinkCanopyColor} gradientMap={toonGrad} />
      </instancedMesh>

      {/* Horse-Chestnut Cone Blossom Trees (bare in winter) */}
      <instancedMesh
        ref={blossomTrunkRef}
        args={[undefined, undefined, chestnutTrees.length]}
        castShadow
      >
        <cylinderGeometry args={[0.24, 0.38, 4.4, 8]} />
        <meshToonMaterial color="#3d352e" gradientMap={toonGrad} />
      </instancedMesh>
      <instancedMesh
        ref={blossomChestnutRef}
        args={[undefined, undefined, chestnutTrees.length]}
        castShadow
        visible={!isWinter}
      >
        <sphereGeometry args={[1.85, 14, 10]} />
        <meshStandardMaterial
          map={texCanopyChestnut}
          color={chestnutCanopyColor}
          roughness={0.9}
        />
      </instancedMesh>

      {/* Bare Forked Winter Branches on Deciduous Trees */}
      <instancedMesh
        ref={winterBareBranchRef}
        args={[undefined, undefined, bareBranchCount]}
        castShadow
        visible={isWinter}
      >
        <cylinderGeometry args={[0.04, 0.11, 2.1, 6]} />
        <meshToonMaterial color="#4e463f" gradientMap={toonGrad} />
      </instancedMesh>
    </group>
  );
}
