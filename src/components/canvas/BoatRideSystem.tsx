'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BOAT_ISLAND_DOCK,
  BOAT_MAINLAND_PIER,
  EYE_HEIGHT,
} from '@/lib/coordinates';
import { getStorybookToonGradient } from '@/lib/storybookTextures';
import { evaluateWindGust, getWeatherAtmosphere } from '@/lib/weather';
import { usePlayerStore } from '@/store/usePlayerStore';

const MAINLAND_BOAT_STOP = new THREE.Vector3(BOAT_MAINLAND_PIER.x - 7.5, 0.25, BOAT_MAINLAND_PIER.z);
const ISLAND_BOAT_STOP = new THREE.Vector3(BOAT_ISLAND_DOCK.x + 5.2, 0.25, BOAT_ISLAND_DOCK.z);

function WoodenPier({
  x,
  z,
  length,
  width,
  mooringSide,
  toonGrad,
}: {
  x: number;
  z: number;
  length: number;
  width: number;
  mooringSide: 'west' | 'east';
  toonGrad: THREE.DataTexture;
}) {
  const postOffsets = [-length * 0.42, 0, length * 0.42];
  const mooringX = mooringSide === 'west' ? -length * 0.45 : length * 0.45;

  return (
    <group position={[x, 0, z]}>
      {/* Main weathered timber deck */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[length, 0.24, width]} />
        <meshToonMaterial color="#7d6146" gradientMap={toonGrad} />
      </mesh>
      {/* Timber pilings into the sea */}
      {postOffsets.map((px, i) =>
        [-width * 0.42, width * 0.42].map((pz, j) => (
          <mesh key={`${i}-${j}`} position={[px, 0.2, pz]} castShadow>
            <cylinderGeometry args={[0.16, 0.18, 1.8, 8]} />
            <meshToonMaterial color="#594533" gradientMap={toonGrad} />
          </mesh>
        ))
      )}
      {/* Mooring bollards & warm pier lantern */}
      <mesh position={[mooringX, 1.15, -width * 0.36]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.7, 8]} />
        <meshToonMaterial color="#4f3d2d" gradientMap={toonGrad} />
      </mesh>
      <group position={[mooringX, 1.55, width * 0.38]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.4, 7]} />
          <meshToonMaterial color="#4f3d2d" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <sphereGeometry args={[0.16, 8, 8]} />
          <meshStandardMaterial
            color="#ffe9a3"
            emissive="#ffbd4a"
            emissiveIntensity={0.85}
          />
        </mesh>
        <pointLight position={[0, 0.5, 0]} color="#ffc966" intensity={2.2} distance={8} />
      </group>
    </group>
  );
}

