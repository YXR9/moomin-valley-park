'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getBrowserSeason, type SeasonId } from '@/lib/constellations';
import { evaluateWindGust, getWeatherAtmosphere } from '@/lib/weather';
import { usePlayerStore } from '@/store/usePlayerStore';

const SAKURA_COUNT = 180;
const BUBBLE_COUNT = 85;
const MAPLE_COUNT = 170;
const SNOW_COUNT = 420;

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  swayFreq: number;
  swayAmp: number;
  phase: number;
  scale: number;
  color: string;
}

function makeSeeds(
  count: number,
  palette: string[],
  yMin: number,
  yMax: number,
  speedMin: number,
  speedMax: number,
  scaleMin: number,
  scaleMax: number
): ParticleSeed[] {
  return Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * 54,
    y: yMin + Math.random() * (yMax - yMin),
    z: (Math.random() - 0.5) * 54,
    speed: speedMin + Math.random() * (speedMax - speedMin),
    swayFreq: 0.9 + Math.random() * 1.4,
    swayAmp: 0.6 + Math.random() * 1.2,
    phase: Math.random() * Math.PI * 2,
    scale: scaleMin + Math.random() * (scaleMax - scaleMin),
    color: palette[Math.floor(Math.random() * palette.length)],
  }));
}

/**
 * 4-Season Atmospheric Particle Effects (Issue #8):
 * - Spring: fluttering cherry blossom petals (櫻花花瓣)
 * - Summer: rising iridescent soap bubbles (泡泡)
 * - Autumn: spiraling orange/red/brown maple leaves (楓葉)
 * - Winter: gently falling snowflakes (飄雪)
 */
