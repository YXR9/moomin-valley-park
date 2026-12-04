'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlayerStore } from '@/store/usePlayerStore';
import { evaluateWindGust, getWeatherAtmosphere } from '@/lib/weather';

const RAIN_COUNT = 1600;
const RIPPLE_COUNT = 42;
const LEAF_COUNT = 96;

/**
 * 3D Storybook Weather Effects:
 * - Rainy: slanted falling rain streaks around the player + expanding concentric puddle/lake ripples
 * - Windy: drifting wind-blown storybook leaves & petals sweeping in rolling gusts
 */
export function WeatherEffects() {
  const rainGroupRef = useRef<THREE.Group>(null);
  const rainLinesRef = useRef<THREE.LineSegments>(null);
  const rainMatRef = useRef<THREE.LineBasicMaterial>(null);
  const rippleMeshRefs = useRef<Array<THREE.Mesh | null>>([]);

  const windGroupRef = useRef<THREE.Group>(null);
  const leavesMeshRef = useRef<THREE.InstancedMesh>(null);

  // Pre-seed raindrop coordinates in a local 48x24x48 box around the player
  const { rainGeo, rainSeeds } = useMemo(() => {
    const positions = new Float32Array(RAIN_COUNT * 2 * 3);
    const seeds = new Float32Array(RAIN_COUNT * 4); // x, y, z, speed
    for (let i = 0; i < RAIN_COUNT; i++) {
      const rx = (Math.random() - 0.5) * 48;
      const ry = Math.random() * 24;
      const rz = (Math.random() - 0.5) * 48;
      const speed = 17 + Math.random() * 7;
      seeds[i * 4] = rx;
      seeds[i * 4 + 1] = ry;
      seeds[i * 4 + 2] = rz;
      seeds[i * 4 + 3] = speed;

      const idx = i * 6;
      positions[idx] = rx;
      positions[idx + 1] = ry;
      positions[idx + 2] = rz;
      positions[idx + 3] = rx - 0.18;
      positions[idx + 4] = ry - 0.85;
      positions[idx + 5] = rz - 0.08;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { rainGeo: geo, rainSeeds: seeds };
  }, []);

  // Pre-seed ground/lake rain ripples around the player
  const rippleSeeds = useMemo(
    () =>
      Array.from({ length: RIPPLE_COUNT }, (_, i) => ({
        ox: (Math.random() - 0.5) * 34,
        oz: (Math.random() - 0.5) * 34,
        phase: (i / RIPPLE_COUNT) + Math.random() * 0.25,
        speed: 0.9 + Math.random() * 0.55,
      })),
    []
  );

  // Pre-seed wind-blown leaves / blossoms sweeping through the air
  const { leafSeeds, leafDummy } = useMemo(() => {
    const palette = ['#6aa154', '#9ec47c', '#e6b85c', '#e88b72', '#fff8de'];
    const list = Array.from({ length: LEAF_COUNT }, () => ({
      x: (Math.random() - 0.5) * 56,
      y: 0.6 + Math.random() * 9.5,
      z: (Math.random() - 0.5) * 56,
      speed: 4.5 + Math.random() * 4.5,
      spin: 1.5 + Math.random() * 3.0,
      phase: Math.random() * Math.PI * 2,
      scale: 0.55 + Math.random() * 0.65,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));
    return { leafSeeds: list, leafDummy: new THREE.Object3D() };
  }, []);

  // Initialize leaf instance colors once
  const leafColorsInitRef = useRef(false);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const atmos = getWeatherAtmosphere(activeWeather);
    const gust = evaluateWindGust(t);

    // 1. Rain Streaks & Ripples
    const isRainy = atmos.rainStrength > 0.05;
    if (rainGroupRef.current) {
      rainGroupRef.current.visible = isRainy;
      if (isRainy) {
        // Follow player smoothly
        rainGroupRef.current.position.set(state.x, 0, state.z);

        const posAttr = rainGeo.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const slantX = -(0.18 + gust * 0.26);
        const slantZ = -(0.08 + gust * 0.12);

        for (let i = 0; i < RAIN_COUNT; i++) {
          const base = i * 4;
          let rx = rainSeeds[base];
          let ry = rainSeeds[base + 1];
          let rz = rainSeeds[base + 2];
          const spd = rainSeeds[base + 3];

          ry -= spd * delta;
          rx += slantX * spd * 0.16 * delta;
          rz += slantZ * spd * 0.16 * delta;

          if (ry < 0.05) {
            ry = 22 + Math.random() * 3;
            rx = (Math.random() - 0.5) * 48;
            rz = (Math.random() - 0.5) * 48;
          }

          rainSeeds[base] = rx;
          rainSeeds[base + 1] = ry;
          rainSeeds[base + 2] = rz;

          const idx = i * 6;
          arr[idx] = rx;
          arr[idx + 1] = ry;
          arr[idx + 2] = rz;
          arr[idx + 3] = rx + slantX;
          arr[idx + 4] = ry - 0.88;
          arr[idx + 5] = rz + slantZ;
        }
        posAttr.needsUpdate = true;

        if (rainMatRef.current) {
          rainMatRef.current.opacity = 0.44 * atmos.rainStrength;
        }

        // Expanding water ripples on ground / lake surface
        for (let i = 0; i < RIPPLE_COUNT; i++) {
          const mesh = rippleMeshRefs.current[i];
          if (!mesh) continue;
          const rSeed = rippleSeeds[i];
          const p = (t * rSeed.speed + rSeed.phase) % 1;
          const scale = 0.15 + p * 1.45;
          mesh.position.set(rSeed.ox, 0.11, rSeed.oz);
          mesh.scale.setScalar(scale);
          const mat = mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = (1 - p) * 0.36;
        }
      }
    }

    // 2. Windy Drifting Leaves & Petals (一陣一陣的隨風飄逸)
    const isWindy = activeWeather === 'windy' || atmos.windStrength >= 0.5;
    if (windGroupRef.current && leavesMeshRef.current) {
      windGroupRef.current.visible = isWindy;
      if (isWindy) {
        if (!leafColorsInitRef.current) {
          const col = new THREE.Color();
          leafSeeds.forEach((lf, i) => {
            col.set(lf.color);
            leavesMeshRef.current?.setColorAt(i, col);
          });
          if (leavesMeshRef.current.instanceColor) {
            leavesMeshRef.current.instanceColor.needsUpdate = true;
          }
          leafColorsInitRef.current = true;
        }

        windGroupRef.current.position.set(state.x, 0, state.z);
        const speedMult = (0.45 + gust * 1.35) * atmos.windStrength;

        for (let i = 0; i < LEAF_COUNT; i++) {
          const lf = leafSeeds[i];
          lf.x += lf.speed * speedMult * delta;
          lf.z += Math.sin(t * 1.4 + lf.phase) * 1.8 * speedMult * delta;
          lf.y += Math.sin(t * 2.4 + lf.phase) * 0.9 * delta;

          if (lf.x > 28) {
            lf.x = -28;
            lf.z = (Math.random() - 0.5) * 56;
            lf.y = 0.7 + Math.random() * 8.5;
          }
          if (lf.y < 0.35) lf.y = 7.5;

          leafDummy.position.set(lf.x, lf.y, lf.z);
          leafDummy.rotation.set(
            t * lf.spin + lf.phase,
            t * lf.spin * 0.7,
            Math.sin(t * 3 + lf.phase) * 0.8
          );
          leafDummy.scale.set(lf.scale * 0.24, lf.scale * 0.14, lf.scale * 0.24);
          leafDummy.updateMatrix();
          leavesMeshRef.current.setMatrixAt(i, leafDummy.matrix);
        }
        leavesMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <>
      {/* Rain Streaks & Concentric Surface Ripples */}
      <group ref={rainGroupRef} visible={false}>
        <lineSegments ref={rainLinesRef} geometry={rainGeo} frustumCulled={false}>
          <lineBasicMaterial
            ref={rainMatRef}
            color="#d8e9f7"
            transparent
            opacity={0.44}
            depthWrite={false}
          />
        </lineSegments>
        {rippleSeeds.map((_, i) => (
          <mesh
            key={i}
            ref={(el) => {
              rippleMeshRefs.current[i] = el;
            }}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.24, 0.31, 16]} />
            <meshBasicMaterial
              color="#d8ecf7"
              transparent
              opacity={0.28}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Wind-Blown Drifting Leaves & Petals */}
      <group ref={windGroupRef} visible={false}>
        <instancedMesh
          ref={leavesMeshRef}
          args={[undefined, undefined, LEAF_COUNT]}
          frustumCulled={false}
        >
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial
            color="#ffffff"
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </instancedMesh>
      </group>
    </>
  );
}
