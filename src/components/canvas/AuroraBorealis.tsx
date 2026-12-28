'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { usePlayerStore } from '@/store/usePlayerStore';

interface AuroraRibbonConfig {
  id: string;
  points: [number, number, number][];
  height: number;
  /** Geomagnetic tilt offset at the top of the curtain (world units) */
  tiltX: number;
  tiltZ: number;
  /** Horizontal color blend along the bright lower hem */
  colorHemA: string;
  colorHemB: string;
  /** Mid-curtain color */
  colorMid: string;
  /** Upper sky-fading color */
  colorTop: string;
  speed: number;
  phase: number;
  rayDensity: number;
  intensity: number;
}

/**
 * 5 layered sweeping S-curve & folded ribbon curtains modeled after classic
 * Nordic aurora photography: luminous emerald/cyan/magenta lower hems that
 * fold back on themselves and stretch upward into violet & cobalt-blue rays.
 */
const AURORA_RIBBONS: AuroraRibbonConfig[] = [
  {
    // Main hero sweeping S-arch: vivid emerald-green & cyan hem -> violet -> deep cobalt blue
    id: 'hero-emerald-cobalt',
    points: [
      [-92, 31, -34],
      [-56, 33, -46],
      [-22, 35, -36],
      [14, 34, -52],
      [52, 32, -44],
      [84, 30, -28],
    ],
    height: 36,
    tiltX: 4,
    tiltZ: -10,
    colorHemA: '#35ff9e',
    colorHemB: '#28d8ff',
    colorMid: '#8a3dff',
    colorTop: '#1632ff',
    speed: 0.42,
    phase: 0.0,
    rayDensity: 24.0,
    intensity: 0.92,
  },
  {
    // Signature folded loop in the center: glowing magenta-pink & emerald fold -> orchid violet
    id: 'folded-magenta-emerald',
    points: [
      [-58, 27, -26],
      [-32, 28, -18],
      [-42, 29, -32],
      [-12, 30, -34],
      [12, 29, -20],
      [-2, 28, -12],
      [26, 27, -22],
    ],
    height: 32,
    tiltX: -3,
    tiltZ: -8,
    colorHemA: '#ff4ad8',
    colorHemB: '#42ff9c',
    colorMid: '#c842ff',
    colorTop: '#3e1ee8',
    speed: 0.5,
    phase: 1.7,
    rayDensity: 28.0,
    intensity: 0.88,
  },
  {
    // Eastern angled curtain: electric cyan-aqua & magenta hem -> royal blue
    id: 'east-cyan-blue',
    points: [
      [-4, 26, -24],
      [24, 27, -30],
      [48, 28, -22],
      [34, 29, -38],
      [66, 30, -42],
      [96, 28, -26],
    ],
    height: 34,
    tiltX: 7,
    tiltZ: -9,
    colorHemA: '#2ef5d0',
    colorHemB: '#e852ff',
    colorMid: '#3a7bff',
    colorTop: '#1628f0',
    speed: 0.38,
    phase: 3.1,
    rayDensity: 22.0,
    intensity: 0.85,
  },
  {
    // Western sweeping veil: mint-green & rose-pink lower edge -> soft purple-blue
    id: 'west-mint-pink',
    points: [
      [-114, 26, -16],
      [-86, 27, -28],
      [-64, 28, -14],
      [-40, 29, -24],
      [-18, 28, -12],
    ],
    height: 30,
    tiltX: -6,
    tiltZ: -7,
    colorHemA: '#48ffae',
    colorHemB: '#ff5ce0',
    colorMid: '#9a4dff',
    colorTop: '#2430e8',
    speed: 0.46,
    phase: 4.4,
    rayDensity: 26.0,
    intensity: 0.82,
  },
  {
    // High overhead diaphanous crown for dramatic skyward immersion
    id: 'overhead-violet-crown',
    points: [
      [-76, 37, -14],
      [-36, 39, -22],
      [4, 40, -10],
      [44, 38, -24],
      [78, 36, -12],
    ],
    height: 38,
    tiltX: 2,
    tiltZ: -12,
    colorHemA: '#42ffba',
    colorHemB: '#b94dff',
    colorMid: '#6838ff',
    colorTop: '#1222d8',
    speed: 0.34,
    phase: 5.6,
    rayDensity: 20.0,
    intensity: 0.68,
  },
];