export function BoatRideSystem() {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const boatGroupRef = useRef<THREE.Group>(null);
  const lastDockRef = useRef<'mainland' | 'island' | null>(null);
  const parkedSideRef = useRef<'mainland' | 'island'>('mainland');
  const progressRef = useRef<number>(0);

  const seaRoute = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        MAINLAND_BOAT_STOP.clone(),
        new THREE.Vector3(-118, 0.25, -16),
        new THREE.Vector3(-128, 0.25, -24),
        ISLAND_BOAT_STOP.clone(),
      ]),
    []
  );

  // Listen for boarding command (from B key or HUD prompt click)
  useEffect(() => {
    const onBoardBoat = () => {
      const state = usePlayerStore.getState();
      if (state.boatRide?.active || !state.nearbyBoatDock) return;

      const direction =
        state.nearbyBoatDock === 'mainland' ? 'to-island' : 'to-mainland';
      const startPt =
        direction === 'to-island' ? MAINLAND_BOAT_STOP : ISLAND_BOAT_STOP;
      progressRef.current = 0;
      state.startBoatRide(direction, startPt.x, startPt.z);
    };

    window.addEventListener('moomin:board-boat', onBoardBoat);
    return () => window.removeEventListener('moomin:board-boat', onBoardBoat);
  }, []);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();

    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const weather = getWeatherAtmosphere(activeWeather);
    const gust = evaluateWindGust(t);
    const wavePower = weather.waveStrength * (0.45 + gust * 0.85);

    // 1. Check dock proximity when not riding
    if (!state.boatRide?.active) {
      const distMainland = Math.hypot(
        state.x - (BOAT_MAINLAND_PIER.x - 1.5),
        state.z - BOAT_MAINLAND_PIER.z
      );
      const distIsland = Math.hypot(
        state.x - BOAT_ISLAND_DOCK.x,
        state.z - BOAT_ISLAND_DOCK.z
      );
      const nextDock: 'mainland' | 'island' | null =
        distMainland < 7.5 ? 'mainland' : distIsland < 7.5 ? 'island' : null;

      if (nextDock !== lastDockRef.current) {
        lastDockRef.current = nextDock;
        state.setNearbyBoatDock(nextDock);
      }

      // Gently moor boat at whichever side the player is closer to (or currently parked side)
      if (nextDock) {
        parkedSideRef.current = nextDock;
      } else if (state.x < -126) {
        parkedSideRef.current = 'island';
      } else if (state.x > -115) {
        parkedSideRef.current = 'mainland';
      }

      if (boatGroupRef.current) {
        const anchor =
          parkedSideRef.current === 'island' ? ISLAND_BOAT_STOP : MAINLAND_BOAT_STOP;
        boatGroupRef.current.position.set(
          anchor.x,
          0.22 + Math.sin(t * 1.8) * (0.06 + wavePower * 0.1),
          anchor.z
        );
        const faceYaw = parkedSideRef.current === 'island' ? -0.45 : Math.PI - 0.45;
        boatGroupRef.current.rotation.set(
          Math.cos(t * 1.4) * (0.02 + wavePower * 0.05),
          faceYaw,
          Math.sin(t * 1.6) * (0.03 + wavePower * 0.08)
        );
      }
      return;
    }

    // 2. Active Boat Sailing Animation (5.5s smooth voyage across the Western Sea!)
    progressRef.current = Math.min(1, progressRef.current + delta / 5.5);
    const p = progressRef.current;
    // Ease in-out curve for natural departure & docking
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const u = state.boatRide.direction === 'to-island' ? eased : 1 - eased;

    const pt = seaRoute.getPointAt(u);
    const tan = seaRoute.getTangentAt(u).normalize();
    if (state.boatRide.direction === 'to-mainland') {
      tan.negate();
    }
    const headingYaw = Math.atan2(tan.x, tan.z);

    if (boatGroupRef.current) {
      boatGroupRef.current.position.set(
        pt.x,
        0.26 + Math.sin(t * 2.4) * (0.07 + wavePower * 0.12),
        pt.z
      );
      boatGroupRef.current.rotation.set(
        Math.cos(t * 2.1) * (0.03 + wavePower * 0.06),
        headingYaw,
        Math.sin(t * 2.3) * (0.04 + wavePower * 0.09)
      );
    }

    state.updateBoatRide(p, pt.x, pt.z);

    // Disembark onto the destination pier/island upon arrival
    if (p >= 1) {
      if (state.boatRide.direction === 'to-island') {
        parkedSideRef.current = 'island';
        state.teleportTo(BOAT_ISLAND_DOCK.x - 2.5, EYE_HEIGHT, BOAT_ISLAND_DOCK.z, 1.35);
      } else {
        parkedSideRef.current = 'mainland';
        state.teleportTo(BOAT_MAINLAND_PIER.x + 2.5, EYE_HEIGHT, BOAT_MAINLAND_PIER.z, -1.55);
      }
      state.finishBoatRide();
    }
  });

  return (
    <group>
      {/* Mainland Western Shore Pier */}
      <WoodenPier
        x={BOAT_MAINLAND_PIER.x + 1}
        z={BOAT_MAINLAND_PIER.z}
        length={12}
        width={4.2}
        mooringSide="west"
        toonGrad={toonGrad}
      />

      {/* Hattifatteners' Island East Dock */}
      <WoodenPier
        x={BOAT_ISLAND_DOCK.x}
        z={BOAT_ISLAND_DOCK.z}
        length={9.5}
        width={3.8}
        mooringSide="east"
        toonGrad={toonGrad}
      />

      {/* 3D Storybook Wooden Sailboat */}
      <group ref={boatGroupRef} position={[MAINLAND_BOAT_STOP.x, 0.25, MAINLAND_BOAT_STOP.z]}>
        {/* Curved wooden hull */}
        <mesh position={[0, 0.22, 0]} scale={[1.0, 0.65, 2.2]} castShadow receiveShadow>
          <cylinderGeometry args={[1.15, 0.78, 0.9, 12]} />
          <meshToonMaterial color="#9c663d" gradientMap={toonGrad} />
        </mesh>
        {/* Cream interior deck & wooden bench */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1.55, 0.1, 3.3]} />
          <meshToonMaterial color="#d4b387" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 0.68, -0.5]} castShadow>
          <boxGeometry args={[1.5, 0.12, 0.45]} />
          <meshToonMaterial color="#7d4f2e" gradientMap={toonGrad} />
        </mesh>
        {/* Wooden mast & billowing cream storybook sail */}
        <mesh position={[0, 2.35, 0.3]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 3.8, 8]} />
          <meshToonMaterial color="#6e472b" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0.06, 2.55, 0.35]} rotation={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.08, 2.5, 1.9]} />
          <meshToonMaterial color="#fbf4e2" gradientMap={toonGrad} />
        </mesh>
        {/* Red pennant flag at mast tip */}
        <mesh position={[0, 4.25, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.16, 0.65, 3]} />
          <meshToonMaterial color="#d94e3f" gradientMap={toonGrad} />
        </mesh>
        {/* Warm bow lantern */}
        <mesh position={[0, 0.9, 1.9]}>
          <sphereGeometry args={[0.15, 8, 8]} />
          <meshStandardMaterial
            color="#ffe599"
            emissive="#ffae38"
            emissiveIntensity={0.95}
          />
        </mesh>
      </group>
    </group>
  );
}
