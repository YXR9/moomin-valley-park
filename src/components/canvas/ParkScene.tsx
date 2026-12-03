'use client';

import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { FirstPersonController } from './FirstPersonController';
import { ParkTerrainAndForest } from './ParkTerrainAndForest';
import { ParkLandmarks } from './ParkLandmarks';
import { getStorybookToonGradient } from '@/lib/storybookTextures';

/** Iconic Tove Jansson Radiating Storybook Sun (inspired by Reference Image 5) */
function StorybookSun() {
  const raysRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (raysRef.current) {
      raysRef.current.rotation.z += delta * 0.04;
    }
  });

  const rayAngles = useMemo(
    () => Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2),
    []
  );

  return (
    <group position={[-68, 72, -140]} rotation={[0, 0.35, 0]}>
      {/* Warm cream outer sunburst rays */}
      <group ref={raysRef}>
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
      {/* Cream halo disk */}
      <mesh position={[0, 0, -0.1]}>
        <circleGeometry args={[17.5, 36]} />
        <meshBasicMaterial color="#fffbf0" />
      </mesh>
      {/* Bright butter-yellow storybook sun ring (Ref 5) */}
      <mesh position={[0, 0, 0.05]}>
        <ringGeometry args={[8.5, 12.2, 36]} />
        <meshBasicMaterial color="#fae062" />
      </mesh>
      {/* Soft cream inner sun center */}
      <mesh position={[0, 0, 0.02]}>
        <circleGeometry args={[8.5, 36]} />
        <meshBasicMaterial color="#fff9e3" />
      </mesh>
    </group>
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
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        {/* Soft Tove Jansson powder-blue pastel sky & warm cream storybook horizon mist */}
        <color attach="background" args={['#b8def5']} />
        <fog attach="fog" args={['#f3ebd8', 68, 225]} />

        {/* Warm pastel storybook lighting */}
        <hemisphereLight args={['#fff9e8', '#b5c99a', 1.12]} />
        <directionalLight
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

        <Suspense fallback={null}>
          <StorybookSun />
          <StorybookClouds />
          <Sparkles
            count={130}
            scale={[180, 14, 140]}
            position={[0, 4, 0]}
            size={2.8}
            speed={0.22}
            opacity={0.5}
            color="#fff6cc"
          />
          <ParkTerrainAndForest />
          <ParkLandmarks />
          <FirstPersonController />
        </Suspense>
      </Canvas>
    </div>
  );
}
