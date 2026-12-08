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

  const bubbleSeeds = useMemo(() => {
    const seeds = makeSeeds(
      BUBBLE_COUNT,
      ['#ffffff'],
      0.5,
      14,
      0.65,
      1.45,
      0.16,
      0.38
    );
    // Mix of tiny, medium, and large hero bubbles like the reference illustration
    seeds.forEach((s, i) => {
      if (i % 7 === 0) {
        s.scale = 0.56 + Math.random() * 0.24; // Large hero bubbles
        s.speed *= 0.78;
      } else if (i % 3 === 0) {
        s.scale = 0.11 + Math.random() * 0.08; // Cute tiny bubbles
        s.speed *= 1.15;
      }
    });
    return seeds;
  }, []);

  // Custom iridescent soap-bubble shader: crystal-clear center, pastel cyan/pink/gold Fresnel rim,
  // crisp upper-left curved crescent highlight + dot matching the reference illustration
  const bubbleMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vViewNormal;
          varying vec3 vViewPos;
          varying float vPhase;

          void main() {
            vec4 localPos = vec4(position, 1.0);
            vec3 transformedNormal = normal;
            #ifdef USE_INSTANCING
              localPos = instanceMatrix * localPos;
              transformedNormal = mat3(instanceMatrix) * transformedNormal;
              vPhase = instanceMatrix[3][0] * 0.19 + instanceMatrix[3][2] * 0.13;
            #else
              vPhase = 0.0;
            #endif
            vec4 mvPosition = modelViewMatrix * localPos;
            vViewPos = mvPosition.xyz;
            vViewNormal = normalize(normalMatrix * transformedNormal);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec3 vViewNormal;
          varying vec3 vViewPos;
          varying float vPhase;

          void main() {
            vec3 N = normalize(vViewNormal);
            vec3 V = normalize(-vViewPos);
            float ndotv = clamp(dot(N, V), 0.0, 1.0);
            float edge = 1.0 - ndotv;

            // Gentle iridescent color shimmer around the bubble rim
            float shift = sin(uTime * 0.85 + vPhase) * 0.22;
            float cs = cos(shift);
            float sn = sin(shift);
            vec2 rn = vec2(N.x * cs - N.y * sn, N.x * sn + N.y * cs);

            // Pastel rainbow zones: mint-cyan top, lavender-pink left, warm peach-gold bottom-right
            float wTop = clamp(rn.y * 0.90 + 0.32, 0.0, 1.0);
            float wLeft = clamp(-rn.x * 0.90 + 0.32, 0.0, 1.0);
            float wRightBot = clamp(rn.x * 0.78 - rn.y * 0.68 + 0.28, 0.0, 1.0);
            float wSum = wTop + wLeft + wRightBot + 0.001;

            vec3 colCyan = vec3(0.46, 0.93, 0.90);
            vec3 colPink = vec3(0.89, 0.49, 0.96);
            vec3 colWarm = vec3(1.00, 0.84, 0.56);
            vec3 rainbow = (colCyan * wTop + colPink * wLeft + colWarm * wRightBot) / wSum;

            // Translucent rainbow rim + crisp pastel outer edge outline
            float rimFill = pow(edge, 1.7);
            float rimLine = smoothstep(0.76, 0.97, edge);
            vec3 rimTint = mix(rainbow, vec3(0.84, 0.52, 0.95), rimLine * 0.42);

            // Signature upper-left curved crescent highlight + tiny companion dot
            float r2d = length(N.xy);
            float ang = atan(N.y, N.x);
            float arcRadial = smoothstep(0.55, 0.68, r2d) * (1.0 - smoothstep(0.73, 0.84, r2d));
            float arcAng = smoothstep(1.52, 1.82, ang) * (1.0 - smoothstep(2.38, 2.60, ang));
            float crescent = arcRadial * arcAng;

            float dotDist = length(N.xy - vec2(-0.62, 0.30));
            float smallDot = 1.0 - smoothstep(0.045, 0.105, dotDist);

            // Soft white pearlescent inner sheen
            float innerGlow = (1.0 - smoothstep(0.0, 0.62, length(N.xy - vec2(-0.12, 0.16)))) * 0.30;

            float highlight = clamp(crescent * 0.96 + smallDot * 0.88, 0.0, 1.0);
            vec3 finalColor = mix(rimTint, vec3(1.0), clamp(innerGlow * 0.82 + highlight, 0.0, 1.0));
            finalColor = mix(finalColor, vec3(1.0), 0.10);

            float alpha = clamp(
              0.05 + innerGlow * 0.36 + rimFill * 0.64 + rimLine * 0.32 + highlight * 0.90,
              0.0,
              0.96
            );

            gl_FragColor = vec4(finalColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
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
      bubbleMaterial.uniforms.uTime.value = t;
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

        const pulse = 1 + Math.sin(t * 2.4 + s.phase) * 0.05;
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
          material={bubbleMaterial}
          frustumCulled={false}
        >
          <sphereGeometry args={[0.55, 24, 18]} />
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