const AURORA_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uSpeed;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle solar-wind rippling along the ribbon length, increasing with height
    float t = uTime * uSpeed + uPhase;
    float swayA = sin(uv.x * 11.0 + t * 1.15) * 2.1;
    float swayB = cos(uv.x * 21.0 - t * 0.85) * 0.95;
    float heightFactor = 0.25 + uv.y * 0.95;

    pos.x += (swayA + swayB) * heightFactor * 0.65;
    pos.z += (cos(uv.x * 9.5 + t * 0.95) * 2.4 + sin(uv.x * 18.0 - t * 0.7) * 0.85) * heightFactor;
    pos.y += sin(uv.x * 7.0 + t * 0.75) * 1.6 * (0.4 + uv.y * 0.6);

    vWave = swayA * 0.35 + swayB * 0.35;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform float uRayDensity;
  uniform float uIntensity;
  uniform vec3 uColorHemA;
  uniform vec3 uColorHemB;
  uniform vec3 uColorMid;
  uniform vec3 uColorTop;

  varying vec2 vUv;
  varying float vWave;

  // Lightweight smooth 1D value noise for vertical aurora rays
  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  float noise1D(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash11(i), hash11(i + 1.0), u);
  }

  void main() {
    float u = vUv.x;
    float v = vUv.y;
    float t = uTime * uSpeed + uPhase;

    // Smoothly dissolve both ends of the ribbon so no rectangular edge ever appears
    float endFade = smoothstep(0.0, 0.13, u) * smoothstep(1.0, 0.87, u);

    // Layered vertical aurora rays & curtain pleats drifting along the arc
    float r1 = noise1D(u * uRayDensity + t * 0.42);
    float r2 = noise1D(u * uRayDensity * 2.35 - t * 0.65 + 7.1);
    float r3 = sin(u * uRayDensity * 3.1 + t * 1.15 + vWave) * 0.5 + 0.5;
    float rays = 0.34 + 0.42 * r1 + 0.24 * r2 + 0.18 * pow(r3, 2.2);

    // Irregular spiky/wavy top contour (tall rays reach high into the stars)
    float maxRayHeight = 0.52 + 0.34 * r1 + 0.14 * r2;
    float topFade = 1.0 - smoothstep(maxRayHeight * 0.35, maxRayHeight, v);
    topFade = pow(max(topFade, 0.0), 1.35);

    // Crisp luminous bottom curtain hem with a tiny soft anti-aliased foot
    float bottomFoot = smoothstep(0.0, 0.032, v);
    float hemGlow = exp(-pow((v - 0.048) * 16.5, 2.0)) * 1.25;
    float bodyVeil = exp(-v * 2.25) * 0.78;

    // Color transitions:
    // 1. Along the curve (u), shift smoothly between hem color A and hem color B
    float hemMix = 0.5 + 0.5 * sin(u * 7.2 + t * 0.48 + r1 * 1.6);
    vec3 hemColor = mix(uColorHemA, uColorHemB, hemMix);

    // 2. Vertically (v), transition from bright hem -> vibrant mid purple/magenta -> deep cobalt/indigo
    vec3 col = mix(hemColor, uColorMid, smoothstep(0.05, 0.36, v));
    col = mix(col, uColorTop, smoothstep(0.32, 0.82, v));

    // Brighten the sharp glowing bottom edge slightly toward luminous pastel white-cyan/green
    col += hemColor * hemGlow * 0.55;

    // Combine alpha for wispy, glowing, non-rectangular aurora curtains
    float curtainAlpha = bottomFoot * topFade * (bodyVeil * rays + hemGlow * (0.68 + 0.32 * r1));
    float alpha = clamp(curtainAlpha * endFade * uOpacity * uIntensity, 0.0, 0.92);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

/**
 * Builds a curved, geomagnetic-tilted 3D ribbon curtain along a Catmull-Rom spline.
 */
function createAuroraRibbonGeometry(
  points: [number, number, number][],
  height: number,
  tiltX: number,
  tiltZ: number,
  segsU = 110,
  segsV = 16
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'catmullrom',
    0.5
  );

  const vertCount = (segsU + 1) * (segsV + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();

  let vIdx = 0;
  let uvIdx = 0;
  for (let iu = 0; iu <= segsU; iu++) {
    const u = iu / segsU;
    curve.getPoint(u, pt);
    curve.getTangent(u, tan).normalize();

    // Horizontal perpendicular normal for subtle curtain flare
    const nx = -tan.z;
    const nz = tan.x;

    for (let iv = 0; iv <= segsV; iv++) {
      const v = iv / segsV;
      // Curve slightly outward as the rays rise into the upper atmosphere
      const flare = v * v * 4.5;
      positions[vIdx++] = pt.x + tiltX * v + nx * flare;
      positions[vIdx++] = pt.y + height * v;
      positions[vIdx++] = pt.z + tiltZ * v + nz * flare;

      uvs[uvIdx++] = u;
      uvs[uvIdx++] = v;
    }
  }

  const stride = segsV + 1;
  for (let iu = 0; iu < segsU; iu++) {
    for (let iv = 0; iv < segsV; iv++) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + (iv + 1);
      const d = iu * stride + (iv + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function AuroraBorealis() {
  const groupRef = useRef<THREE.Group>(null);

  const ribbons = useMemo(() => {
    return AURORA_RIBBONS.map((cfg) => {
      const geometry = createAuroraRibbonGeometry(
        cfg.points,
        cfg.height,
        cfg.tiltX,
        cfg.tiltZ
      );
      const material = new THREE.ShaderMaterial({
        vertexShader: AURORA_VERTEX_SHADER,
        fragmentShader: AURORA_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: cfg.phase },
          uSpeed: { value: cfg.speed },
          uOpacity: { value: 0 },
          uRayDensity: { value: cfg.rayDensity },
          uIntensity: { value: cfg.intensity },
          uColorHemA: { value: new THREE.Color(cfg.colorHemA) },
          uColorHemB: { value: new THREE.Color(cfg.colorHemB) },
          uColorMid: { value: new THREE.Color(cfg.colorMid) },
          uColorTop: { value: new THREE.Color(cfg.colorTop) },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      return { id: cfg.id, geometry, material };
    });
  }, []);

  useEffect(() => {
    return () => {
      ribbons.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
      });
    };
  }, [ribbons]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);

    // Smoothly fade in from twilight to full brilliance at night
    const nightOpacity = THREE.MathUtils.smoothstep(tod.nightFactor, 0.14, 0.62);

    if (groupRef.current) {
      groupRef.current.visible = nightOpacity > 0.01;
    }

    if (nightOpacity > 0.01) {
      for (let i = 0; i < ribbons.length; i++) {
        const uniforms = ribbons[i].material.uniforms;
        uniforms.uTime.value = t;
        uniforms.uOpacity.value = nightOpacity;
      }
    }
  });

  return (
    <group ref={groupRef} name="aurora-borealis-curtains" visible={false}>
      {ribbons.map((r) => (
        <mesh
          key={r.id}
          geometry={r.geometry}
          material={r.material}
          frustumCulled={false}
          renderOrder={4}
        />
      ))}
    </group>
  );
}
