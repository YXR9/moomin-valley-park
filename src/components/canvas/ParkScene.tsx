'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sky, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { FirstPersonController } from './FirstPersonController';
import { ParkTerrainAndForest } from './ParkTerrainAndForest';
import { ParkLandmarks } from './ParkLandmarks';

function StorybookClouds() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.008;
    }
  });

  const clouds = [
    { pos: [-55, 36, -45] as [number, number, number], s: 1.4 },
    { pos: [25, 42, -60] as [number, number, number], s: 1.7 },
    { pos: [70, 34, 15] as [number, number, number], s: 1.3 },
    { pos: [-75, 39, 30] as [number, number, number], s: 1.5 },
    { pos: [10, 40, 65] as [number, number, number], s: 1.2 },
  ];

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.s}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[4.2, 10, 8]} />
            <meshStandardMaterial color="#fffcf5" roughness={0.95} />
          </mesh>
          <mesh position={[3.6, -0.6, 0.5]}>
            <sphereGeometry args={[3.1, 10, 8]} />
            <meshStandardMaterial color="#fffcf5" roughness={0.95} />
          </mesh>
          <mesh position={[-3.4, -0.5, -0.4]}>
            <sphereGeometry args={[3.3, 10, 8]} />
            <meshStandardMaterial color="#fffcf5" roughness={0.95} />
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
        camera={{ fov: 62, near: 0.2, far: 360 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#cfe6f0']} />
        <fog attach="fog" args={['#dcece8', 55, 195]} />

        {/* Warm Nordic storybook daylight */}
        <hemisphereLight args={['#e8f6ff', '#7da068', 0.95]} />
        <directionalLight
          position={[75, 95, 55]}
          intensity={1.45}
          color="#fff4db"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-120}
          shadow-camera-right={120}
          shadow-camera-top={100}
          shadow-camera-bottom={-100}
          shadow-camera-near={10}
          shadow-camera-far={260}
          shadow-bias={-0.0005}
        />

        <Sky
          distance={450000}
          sunPosition={[80, 42, 45]}
          inclination={0.52}
          azimuth={0.22}
          turbidity={4.5}
          rayleigh={1.1}
        />

        <Suspense fallback={null}>
          <StorybookClouds />
          <Sparkles
            count={120}
            scale={[180, 14, 140]}
            position={[0, 4, 0]}
            size={2.8}
            speed={0.25}
            opacity={0.45}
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
