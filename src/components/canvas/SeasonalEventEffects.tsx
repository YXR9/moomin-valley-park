'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { getStorybookToonGradient } from '@/lib/storybookTextures';
import { getBrowserParkEvent, type ParkEventId } from '@/lib/events';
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

/** Entrance forest promenade curve from Welcome Cove west into Moominvalley Area */
function createPromenadeCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(-11.5, 0, 34.8),
    new THREE.Vector3(-21.2, 0, 33.6),
    new THREE.Vector3(-36.0, 0, 33.2),
    new THREE.Vector3(-50.7, 0, 32.8),
    new THREE.Vector3(-66.0, 0, 30.2),
  ]);
}

interface HangingItem {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotY: number;
  phase: number;
  color: string;
}

interface SidePropItem {
  x: number;
  z: number;
  scale: number;
  rotY: number;
  color: string;
}

/**
 * 1. Umbrella Sky (雨傘天空 — Apr 15 to Sep 10)
 *    - 96 pastel translucent umbrellas suspended above the entrance forest promenade
 *    - Colorful sun-dappled light pools on the walkway
 *    - Hydrangea flower beds lining both sides of the path
 */
function UmbrellaSkyInstallation() {
  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const shaftRef = useRef<THREE.InstancedMesh>(null);
  const handleRef = useRef<THREE.InstancedMesh>(null);
  const shadowRef = useRef<THREE.InstancedMesh>(null);
  const hydraRef = useRef<THREE.InstancedMesh>(null);
  const canopyMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const { umbrellas, hydrangeas } = useMemo(() => {
    const curve = createPromenadeCurve();
    const rand = mulberry32(20260415);
    const palette = [
      '#c8b5e8', // pastel lavender
      '#f3b8d0', // sakura pink
      '#cceee3', // mint ice
      '#f9fbfc', // crisp translucent white
      '#f6d67a', // buttercup yellow
      '#f2b279', // warm apricot
    ];

    const list: HangingItem[] = [];
    const rows = 24;
    const cols = 4;
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.35) / rows;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      for (let c = 0; c < cols; c++) {
        const lateral = ((c - 1.5) / 1.5) * 2.85 + (rand() - 0.5) * 0.55;
        const jitterAlong = (rand() - 0.5) * 0.7;
        // Gentle color wave progression along the promenade (like reference photo!)
        const colorIdx = Math.floor((t * 4.5 + c * 0.7 + rand() * 0.9)) % palette.length;
        list.push({
          x: pt.x + perp.x * lateral + tan.x * jitterAlong,
          y: 4.95 + (rand() - 0.5) * 0.72 + (c === 1 || c === 2 ? 0.25 : 0),
          z: pt.z + perp.z * lateral + tan.z * jitterAlong,
          scale: 0.88 + rand() * 0.24,
          rotY: rand() * Math.PI * 2,
          phase: rand() * Math.PI * 2,
          color: palette[colorIdx],
        });
      }
    }

    const hydraPalette = ['#8ab4e8', '#a59de0', '#e8a8c4', '#79a8de', '#c5b4eb'];
    const hList: SidePropItem[] = [];
    for (let i = 0; i < 64; i++) {
      const t = (i + rand() * 0.8) / 64;
      const pt = curve.getPoint(Math.min(0.99, t));
      const tan = curve.getTangent(Math.min(0.99, t)).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      const side = i % 2 === 0 ? 1 : -1;
      const dist = 3.75 + rand() * 1.35;
      hList.push({
        x: pt.x + perp.x * side * dist,
        z: pt.z + perp.z * side * dist,
        scale: 0.52 + rand() * 0.36,
        rotY: rand() * Math.PI * 2,
        color: hydraPalette[Math.floor(rand() * hydraPalette.length)],
      });
    }

    return { umbrellas: list, hydrangeas: hList };
  }, []);

  useEffect(() => {
    if (canopyRef.current && shaftRef.current && handleRef.current && shadowRef.current) {
      umbrellas.forEach((u, i) => {
        tmpColor.set(u.color);
        canopyRef.current!.setColorAt(i, tmpColor);
        shadowRef.current!.setColorAt(i, tmpColor);

        dummy.position.set(u.x, 0.045, u.z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.setScalar(u.scale * 0.85);
        dummy.updateMatrix();
        shadowRef.current!.setMatrixAt(i, dummy.matrix);
      });
      if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
      if (shadowRef.current.instanceColor) shadowRef.current.instanceColor.needsUpdate = true;
      shadowRef.current.instanceMatrix.needsUpdate = true;
    }

    if (hydraRef.current) {
      hydrangeas.forEach((h, i) => {
        dummy.position.set(h.x, h.scale * 0.42, h.z);
        dummy.rotation.set(0, h.rotY, 0);
        dummy.scale.set(h.scale * 1.15, h.scale * 0.85, h.scale * 1.15);
        dummy.updateMatrix();
        hydraRef.current!.setMatrixAt(i, dummy.matrix);
        tmpColor.set(h.color);
        hydraRef.current!.setColorAt(i, tmpColor);
      });
      hydraRef.current.instanceMatrix.needsUpdate = true;
      if (hydraRef.current.instanceColor) hydraRef.current.instanceColor.needsUpdate = true;
    }
  }, [umbrellas, hydrangeas, dummy, tmpColor]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);

    if (canopyMatRef.current) {
      canopyMatRef.current.emissiveIntensity = 0.08 + tod.nightFactor * 0.55;
    }

    if (canopyRef.current && shaftRef.current && handleRef.current) {
      for (let i = 0; i < umbrellas.length; i++) {
        const u = umbrellas[i];
        const bob = Math.sin(t * 1.3 + u.phase) * 0.08;
        const swayX = Math.sin(t * 0.9 + u.phase) * 0.06;
        const swayZ = Math.cos(t * 0.8 + u.phase) * 0.06;

        // Dome canopy
        dummy.position.set(u.x, u.y + bob, u.z);
        dummy.rotation.set(swayX, u.rotY, swayZ);
        dummy.scale.set(u.scale * 0.82, u.scale * 0.46, u.scale * 0.82);
        dummy.updateMatrix();
        canopyRef.current.setMatrixAt(i, dummy.matrix);

        // Center shaft
        dummy.position.set(u.x, u.y + bob - 0.32 * u.scale, u.z);
        dummy.rotation.set(swayX, u.rotY, swayZ);
        dummy.scale.set(u.scale, u.scale, u.scale);
        dummy.updateMatrix();
        shaftRef.current.setMatrixAt(i, dummy.matrix);

        // Curved J-handle at bottom of shaft
        dummy.position.set(u.x, u.y + bob - 0.68 * u.scale, u.z);
        dummy.rotation.set(swayX, u.rotY, Math.PI + swayZ);
        dummy.scale.set(u.scale, u.scale, u.scale);
        dummy.updateMatrix();
        handleRef.current.setMatrixAt(i, dummy.matrix);
      }
      canopyRef.current.instanceMatrix.needsUpdate = true;
      shaftRef.current.instanceMatrix.needsUpdate = true;
      handleRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Translucent Pastel Umbrella Canopies */}
      <instancedMesh ref={canopyRef} args={[undefined, undefined, umbrellas.length]}>
        <sphereGeometry args={[1, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial
          ref={canopyMatRef}
          color="#ffffff"
          emissive="#f6d8f0"
          emissiveIntensity={0.1}
          transparent
          opacity={0.82}
          roughness={0.32}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
      {/* Umbrella Shafts */}
      <instancedMesh ref={shaftRef} args={[undefined, undefined, umbrellas.length]}>
        <cylinderGeometry args={[0.018, 0.018, 0.72, 5]} />
        <meshStandardMaterial color="#e6e6e6" roughness={0.4} />
      </instancedMesh>
      {/* Umbrella J-Handles */}
      <instancedMesh ref={handleRef} args={[undefined, undefined, umbrellas.length]}>
        <torusGeometry args={[0.075, 0.018, 5, 8, Math.PI]} />
        <meshStandardMaterial color="#f5f1e8" roughness={0.5} />
      </instancedMesh>
      {/* Soft Pastel Dappled Ground Light Pools */}
      <instancedMesh ref={shadowRef} args={[undefined, undefined, umbrellas.length]}>
        <circleGeometry args={[0.72, 12]} />
        <meshBasicMaterial transparent opacity={0.14} depthWrite={false} />
      </instancedMesh>
      {/* Hydrangea Clusters Lining the Promenade */}
      <instancedMesh ref={hydraRef} args={[undefined, undefined, hydrangeas.length]} castShadow>
        <dodecahedronGeometry args={[0.78, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} />
      </instancedMesh>
    </group>
  );
}

/**
 * 2. Harvest Festival (嚕嚕米谷豐收祭 — Sep 15 to Oct 31)
 *    - 90 glossy red/green/gold apple balloons overhead
 *    - 76 fluffy rounded autumn Kochia (波波草) bushes lining both sides
 *    - Scattered pumpkins & giant harvest display apples
 */
function HarvestFestivalInstallation() {
  const appleBodyRef = useRef<THREE.InstancedMesh>(null);
  const appleStemRef = useRef<THREE.InstancedMesh>(null);
  const appleLeafRef = useRef<THREE.InstancedMesh>(null);
  const kochiaRef = useRef<THREE.InstancedMesh>(null);
  const pumpkinRef = useRef<THREE.InstancedMesh>(null);
  const appleMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const { apples, kochias, pumpkins } = useMemo(() => {
    const curve = createPromenadeCurve();
    const rand = mulberry32(20260920);
    const applePalette = ['#d63b2f', '#e05344', '#7ab849', '#eab73e', '#c93028'];

    const aList: HangingItem[] = [];
    const rows = 22;
    const cols = 4;
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.35) / rows;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      for (let c = 0; c < cols; c++) {
        const lateral = ((c - 1.5) / 1.5) * 2.75 + (rand() - 0.5) * 0.65;
        const jitterAlong = (rand() - 0.5) * 0.8;
        aList.push({
          x: pt.x + perp.x * lateral + tan.x * jitterAlong,
          y: 4.8 + (rand() - 0.5) * 0.95,
          z: pt.z + perp.z * lateral + tan.z * jitterAlong,
          scale: 0.42 + rand() * 0.2,
          rotY: rand() * Math.PI * 2,
          phase: rand() * Math.PI * 2,
          color: applePalette[Math.floor(rand() * applePalette.length)],
        });
      }
    }

    // Fluffy rounded Kochia (波波草) sea in autumn crimson/coral/gold/lime gradient
    const kochiaPalette = ['#c93e4e', '#d64b52', '#df6a47', '#e39a42', '#8cb352'];
    const kList: SidePropItem[] = [];
    for (let i = 0; i < 76; i++) {
      const t = (i + rand() * 0.7) / 76;
      const pt = curve.getPoint(Math.min(0.99, t));
      const tan = curve.getTangent(Math.min(0.99, t)).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      const side = i % 2 === 0 ? 1 : -1;
      const dist = 3.55 + rand() * 2.0;
      kList.push({
        x: pt.x + perp.x * side * dist,
        z: pt.z + perp.z * side * dist,
        scale: 0.58 + rand() * 0.38,
        rotY: rand() * Math.PI * 2,
        color: kochiaPalette[Math.floor(rand() * kochiaPalette.length)],
      });
    }

    // Pumpkins & giant harvest fruits tucked beside the kochia
    const pumpkinPalette = ['#e67e22', '#f2a63a', '#d95c2b', '#f4e7cb'];
    const pList: SidePropItem[] = [];
    for (let i = 0; i < 28; i++) {
      const t = (i + 0.4) / 28;
      const pt = curve.getPoint(Math.min(0.98, t));
      const tan = curve.getTangent(Math.min(0.98, t)).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      const side = i % 2 === 0 ? 1 : -1;
      const dist = 3.1 + rand() * 0.85;
      pList.push({
        x: pt.x + perp.x * side * dist,
        z: pt.z + perp.z * side * dist,
        scale: 0.32 + rand() * 0.24,
        rotY: rand() * Math.PI * 2,
        color: pumpkinPalette[Math.floor(rand() * pumpkinPalette.length)],
      });
    }

    return { apples: aList, kochias: kList, pumpkins: pList };
  }, []);

  useEffect(() => {
    if (appleBodyRef.current) {
      apples.forEach((a, i) => {
        tmpColor.set(a.color);
        appleBodyRef.current!.setColorAt(i, tmpColor);
      });
      if (appleBodyRef.current.instanceColor) appleBodyRef.current.instanceColor.needsUpdate = true;
    }

    if (kochiaRef.current) {
      kochias.forEach((k, i) => {
        dummy.position.set(k.x, k.scale * 0.56, k.z);
        dummy.rotation.set(0, k.rotY, 0);
        dummy.scale.set(k.scale * 1.05, k.scale * 1.18, k.scale * 1.05);
        dummy.updateMatrix();
        kochiaRef.current!.setMatrixAt(i, dummy.matrix);
        tmpColor.set(k.color);
        kochiaRef.current!.setColorAt(i, tmpColor);
      });
      kochiaRef.current.instanceMatrix.needsUpdate = true;
      if (kochiaRef.current.instanceColor) kochiaRef.current.instanceColor.needsUpdate = true;
    }

    if (pumpkinRef.current) {
      pumpkins.forEach((p, i) => {
        dummy.position.set(p.x, p.scale * 0.68, p.z);
        dummy.rotation.set(0, p.rotY, 0);
        dummy.scale.set(p.scale * 1.2, p.scale * 0.85, p.scale * 1.2);
        dummy.updateMatrix();
        pumpkinRef.current!.setMatrixAt(i, dummy.matrix);
        tmpColor.set(p.color);
        pumpkinRef.current!.setColorAt(i, tmpColor);
      });
      pumpkinRef.current.instanceMatrix.needsUpdate = true;
      if (pumpkinRef.current.instanceColor) pumpkinRef.current.instanceColor.needsUpdate = true;
    }
  }, [apples, kochias, pumpkins, dummy, tmpColor]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);

    if (appleMatRef.current) {
      appleMatRef.current.emissiveIntensity = 0.06 + tod.nightFactor * 0.52;
    }

    if (appleBodyRef.current && appleStemRef.current && appleLeafRef.current) {
      for (let i = 0; i < apples.length; i++) {
        const a = apples[i];
        const bob = Math.sin(t * 1.45 + a.phase) * 0.1;

        dummy.position.set(a.x, a.y + bob, a.z);
        dummy.rotation.set(0, a.rotY + t * 0.25, 0);
        dummy.scale.set(a.scale, a.scale * 0.92, a.scale);
        dummy.updateMatrix();
        appleBodyRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(a.x, a.y + bob + a.scale * 0.96, a.z);
        dummy.rotation.set(0.15, a.rotY, 0.15);
        dummy.scale.set(a.scale, a.scale, a.scale);
        dummy.updateMatrix();
        appleStemRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(a.x + a.scale * 0.22, a.y + bob + a.scale * 1.02, a.z);
        dummy.rotation.set(0.2, a.rotY, -0.55);
        dummy.scale.set(a.scale * 0.42, a.scale * 0.14, a.scale * 0.24);
        dummy.updateMatrix();
        appleLeafRef.current.setMatrixAt(i, dummy.matrix);
      }
      appleBodyRef.current.instanceMatrix.needsUpdate = true;
      appleStemRef.current.instanceMatrix.needsUpdate = true;
      appleLeafRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Glossy Overhead Apple Balloons */}
      <instancedMesh ref={appleBodyRef} args={[undefined, undefined, apples.length]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial
          ref={appleMatRef}
          color="#ffffff"
          emissive="#ffae5c"
          emissiveIntensity={0.08}
          roughness={0.22}
          metalness={0.12}
        />
      </instancedMesh>
      <instancedMesh ref={appleStemRef} args={[undefined, undefined, apples.length]}>
        <cylinderGeometry args={[0.04, 0.06, 0.36, 5]} />
        <meshStandardMaterial color="#593a22" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={appleLeafRef} args={[undefined, undefined, apples.length]}>
        <sphereGeometry args={[1, 6, 5]} />
        <meshStandardMaterial color="#68a846" roughness={0.6} />
      </instancedMesh>
      {/* Fluffy Rounded Kochia Bushes (波波草花海) */}
      <instancedMesh ref={kochiaRef} args={[undefined, undefined, kochias.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.92} />
      </instancedMesh>
      {/* Autumn Pumpkins */}
      <instancedMesh ref={pumpkinRef} args={[undefined, undefined, pumpkins.length]} castShadow receiveShadow>
        <sphereGeometry args={[0.85, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} />
      </instancedMesh>
    </group>
  );
}

/**
 * 3. WINTER WONDERLAND (Dec 26 – End of Feb)
 *    - Overhead icy crystal orbs & shimmering icicle light canopy
 *    - 4-meter Snow Horse (雪馬) sculpture near Welcome Cove
 *    - Rippling Aurora Borealis (極光) in the twilight & night sky
 */
function WinterWonderlandInstallation() {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const orbRef = useRef<THREE.InstancedMesh>(null);
  const icicleRef = useRef<THREE.InstancedMesh>(null);
  const orbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const auroraGroupRef = useRef<THREE.Group>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const orbs = useMemo(() => {
    const curve = createPromenadeCurve();
    const rand = mulberry32(20261226);
    const palette = ['#e8f7ff', '#9fd8ff', '#c9d6ff', '#ffffff', '#8ee6e2'];
    const list: HangingItem[] = [];
    for (let r = 0; r < 22; r++) {
      const t = (r + 0.3) / 22;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      for (let c = 0; c < 4; c++) {
        const lateral = ((c - 1.5) / 1.5) * 2.8 + (rand() - 0.5) * 0.5;
        list.push({
          x: pt.x + perp.x * lateral,
          y: 4.85 + (rand() - 0.5) * 0.9,
          z: pt.z + perp.z * lateral,
          scale: 0.16 + rand() * 0.12,
          rotY: rand() * Math.PI * 2,
          phase: rand() * Math.PI * 2,
          color: palette[Math.floor(rand() * palette.length)],
        });
      }
    }
    return list;
  }, []);

  useEffect(() => {
    if (orbRef.current && icicleRef.current) {
      orbs.forEach((o, i) => {
        tmpColor.set(o.color);
        orbRef.current!.setColorAt(i, tmpColor);
        icicleRef.current!.setColorAt(i, tmpColor);
      });
      if (orbRef.current.instanceColor) orbRef.current.instanceColor.needsUpdate = true;
      if (icicleRef.current.instanceColor) icicleRef.current.instanceColor.needsUpdate = true;
    }
  }, [orbs, tmpColor]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);

    if (orbMatRef.current) {
      orbMatRef.current.emissiveIntensity = 0.55 + tod.nightFactor * 1.45;
    }

    if (orbRef.current && icicleRef.current) {
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const bob = Math.sin(t * 1.6 + o.phase) * 0.08;
        dummy.position.set(o.x, o.y + bob, o.z);
        dummy.rotation.set(0, o.rotY, 0);
        dummy.scale.setScalar(o.scale);
        dummy.updateMatrix();
        orbRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(o.x, o.y + bob - 0.36, o.z);
        dummy.rotation.set(Math.PI, o.rotY, 0);
        dummy.scale.set(o.scale * 0.55, o.scale * 2.2, o.scale * 0.55);
        dummy.updateMatrix();
        icicleRef.current.setMatrixAt(i, dummy.matrix);
      }
      orbRef.current.instanceMatrix.needsUpdate = true;
      icicleRef.current.instanceMatrix.needsUpdate = true;
    }

    // Aurora Borealis dances across the twilight & night sky
    if (auroraGroupRef.current) {
      auroraGroupRef.current.visible = tod.nightFactor > 0.18;
      auroraGroupRef.current.children.forEach((child, idx) => {
        child.position.y = 42 + idx * 4 + Math.sin(t * 0.5 + idx * 1.4) * 2.2;
        child.rotation.z = Math.sin(t * 0.32 + idx) * 0.07;
      });
    }
  });

  return (
    <group>
      {/* Overhead Shimmering Ice-Crystal Orbs & Icicles */}
      <instancedMesh ref={orbRef} args={[undefined, undefined, orbs.length]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial
          ref={orbMatRef}
          color="#ffffff"
          emissive="#a8e0ff"
          emissiveIntensity={0.8}
          roughness={0.2}
        />
      </instancedMesh>
      <instancedMesh ref={icicleRef} args={[undefined, undefined, orbs.length]}>
        <coneGeometry args={[0.4, 1, 6]} />
        <meshStandardMaterial
          color="#e8f8ff"
          emissive="#98d8ff"
          emissiveIntensity={0.5}
          transparent
          opacity={0.78}
          roughness={0.15}
        />
      </instancedMesh>

      {/* Iconic 4-Meter "Snow Horse" Sculpture near Welcome Cove (Tooticky's Snow Horse) */}
      <group position={[-10.2, 0, 39.5]} rotation={[0, 0.45, 0]}>
        {/* Snow mound pedestal */}
        <mesh position={[0, 0.28, 0]} receiveShadow>
          <cylinderGeometry args={[2.2, 2.7, 0.56, 18]} />
          <meshToonMaterial color="#edf6fc" gradientMap={toonGrad} />
        </mesh>
        {/* Sculpted Snow Horse Body */}
        <mesh position={[0, 1.85, 0]} scale={[1.0, 0.88, 1.65]} castShadow receiveShadow>
          <sphereGeometry args={[0.92, 16, 12]} />
          <meshToonMaterial color="#f5fbff" gradientMap={toonGrad} />
        </mesh>
        {/* Four Snowy Legs */}
        {[
          [-0.45, 0.95, 0.82],
          [0.45, 0.95, 0.82],
          [-0.45, 0.95, -0.82],
          [0.45, 0.95, -0.82],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.2, 0.26, 1.4, 10]} />
            <meshToonMaterial color="#eef7fd" gradientMap={toonGrad} />
          </mesh>
        ))}
        {/* Arched Neck & Head */}
        <mesh position={[0, 2.78, 1.1]} rotation={[0.35, 0, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.52, 1.45, 12]} />
          <meshToonMaterial color="#f5fbff" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 3.45, 1.55]} rotation={[0.55, 0, 0]} castShadow>
          <capsuleGeometry args={[0.32, 0.62, 8, 12]} />
          <meshToonMaterial color="#f8fdff" gradientMap={toonGrad} />
        </mesh>
        {/* Two Snow Ears */}
        {[-0.2, 0.2].map((ex, i) => (
          <mesh key={i} position={[ex, 3.88, 1.32]} rotation={[-0.1, 0, ex > 0 ? -0.2 : 0.2]}>
            <coneGeometry args={[0.11, 0.34, 7]} />
            <meshToonMaterial color="#f5fbff" gradientMap={toonGrad} />
          </mesh>
        ))}
        {/* Tiny Sparkling Mirror Eyes (from "Moominland Midwinter") */}
        {[-0.24, 0.24].map((ex, i) => (
          <mesh key={i} position={[ex, 3.55, 1.65]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color="#cfefff" emissive="#8ee2ff" emissiveIntensity={1.2} metalness={0.9} roughness={0.1} />
          </mesh>
        ))}
        {/* Broom-Twig Tail */}
        <mesh position={[0, 1.75, -1.65]} rotation={[-0.75, 0, 0]} castShadow>
          <coneGeometry args={[0.26, 1.15, 7]} />
          <meshToonMaterial color="#8c6745" gradientMap={toonGrad} />
        </mesh>
        <pointLight position={[0, 3.2, 2.2]} color="#bce8ff" intensity={2.4} distance={10} />
      </group>

      {/* Rippling Aurora Borealis Curtains in the Night Sky */}
      <group ref={auroraGroupRef} position={[-25, 0, -45]} visible={false}>
        {[
          { x: -16, z: 0, w: 68, h: 16, col: '#45f5c6', rotY: 0.14 },
          { x: 18, z: -10, w: 62, h: 14, col: '#69d2ff', rotY: -0.18 },
          { x: 2, z: 8, w: 54, h: 12, col: '#9580ff', rotY: 0.06 },
        ].map((band, idx) => (
          <mesh key={idx} position={[band.x, 42 + idx * 4, band.z]} rotation={[0, band.rotY, 0]}>
            <planeGeometry args={[band.w, band.h, 1, 1]} />
            <meshBasicMaterial
              color={band.col}
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * 4. Moominvalley Christmas (Nov 1 – Dec 25)
 *    - Warm golden fairy-light orbs & crimson/gold Christmas baubles overhead
 *    - Mini snow-dusted Christmas trees with golden star toppers along the promenade
 */
function ChristmasInstallation() {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const ornamentRef = useRef<THREE.InstancedMesh>(null);
  const ornamentMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const { ornaments, miniTrees } = useMemo(() => {
    const curve = createPromenadeCurve();
    const rand = mulberry32(20261201);
    const palette = ['#d63a35', '#f2c85b', '#fff5d6', '#3d8258', '#e8685a'];
    const oList: HangingItem[] = [];
    for (let r = 0; r < 20; r++) {
      const t = (r + 0.35) / 20;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      for (let c = 0; c < 4; c++) {
        const lateral = ((c - 1.5) / 1.5) * 2.75 + (rand() - 0.5) * 0.5;
        oList.push({
          x: pt.x + perp.x * lateral,
          y: 4.85 + (rand() - 0.5) * 0.85,
          z: pt.z + perp.z * lateral,
          scale: 0.2 + rand() * 0.14,
          rotY: rand() * Math.PI * 2,
          phase: rand() * Math.PI * 2,
          color: palette[Math.floor(rand() * palette.length)],
        });
      }
    }

    const trees: SidePropItem[] = [];
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      const side = i % 2 === 0 ? 1 : -1;
      trees.push({
        x: pt.x + perp.x * side * 3.8,
        z: pt.z + perp.z * side * 3.8,
        scale: 0.85 + rand() * 0.35,
        rotY: rand() * Math.PI * 2,
        color: '#2e5e46',
      });
    }
    return { ornaments: oList, miniTrees: trees };
  }, []);

  useEffect(() => {
    if (ornamentRef.current) {
      ornaments.forEach((o, i) => {
        tmpColor.set(o.color);
        ornamentRef.current!.setColorAt(i, tmpColor);
      });
      if (ornamentRef.current.instanceColor) ornamentRef.current.instanceColor.needsUpdate = true;
    }
  }, [ornaments, tmpColor]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);

    if (ornamentMatRef.current) {
      ornamentMatRef.current.emissiveIntensity = 0.28 + tod.nightFactor * 1.15;
    }

    if (ornamentRef.current) {
      for (let i = 0; i < ornaments.length; i++) {
        const o = ornaments[i];
        const bob = Math.sin(t * 1.4 + o.phase) * 0.08;
        dummy.position.set(o.x, o.y + bob, o.z);
        dummy.rotation.set(0, o.rotY, 0);
        dummy.scale.setScalar(o.scale);
        dummy.updateMatrix();
        ornamentRef.current.setMatrixAt(i, dummy.matrix);
      }
      ornamentRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <instancedMesh ref={ornamentRef} args={[undefined, undefined, ornaments.length]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial
          ref={ornamentMatRef}
          color="#ffffff"
          emissive="#ffd278"
          emissiveIntensity={0.4}
          roughness={0.25}
          metalness={0.35}
        />
      </instancedMesh>

      {miniTrees.map((tr, i) => (
        <group key={i} position={[tr.x, 0, tr.z]} scale={tr.scale}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 0.7, 7]} />
            <meshToonMaterial color="#6e4b32" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 1.15, 0]} castShadow>
            <coneGeometry args={[0.85, 1.3, 8]} />
            <meshToonMaterial color="#2f6148" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 1.85, 0]} castShadow>
            <coneGeometry args={[0.62, 1.05, 8]} />
            <meshToonMaterial color="#376e53" gradientMap={toonGrad} />
          </mesh>
          {/* Glowing Golden Star Topper */}
          <mesh position={[0, 2.48, 0]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#ffe278" emissive="#ffc947" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function SeasonalEventEffects() {
  const eventMode = usePlayerStore((s) => s.eventMode);
  const manualEvent = usePlayerStore((s) => s.manualEvent);
  const activeEvent: ParkEventId =
    eventMode === 'manual' ? manualEvent : getBrowserParkEvent();

  if (activeEvent === 'none') return null;

  return (
    <group name="seasonal-event-installations">
      {activeEvent === 'umbrella-sky' && <UmbrellaSkyInstallation />}
      {activeEvent === 'harvest-festival' && <HarvestFestivalInstallation />}
      {activeEvent === 'winter-wonderland' && <WinterWonderlandInstallation />}
      {activeEvent === 'christmas' && <ChristmasInstallation />}
    </group>
  );
}
