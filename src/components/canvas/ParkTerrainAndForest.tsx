'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  LAKE_ELLIPSES,
  LANDMARKS,
  WORLD_BOUNDS,
  isPointInLake,
  mapToWorld,
} from '@/lib/coordinates';

// Deterministic pseudo-random generator so the forest layout is consistent across renders
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Main walking trail waypoints in normalized map coordinates (u, v) */
const TRAIL_SEGMENTS: Array<Array<[number, number]>> = [
  // Welcome Cove -> Emma's Theatre -> Kokemus -> Moominhouse -> Little My -> Hobgoblin -> Lighthouse -> Snufkin's Tent
  [
    [0.51, 0.85],
    [0.51, 0.77],
    [0.43, 0.75],
    [0.31, 0.74],
    [0.21, 0.73],
    [0.18, 0.63],
    [0.18, 0.54],
    [0.26, 0.56],
    [0.36, 0.54],
    [0.43, 0.49],
    [0.41, 0.40],
    [0.46, 0.34],
    [0.52, 0.33],
    [0.49, 0.24],
    [0.49, 0.20],
  ],
  // Branch to Bathing Hut
  [
    [0.43, 0.75],
    [0.44, 0.64],
    [0.45, 0.62],
  ],
  // Branch to Lonely Mountain Observatory
  [
    [0.41, 0.40],
    [0.34, 0.35],
    [0.27, 0.30],
  ],
  // Southern Promenade to Metsä Village
  [
    [0.51, 0.77],
    [0.62, 0.72],
    [0.72, 0.64],
    [0.82, 0.56],
    [0.85, 0.48],
    [0.83, 0.36],
  ],
];

