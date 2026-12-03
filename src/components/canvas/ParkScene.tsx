'use client';

import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { FirstPersonController } from './FirstPersonController';
import { ParkTerrainAndForest } from './ParkTerrainAndForest';
import { ParkLandmarks } from './ParkLandmarks';
import { NightConstellations } from './NightConstellations';
import { MoominhouseGreet } from './MoominhouseGreet';
import { getStorybookToonGradient } from '@/lib/storybookTextures';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { usePlayerStore } from '@/store/usePlayerStore';

function DynamicAtmosphereAndCelestials() {
  const { scene } = useThree();
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const sunGroupRef = useRef<THREE.Group>(null);
  const sunRaysRef = useRef<THREE.Group>(null);
  const moonGroupRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Group>(null);

  const rayAngles = useMemo(
    () => Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2),
    []
  );

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const state = usePlayerStore.getState();

    // Advance timelapse if user enabled 24h preview playback
    let currentHour =
      state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    if (state.timeMode === 'manual' && state.isTimelapsePlaying) {
      currentHour = (currentHour + delta * 1.15) % 24;
      state.setManualHour(currentHour);
    }

    const tod = evaluateTimeOfDay(currentHour);

    // 1. Update Sky Background & Fog
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(tod.skyColor);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(tod.fogColor);
    }

    // 2. Update Hemisphere & Directional Lights
    if (hemiRef.current) {
      hemiRef.current.color.copy(tod.hemiSkyColor);
      hemiRef.current.groundColor.copy(tod.hemiGroundColor);
      hemiRef.current.intensity = tod.hemiIntensity;
    }
    if (dirRef.current) {
      dirRef.current.color.copy(tod.dirLightColor);
      dirRef.current.intensity = tod.dirLightIntensity;
      // Keep directional shadow caster elevated even at low sun angles
      dirRef.current.position.set(
        tod.sunPosition[0] * 0.6,
        Math.max(35, tod.sunPosition[1]),
        -55
      );
    }

    // 3. Update Sun position & visibility
    if (sunGroupRef.current) {
      sunGroupRef.current.position.set(
        tod.sunPosition[0],
        tod.sunPosition[1],
        tod.sunPosition[2]
      );
      sunGroupRef.current.visible = tod.sunOpacity > 0.02;
      const s = 0.75 + tod.sunOpacity * 0.25;
      sunGroupRef.current.scale.setScalar(s);
    }
    if (sunRaysRef.current) {
      sunRaysRef.current.rotation.z += delta * 0.04;
    }

    // 4. Update Large Storybook Full Moon (Ref 5)
    if (moonGroupRef.current) {
      moonGroupRef.current.position.set(
        tod.moonPosition[0],
        tod.moonPosition[1],
        tod.moonPosition[2]
      );
      moonGroupRef.current.visible = tod.moonOpacity > 0.02;
      const ms = 0.65 + tod.moonOpacity * 0.35;
      moonGroupRef.current.scale.setScalar(ms);
    }

    // 5. Show starry sky & fireflies at twilight/night
    if (starsRef.current) {
      starsRef.current.visible = tod.nightFactor > 0.22;
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} args={['#fff9e8', '#b5c99a', 1.12]} />
      <directionalLight
        ref={dirRef}
        position={[-55, 88, -65]}
        intensity={1.35}
        color="#fff4d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-125}
        shadow-camera-right={125}
        shadow-camera-top={105}
        shadow-camera-bottom={-105}
        shadow-camera-near={10}
        shadow-camera-far={270}
        shadow-bias={-0.0005}
      />

      {/* Radiating Storybook Sun (Refs 1, 2, 4) */}
      <group ref={sunGroupRef} position={[-68, 72, -140]}>
        <group ref={sunRaysRef}>
          {rayAngles.map((a, idx) => (
            <mesh
              key={idx}
              position={[Math.cos(a) * 18, Math.sin(a) * 18, -0.2]}
              rotation={[0, 0, a - Math.PI / 2]}
            >
              <coneGeometry args={[1.4, idx % 2 === 0 ? 11 : 7.5, 4]} />
              <meshBasicMaterial color="#fffbf0" />
            </mesh>
          ))}
        </group>
        <mesh position={[0, 0, -0.1]}>
          <circleGeometry args={[17.5, 36]} />
          <meshBasicMaterial color="#fffbf0" />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <ringGeometry args={[8.5, 12.2, 36]} />
          <meshBasicMaterial color="#fae062" />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <circleGeometry args={[8.5, 36]} />
          <meshBasicMaterial color="#fff9e3" />
        </mesh>
      </group>

      {/* Large Butter-Yellow Storybook Full Moon (Ref 5) */}
      <group ref={moonGroupRef} position={[0, 62, -142]} visible={false}>
        {/* Soft moon glow halo */}
        <mesh position={[0, 0, -0.2]}>
          <circleGeometry args={[28, 40]} />
          <meshBasicMaterial color="#f7eb79" transparent opacity={0.18} />
        </mesh>
        {/* Main luminous butter-yellow moon disk */}
        <mesh position={[0, 0, 0]}>
          <circleGeometry args={[21, 40]} />
          <meshBasicMaterial color="#f7eb79" />
        </mesh>
      </group>

      {/* Nighttime Starry Sky & Forest Fireflies */}
      <group ref={starsRef} visible={false}>
        <Sparkles
          count={260}
          scale={[260, 70, 220]}
          position={[0, 48, -30]}
          size={3.6}
          speed={0.15}
          opacity={0.88}
          color="#fff7ba"
        />
      </group>
    </>
  );
}

function StorybookClouds() {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.007;
    }
  });

  const clouds = [
    { pos: [-55, 38, -45] as [number, number, number], s: 1.4 },
    { pos: [28, 44, -65] as [number, number, number], s: 1.8 },
    { pos: [74, 36, 15] as [number, number, number], s: 1.35 },
    { pos: [-78, 41, 30] as [number, number, number], s: 1.5 },
    { pos: [12, 42, 68] as [number, number, number], s: 1.25 },
  ];

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.s}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[4.2, 10, 8]} />
            <meshToonMaterial color="#fffdf7" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[3.6, -0.6, 0.5]}>
            <sphereGeometry args={[3.1, 10, 8]} />
            <meshToonMaterial color="#fffdf7" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-3.4, -0.5, -0.4]}>
            <sphereGeometry args={[3.3, 10, 8]} />
            <meshToonMaterial color="#fffdf7" gradientMap={toonGrad} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function ParkScene() {
  return (
    <div className="scene-wrapper">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 62, near: 0.2, far: 380 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
        }}
      >
        <color attach="background" args={['#b8def5']} />
        <fog attach="fog" args={['#f3ebd8', 68, 225]} />

        <DynamicAtmosphereAndCelestials />
        <NightConstellations />

        <Suspense fallback={null}>
          <StorybookClouds />
          <Sparkles
            count={110}
            scale={[180, 14, 140]}
            position={[0, 4, 0]}
            size={2.6}
            speed={0.22}
            opacity={0.45}
            color="#fff6cc"
          />
          <ParkTerrainAndForest />
          <ParkLandmarks />
          <MoominhouseGreet />
          <FirstPersonController />
        </Suspense>
      </Canvas>
    </div>
  );
}
