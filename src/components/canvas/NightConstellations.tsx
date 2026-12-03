'use client';

import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import {
  getBrowserSeason,
  getConstellationsBySeason,
  type ConstellationDef,
  type SeasonId,
} from '@/lib/constellations';
import { usePlayerStore } from '@/store/usePlayerStore';

const TWINKLE_VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    float wave = 0.52 + 0.48 * sin(uTime * aSpeed + aPhase);
    vTwinkle = wave * uOpacity;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (0.78 + 0.42 * wave) * (260.0 / max(40.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const TWINKLE_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = exp(-dist * 7.2);
    float rayH = exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 4.5);
    float rayV = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 4.5);
    float alpha = clamp((core + 0.65 * (rayH + rayV)) * vTwinkle, 0.0, 1.0);

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

function skyDirection(azimuthDeg: number, elevationDeg: number): THREE.Vector3 {
  const az = THREE.MathUtils.degToRad(azimuthDeg);
  const el = THREE.MathUtils.degToRad(elevationDeg);
  return new THREE.Vector3(
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
    -Math.cos(az) * Math.cos(el)
  ).normalize();
}

function projectOnSkyDome(
  azimuthDeg: number,
  elevationDeg: number,
  u: number,
  v: number,
  scale: number,
  radius = 152
): THREE.Vector3 {
  const centerDir = skyDirection(azimuthDeg, elevationDeg);
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(centerDir, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, centerDir).normalize();

  return centerDir
    .multiplyScalar(radius)
    .addScaledVector(right, u * scale)
    .addScaledVector(up, v * scale);
}

function buildConstellationBuffers(constellations: ConstellationDef[]) {
  const linePositions: number[] = [];
  const starPositions: number[] = [];
  const starSizes: number[] = [];
  const starPhases: number[] = [];
  const starSpeeds: number[] = [];
  const starColors: number[] = [];

  const palette = [
    new THREE.Color('#fff9d6'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#d2ecff'),
    new THREE.Color('#ffe89e'),
  ];

  let seed = 777123;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (const c of constellations) {
    const seenKeys = new Set<string>();
    for (const stroke of c.strokes) {
      const pts3D = stroke.map(([u, v]) =>
        projectOnSkyDome(c.azimuthDeg, c.elevationDeg, u, v, c.scale)
      );
      for (let i = 0; i < pts3D.length - 1; i++) {
        const a = pts3D[i];
        const b = pts3D[i + 1];
        linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
      pts3D.forEach((p, idx) => {
        const key = `${c.id}-${stroke[idx][0].toFixed(2)}-${stroke[idx][1].toFixed(2)}`;
        if (seenKeys.has(key)) return;
        seenKeys.add(key);

        starPositions.push(p.x, p.y, p.z);
        starSizes.push(6.0 + rand() * 3.8);
        starPhases.push(rand() * Math.PI * 2);
        starSpeeds.push(1.8 + rand() * 2.4);
        const col = palette[Math.floor(rand() * palette.length)];
        starColors.push(col.r, col.g, col.b);
      });
    }
  }

  // Ambient twinkling background stars
  for (let i = 0; i < 520; i++) {
    const az = rand() * Math.PI * 2;
    const el = 0.14 + Math.pow(rand(), 0.75) * (Math.PI * 0.44);
    const r = 158 + rand() * 14;
    starPositions.push(
      Math.sin(az) * Math.cos(el) * r,
      Math.sin(el) * r,
      -Math.cos(az) * Math.cos(el) * r
    );
    starSizes.push(2.4 + rand() * 3.4);
    starPhases.push(rand() * Math.PI * 2);
    starSpeeds.push(1.4 + rand() * 3.2);
    const col = palette[Math.floor(rand() * palette.length)];
    starColors.push(col.r, col.g, col.b);
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3)
  );

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(starPositions, 3)
  );
  starGeo.setAttribute('aSize', new THREE.Float32BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.Float32BufferAttribute(starPhases, 1));
  starGeo.setAttribute('aSpeed', new THREE.Float32BufferAttribute(starSpeeds, 1));
  starGeo.setAttribute('aColor', new THREE.Float32BufferAttribute(starColors, 3));

  return { lineGeo, starGeo };
}

export function NightConstellations() {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const lineMatRef = useRef<THREE.LineBasicMaterial>(null);
  const lastSpottedIdRef = useRef<string | null>(null);
  const lastCheckMsRef = useRef<number>(0);

  const seasonMode = usePlayerStore((s) => s.seasonMode);
  const manualSeason = usePlayerStore((s) => s.manualSeason);
  const activeSeason: SeasonId =
    seasonMode === 'manual' ? manualSeason : getBrowserSeason();

  const seasonalConstellations = useMemo(
    () => getConstellationsBySeason(activeSeason),
    [activeSeason]
  );

  const { lineGeo, starGeo } = useMemo(
    () => buildConstellationBuffers(seasonalConstellations),
    [seasonalConstellations]
  );

  const starMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: TWINKLE_VERTEX_SHADER,
        fragmentShader: TWINKLE_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const camDir = useMemo(() => new THREE.Vector3(), []);
  const targetDir = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);

    // Smoothly fade in at twilight/night, fade out by sunrise
    const visibility = THREE.MathUtils.smoothstep(tod.nightFactor, 0.2, 0.85);

    if (groupRef.current) {
      groupRef.current.visible = visibility > 0.01;
    }

    starMaterial.uniforms.uTime.value = clock.getElapsedTime();
    starMaterial.uniforms.uOpacity.value = visibility;

    if (lineMatRef.current) {
      lineMatRef.current.opacity = visibility * 0.48;
    }

    // Check if player is gazing at one of the active seasonal constellations (throttled ~10Hz)
    const nowMs = performance.now();
    if (nowMs - lastCheckMsRef.current > 100) {
      lastCheckMsRef.current = nowMs;
      let spotted: ConstellationDef | null = null;

      if (visibility > 0.25) {
        camera.getWorldDirection(camDir);
        let bestDot = Math.cos(THREE.MathUtils.degToRad(24)); // within 24° viewing cone
        for (const c of seasonalConstellations) {
          targetDir.copy(skyDirection(c.azimuthDeg, c.elevationDeg));
          const dot = camDir.dot(targetDir);
          if (dot > bestDot) {
            bestDot = dot;
            spotted = c;
          }
        }
      }

      const spottedId = spotted?.id ?? null;
      if (spottedId !== lastSpottedIdRef.current) {
        lastSpottedIdRef.current = spottedId;
        state.setSpottedConstellation(spotted);
      }
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial
          ref={lineMatRef}
          color="#d8ecff"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
      <points geometry={starGeo} material={starMaterial} frustumCulled={false} />
    </group>
  );
}