function isNearTrail(x: number, z: number, threshold = 4.5): boolean {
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
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const foliage1Ref = useRef<THREE.InstancedMesh>(null);
  const foliage2Ref = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const lakeRef = useRef<THREE.Group>(null);
  const canoe1Ref = useRef<THREE.Group>(null);
  const canoe2Ref = useRef<THREE.Group>(null);

  // Precompute Nordic pine trees & flowers
  const { trees, flowers } = useMemo(() => {
    const rand = mulberry32(20261203);
    const treeList: Array<{ x: number; z: number; scale: number; rot: number; tint: string }> = [];
    const flowerList: Array<{ x: number; z: number; scale: number; color: string }> = [];

    const pineColors = ['#3c6b4d', '#487a56', '#2f5c41', '#54855c', '#3b6647'];
    const flowerColors = ['#f5e898', '#f2b8b5', '#ffffff', '#b8d8f5', '#f7c986'];

    let attempts = 0;
    while (treeList.length < 340 && attempts < 3000) {
      attempts++;
      const x =
        WORLD_BOUNDS.minX + 4 + rand() * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX - 8);
      const z =
        WORLD_BOUNDS.minZ + 4 + rand() * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ - 8);

      if (isPointInLake(x, z, 3.8)) continue;
      if (isNearTrail(x, z, 5.2)) continue;

      let nearLandmark = false;
      for (const lm of LANDMARKS) {
        if (Math.hypot(x - lm.x, z - lm.z) < lm.collisionRadius + 6.5) {
          nearLandmark = true;
          break;
        }
      }
      if (nearLandmark) continue;

      treeList.push({
        x,
        z,
        scale: 0.78 + rand() * 0.75,
        rot: rand() * Math.PI * 2,
        tint: pineColors[Math.floor(rand() * pineColors.length)],
      });
    }

    for (let i = 0; i < 240; i++) {
      const x =
        WORLD_BOUNDS.minX + 10 + rand() * (WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX - 20);
      const z =
        WORLD_BOUNDS.minZ + 10 + rand() * (WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ - 20);
      if (isPointInLake(x, z, 2.5)) continue;
      if (isNearTrail(x, z, 2.6)) continue;
      flowerList.push({
        x,
        z,
        scale: 0.6 + rand() * 0.6,
        color: flowerColors[Math.floor(rand() * flowerColors.length)],
      });
    }

    return { trees: treeList, flowers: flowerList };
  }, []);

  // Populate InstancedMeshes once
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    trees.forEach((t, i) => {
      // Trunk
      dummy.position.set(t.x, 1.3 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      // Lower cone foliage
      dummy.position.set(t.x, 3.6 * t.scale, t.z);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      foliage1Ref.current?.setMatrixAt(i, dummy.matrix);
      color.set(t.tint);
      foliage1Ref.current?.setColorAt(i, color);

      // Upper cone foliage
      dummy.position.set(t.x, 5.5 * t.scale, t.z);
      dummy.scale.set(t.scale * 0.78, t.scale * 0.85, t.scale * 0.78);
      dummy.updateMatrix();
      foliage2Ref.current?.setMatrixAt(i, dummy.matrix);
      color.set(t.tint).offsetHSL(0, 0.03, 0.05);
      foliage2Ref.current?.setColorAt(i, color);
    });

    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (foliage1Ref.current) {
      foliage1Ref.current.instanceMatrix.needsUpdate = true;
      if (foliage1Ref.current.instanceColor) {
        foliage1Ref.current.instanceColor.needsUpdate = true;
      }
    }
    if (foliage2Ref.current) {
      foliage2Ref.current.instanceMatrix.needsUpdate = true;
      if (foliage2Ref.current.instanceColor) {
        foliage2Ref.current.instanceColor.needsUpdate = true;
      }
    }

    flowers.forEach((f, i) => {
      dummy.position.set(f.x, 0.14, f.z);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.set(f.scale, f.scale, f.scale);
      dummy.updateMatrix();
      flowerRef.current?.setMatrixAt(i, dummy.matrix);
      color.set(f.color);
      flowerRef.current?.setColorAt(i, color);
    });

    if (flowerRef.current) {
      flowerRef.current.instanceMatrix.needsUpdate = true;
      if (flowerRef.current.instanceColor) {
        flowerRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [trees, flowers]);

  // Precompute trail ribbon strips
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
        const length = Math.hypot(dx, dz) + 1.8;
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

  // Zipline endpoints (Hobgoblin tower to Welcome Cove landing)
  const ziplineGeo = useMemo(() => {
    const start = mapToWorld(0.43, 0.49);
    const end = mapToWorld(0.56, 0.72);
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

  // Gentle lake shimmer & bobbing canoes
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lakeRef.current) {
      lakeRef.current.position.y = 0.06 + Math.sin(t * 0.9) * 0.03;
    }
    if (canoe1Ref.current) {
      canoe1Ref.current.position.y = 0.22 + Math.sin(t * 1.4) * 0.06;
      canoe1Ref.current.rotation.z = Math.sin(t * 1.1) * 0.04;
    }
    if (canoe2Ref.current) {
      canoe2Ref.current.position.y = 0.22 + Math.cos(t * 1.2 + 1.5) * 0.06;
      canoe2Ref.current.rotation.z = Math.cos(t * 0.95) * 0.04;
    }
  });

  const canoe1Pos = mapToWorld(0.66, 0.41);
  const canoe2Pos = mapToWorld(0.73, 0.31);

  return (
    <group>
      {/* Main storybook meadow ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[360, 280]} />
        <meshStandardMaterial color="#8fb573" roughness={0.95} />
      </mesh>

      {/* Soft rolling distant Nordic hills around the perimeter */}
      {[
        { pos: [-115, 7, -65] as [number, number, number], scale: [46, 16, 36] as [number, number, number], color: '#79a363' },
        { pos: [-55, 8, -88] as [number, number, number], scale: [55, 18, 30] as [number, number, number], color: '#6f995c' },
        { pos: [35, 7, -92] as [number, number, number], scale: [60, 15, 28] as [number, number, number], color: '#78a164' },
        { pos: [125, 6, -45] as [number, number, number], scale: [40, 14, 48] as [number, number, number], color: '#7da668' },
        { pos: [-125, 5, 25] as [number, number, number], scale: [38, 12, 55] as [number, number, number], color: '#84ad6c' },
      ].map((hill, idx) => (
        <mesh key={idx} position={hill.pos} scale={hill.scale} receiveShadow>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color={hill.color} roughness={0.96} />
        </mesh>
      ))}

      {/* Winding storybook cobblestone/sand walking paths */}
      <group position={[0, 0.03, 0]}>
        {trailStrips.map((strip) => (
          <mesh
            key={strip.key}
            position={[strip.midX, 0, strip.midZ]}
            rotation={[-Math.PI / 2, 0, -strip.angle]}
            receiveShadow
          >
            <planeGeometry args={[3.4, strip.length]} />
            <meshStandardMaterial color="#dfd4b8" roughness={0.94} />
          </mesh>
        ))}
      </group>

      {/* Miyazawa Lake (composite storybook water body) */}
      <group ref={lakeRef} position={[0, 0.06, 0]}>
        {LAKE_ELLIPSES.map((e, idx) => (
          <group key={idx} position={[e.x, 0, e.z]}>
            {/* Sandy shoreline rim */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, -0.02, 0]}
              scale={[e.rx + 2.2, e.rz + 2.2, 1]}
              receiveShadow
            >
              <circleGeometry args={[1, 36]} />
              <meshStandardMaterial color="#d8cea9" roughness={0.95} />
            </mesh>
            {/* Shimmering Nordic lake surface */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.02, 0]}
              scale={[e.rx, e.rz, 1]}
              receiveShadow
            >
              <circleGeometry args={[1, 36]} />
              <meshStandardMaterial
                color="#67a8c2"
                roughness={0.22}
                metalness={0.12}
                transparent
                opacity={0.92}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Cute floating wooden canoes on the lake */}
      <group ref={canoe1Ref} position={[canoe1Pos.x, 0.22, canoe1Pos.z]} rotation={[0, 0.6, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.4, 3.6]} />
          <meshStandardMaterial color="#b96d40" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.9, 0.15, 0.4]} />
          <meshStandardMaterial color="#e8d6b3" roughness={0.8} />
        </mesh>
      </group>

      <group ref={canoe2Ref} position={[canoe2Pos.x, 0.22, canoe2Pos.z]} rotation={[0, -0.8, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.45, 3.4]} />
          <meshStandardMaterial color="#d96b59" roughness={0.8} />
        </mesh>
        {/* Little storybook red parasol on the boat */}
        <mesh position={[0, 1.1, 0.2]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.8, 8]} />
          <meshStandardMaterial color="#f5f0e1" />
        </mesh>
        <mesh position={[0, 2.0, 0.2]} castShadow>
          <coneGeometry args={[1.2, 0.45, 10]} />
          <meshStandardMaterial color="#c94b3c" roughness={0.7} />
        </mesh>
      </group>

      {/* Hobgoblin's Zipline cable stretching across the lake */}
      <mesh position={ziplineGeo.mid} quaternion={ziplineGeo.quat}>
        <cylinderGeometry args={[0.06, 0.06, ziplineGeo.length, 6]} />
        <meshStandardMaterial color="#424a48" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Zipline landing post near Welcome Cove */}
      <mesh position={[ziplineGeo.end.x, 3.1, ziplineGeo.end.z]} castShadow>
        <cylinderGeometry args={[0.35, 0.45, 6.2, 8]} />
        <meshStandardMaterial color="#7d5c3e" roughness={0.85} />
      </mesh>

      {/* Instanced Nordic Pine Forest */}
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, trees.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.22, 0.36, 2.6, 7]} />
        <meshStandardMaterial color="#6e4e35" roughness={0.92} />
      </instancedMesh>

      <instancedMesh
        ref={foliage1Ref}
        args={[undefined, undefined, trees.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.85, 3.8, 7]} />
        <meshStandardMaterial roughness={0.88} />
      </instancedMesh>

      <instancedMesh
        ref={foliage2Ref}
        args={[undefined, undefined, trees.length]}
        castShadow
      >
        <coneGeometry args={[1.45, 3.2, 7]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>

      {/* Instanced Meadow Wildflowers */}
      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowers.length]}>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial roughness={0.8} />
      </instancedMesh>
    </group>
  );
}