export function SeasonEffects() {
  const seasonMode = usePlayerStore((s) => s.seasonMode);
  const manualSeason = usePlayerStore((s) => s.manualSeason);
  const activeSeason: SeasonId =
    seasonMode === 'manual' ? manualSeason : getBrowserSeason();

  const groupRef = useRef<THREE.Group>(null);
  const sakuraRef = useRef<THREE.InstancedMesh>(null);
  const bubbleRef = useRef<THREE.InstancedMesh>(null);
  const mapleRef = useRef<THREE.InstancedMesh>(null);
  const snowRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const sakuraSeeds = useMemo(
    () =>
      makeSeeds(
        SAKURA_COUNT,
        ['#ffb8cf', '#ffd6e5', '#f79ab8', '#fff0f5', '#fca9c4'],
        0.4,
        16,
        1.1,
        2.1,
        0.13,
        0.24
      ),
    []
  );

  const bubbleSeeds = useMemo(
    () =>
      makeSeeds(
        BUBBLE_COUNT,
        ['#d9f4ff', '#ffe3f6', '#e2fff4', '#fff5d9', '#e5e0ff'],
        0.5,
        14,
        0.75,
        1.55,
        0.16,
        0.42
      ),
    []
  );

  const mapleSeeds = useMemo(
    () =>
      makeSeeds(
        MAPLE_COUNT,
        ['#d94b2b', '#e67829', '#f0a332', '#9c542b', '#b83d25', '#7d4425'],
        0.4,
        17,
        1.25,
        2.35,
        0.18,
        0.32
      ),
    []
  );

  const snowSeeds = useMemo(
    () =>
      makeSeeds(
        SNOW_COUNT,
        ['#ffffff', '#eef6ff', '#f7fbff'],
        0.3,
        20,
        1.4,
        2.8,
        0.07,
        0.15
      ),
    []
  );

  // Assign per-instance colors once whenever the active season mounts its mesh
  useEffect(() => {
    const col = new THREE.Color();
    const applyColors = (
      mesh: THREE.InstancedMesh | null,
      seeds: ParticleSeed[]
    ) => {
      if (!mesh) return;
      seeds.forEach((s, i) => {
        col.set(s.color);
        mesh.setColorAt(i, col);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    if (activeSeason === 'spring') applyColors(sakuraRef.current, sakuraSeeds);
    if (activeSeason === 'summer') applyColors(bubbleRef.current, bubbleSeeds);
    if (activeSeason === 'autumn') applyColors(mapleRef.current, mapleSeeds);
    if (activeSeason === 'winter') applyColors(snowRef.current, snowSeeds);
  }, [activeSeason, sakuraSeeds, bubbleSeeds, mapleSeeds, snowSeeds]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();

    if (groupRef.current) {
      groupRef.current.position.set(state.x, 0, state.z);
    }

    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const weather = getWeatherAtmosphere(activeWeather);
    const gust = evaluateWindGust(t);
    const windDrift = 0.6 + weather.windStrength * gust * 3.8;

    if (activeSeason === 'spring' && sakuraRef.current) {
      for (let i = 0; i < SAKURA_COUNT; i++) {
        const s = sakuraSeeds[i];
        s.y -= s.speed * delta;
        s.x += (windDrift + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp) * delta;
        s.z += Math.cos(t * s.swayFreq * 0.8 + s.phase) * s.swayAmp * 0.65 * delta;

        if (s.y < 0.15) {
          s.y = 14 + Math.random() * 4;
          s.x = (Math.random() - 0.5) * 54;
          s.z = (Math.random() - 0.5) * 54;
        }
        if (s.x > 27) s.x = -27;

        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(
          t * 1.8 + s.phase,
          t * 1.3 + s.phase,
          Math.sin(t * 2.2 + s.phase) * 0.9
        );
        dummy.scale.set(s.scale, s.scale * 0.72, s.scale);
        dummy.updateMatrix();
        sakuraRef.current.setMatrixAt(i, dummy.matrix);
      }
      sakuraRef.current.instanceMatrix.needsUpdate = true;
    } else if (activeSeason === 'summer' && bubbleRef.current) {
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        const s = bubbleSeeds[i];
        s.y += s.speed * delta;
        s.x += Math.sin(t * s.swayFreq + s.phase) * s.swayAmp * 0.75 * delta;
        s.z += Math.cos(t * s.swayFreq * 0.9 + s.phase) * s.swayAmp * 0.75 * delta;

        if (s.y > 14.5) {
          s.y = 0.4 + Math.random() * 1.2;
          s.x = (Math.random() - 0.5) * 48;
          s.z = (Math.random() - 0.5) * 48;
        }

        const pulse = 1 + Math.sin(t * 2.8 + s.phase) * 0.08;
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s.scale * pulse);
        dummy.updateMatrix();
        bubbleRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubbleRef.current.instanceMatrix.needsUpdate = true;
    } else if (activeSeason === 'autumn' && mapleRef.current) {
      for (let i = 0; i < MAPLE_COUNT; i++) {
        const s = mapleSeeds[i];
        s.y -= s.speed * delta;
        s.x += (windDrift * 1.15 + Math.sin(t * s.swayFreq + s.phase) * s.swayAmp) * delta;
        s.z += Math.cos(t * s.swayFreq * 0.85 + s.phase) * s.swayAmp * 0.7 * delta;

        if (s.y < 0.12) {
          s.y = 15 + Math.random() * 4;
          s.x = (Math.random() - 0.5) * 54;
          s.z = (Math.random() - 0.5) * 54;
        }
        if (s.x > 27) s.x = -27;

        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(
          t * 2.1 + s.phase,
          t * 1.6 + s.phase,
          t * 1.2 + s.phase
        );
        dummy.scale.set(s.scale, s.scale, s.scale);
        dummy.updateMatrix();
        mapleRef.current.setMatrixAt(i, dummy.matrix);
      }
      mapleRef.current.instanceMatrix.needsUpdate = true;
    } else if (activeSeason === 'winter' && snowRef.current) {
      for (let i = 0; i < SNOW_COUNT; i++) {
        const s = snowSeeds[i];
        s.y -= s.speed * delta;
        s.x += (windDrift * 0.5 + Math.sin(t * s.swayFreq + s.phase) * 0.65) * delta;
        s.z += Math.cos(t * s.swayFreq * 0.7 + s.phase) * 0.55 * delta;

        if (s.y < 0.1) {
          s.y = 18 + Math.random() * 3;
          s.x = (Math.random() - 0.5) * 56;
          s.z = (Math.random() - 0.5) * 56;
        }
        if (s.x > 28) s.x = -28;

        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        snowRef.current.setMatrixAt(i, dummy.matrix);
      }
      snowRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Spring: Fluttering Cherry Blossom Petals */}
      {activeSeason === 'spring' && (
        <instancedMesh
          ref={sakuraRef}
          args={[undefined, undefined, SAKURA_COUNT]}
          frustumCulled={false}
        >
          <circleGeometry args={[0.5, 5]} />
          <meshStandardMaterial
            color="#ffffff"
            side={THREE.DoubleSide}
            roughness={0.7}
          />
        </instancedMesh>
      )}

      {/* Summer: Floating Iridescent Soap Bubbles */}
      {activeSeason === 'summer' && (
        <instancedMesh
          ref={bubbleRef}
          args={[undefined, undefined, BUBBLE_COUNT]}
          frustumCulled={false}
        >
          <sphereGeometry args={[0.55, 14, 12]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.42}
            roughness={0.05}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.05}
            depthWrite={false}
          />
        </instancedMesh>
      )}

      {/* Autumn: Spiraling Maple Leaves */}
      {activeSeason === 'autumn' && (
        <instancedMesh
          ref={mapleRef}
          args={[undefined, undefined, MAPLE_COUNT]}
          frustumCulled={false}
        >
          <circleGeometry args={[0.55, 5]} />
          <meshStandardMaterial
            color="#ffffff"
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </instancedMesh>
      )}

      {/* Winter: Drifting Snowflakes */}
      {activeSeason === 'winter' && (
        <instancedMesh
          ref={snowRef}
          args={[undefined, undefined, SNOW_COUNT]}
          frustumCulled={false}
        >
          <sphereGeometry args={[0.45, 7, 6]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.92} />
        </instancedMesh>
      )}
    </group>
  );
}
