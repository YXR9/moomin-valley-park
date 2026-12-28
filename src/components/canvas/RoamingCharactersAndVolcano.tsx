'use client';

import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  ROAMING_CHARACTERS,
  getRoamingDialogue,
  type RoamingCharacterDef,
  type RoamingSpot,
} from '@/lib/roamingCharacters';
import {
  getFlowingStreamTexture,
  getStorybookToonGradient,
} from '@/lib/storybookTextures';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { getBrowserSeason, type SeasonId } from '@/lib/constellations';
import { usePlayerStore } from '@/store/usePlayerStore';

const VOLCANO_POS = new THREE.Vector3(-124, 0, 0);

/**
 * Westward River-to-Sea Outflow & Underwater Volcano (河流、大海、海底火山 — Issue #11)
 * - River swells when weather === 'rainy'
 * - During rainy weather, Hattifatteners drift down the river out to the Underwater Volcano
 * - After arriving above the Underwater Volcano, it rumbles for EXACTLY 3.0 seconds and erupts,
 *   launching the Hattifatteners high into the sky!
 */
function WestwardRiverAndUnderwaterVolcano() {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const hattiTex = useTexture('/images/characters/hattifatteners.png');
  hattiTex.colorSpace = THREE.SRGBColorSpace;

  const streamTex = useMemo(() => {
    const tex = getFlowingStreamTexture().clone();
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 1);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // River-to-sea curve from Moominvalley westward through the river mouth to the Underwater Volcano
  const driftCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-68, 0.2, 12.0),
        new THREE.Vector3(-81, 0.2, 8.2),
        new THREE.Vector3(-94, 0.2, 4.2),
        new THREE.Vector3(-103, 0.16, 2.0),
        new THREE.Vector3(-114, 0.14, 0.8),
        new THREE.Vector3(VOLCANO_POS.x, 0.14, VOLCANO_POS.z),
      ]),
    []
  );

  // River ribbon geometry (overland segment from x=-68 to sea mouth x=-104)
  const riverGeo = useMemo(() => {
    const overlandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-68, 0, 12.0),
      new THREE.Vector3(-81, 0, 8.2),
      new THREE.Vector3(-94, 0, 4.2),
      new THREE.Vector3(-104.5, 0, 1.8),
    ]);
    const steps = 40;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = overlandCurve.getPoint(t);
      const tan = overlandCurve.getTangent(t).normalize();
      const perp = new THREE.Vector3(-tan.z, 0, tan.x);
      // Widen naturally as it approaches the sea mouth
      const halfW = 1.8 + t * 2.2;
      positions.push(
        pt.x - perp.x * halfW,
        0,
        pt.z - perp.z * halfW,
        pt.x + perp.x * halfW,
        0,
        pt.z + perp.z * halfW
      );
      uvs.push(t * 6, 0, t * 6, 1);
      if (i < steps) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);

  const riverMeshRef = useRef<THREE.Mesh>(null);
  const magmaMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const volcanoGroupRef = useRef<THREE.Group>(null);
  const plumeGroupRef = useRef<THREE.Group>(null);
  const foamRingRef = useRef<THREE.Mesh>(null);
  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const driftingHattiRef = useRef<THREE.Group>(null);
  const driftingSpriteRef = useRef<THREE.Mesh>(null);

  const cycleTimeRef = useRef<number>(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpPt = useMemo(() => new THREE.Vector3(), []);
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  const bubbleSeeds = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        angle: (i / 22) * Math.PI * 2,
        radius: 0.6 + (i % 5) * 0.72,
        speed: 0.7 + (i % 4) * 0.35,
        phase: i * 0.63,
      })),
    []
  );

  // Cycle timings:
  // 0.0 -> 8.0s : Drifting down swollen river to Underwater Volcano
  // 8.0 -> 11.0s: Arrived over Underwater Volcano — 3.0s rumble countdown!
  // 11.0 -> 15.2s: VOLCANO ERUPTION — Hattifatteners blasted high into the sky!
  const DRIFT_DURATION = 8.0;
  const COUNTDOWN_DURATION = 3.0;
  const ERUPT_DURATION = 4.2;
  const TOTAL_CYCLE = DRIFT_DURATION + COUNTDOWN_DURATION + ERUPT_DURATION;

  useFrame(({ camera, clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const activeWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const isRainy = activeWeather === 'rainy';

    // Animate river current & rainy-weather water swell
    streamTex.offset.x -= delta * (isRainy ? 1.55 : 0.65);
    if (riverMeshRef.current) {
      const targetY = isRainy ? 0.2 : 0.065;
      riverMeshRef.current.position.y = THREE.MathUtils.lerp(
        riverMeshRef.current.position.y,
        targetY,
        delta * 2.5
      );
    }

    // Hydrothermal bubbles rising continuously from the underwater crater
    if (bubblesRef.current) {
      const boilBoost = isRainy ? 2.1 : 1.0;
      for (let i = 0; i < bubbleSeeds.length; i++) {
        const b = bubbleSeeds[i];
        const prog = (t * b.speed * boilBoost + b.phase) % 1;
        const bx = VOLCANO_POS.x + Math.cos(b.angle + t * 0.4) * b.radius;
        const bz = VOLCANO_POS.z + Math.sin(b.angle + t * 0.4) * b.radius;
        const by = -0.35 + prog * (isRainy ? 1.45 : 0.72);
        const sc = (0.14 + (1 - prog) * 0.24) * (isRainy ? 1.35 : 1.0);
        dummy.position.set(bx, by, bz);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        bubblesRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubblesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Rainy-weather Hattifatteners river-to-volcano 3-second eruption sequence
    if (isRainy) {
      cycleTimeRef.current = (cycleTimeRef.current + delta) % TOTAL_CYCLE;
    } else {
      cycleTimeRef.current = 0;
    }

    const ct = cycleTimeRef.current;
    const inDrift = isRainy && ct < DRIFT_DURATION;
    const inCountdown =
      isRainy && ct >= DRIFT_DURATION && ct < DRIFT_DURATION + COUNTDOWN_DURATION;
    const inErupt = isRainy && ct >= DRIFT_DURATION + COUNTDOWN_DURATION;

    // Crater rumble & molten glow intensity
    if (volcanoGroupRef.current) {
      if (inCountdown) {
        const shake = ((ct - DRIFT_DURATION) / COUNTDOWN_DURATION) * 0.18;
        volcanoGroupRef.current.position.set(
          VOLCANO_POS.x + Math.sin(t * 48) * shake,
          0,
          VOLCANO_POS.z + Math.cos(t * 43) * shake
        );
      } else {
        volcanoGroupRef.current.position.copy(VOLCANO_POS);
      }
    }

    if (magmaMatRef.current) {
      if (inCountdown) {
        const prog = (ct - DRIFT_DURATION) / COUNTDOWN_DURATION;
        magmaMatRef.current.emissiveIntensity = 0.9 + prog * 3.2;
      } else if (inErupt) {
        magmaMatRef.current.emissiveIntensity = 4.2;
      } else {
        magmaMatRef.current.emissiveIntensity = 0.55 + Math.sin(t * 2.2) * 0.15;
      }
    }

    if (foamRingRef.current) {
      const foamScale = inErupt
        ? 1.85 + Math.sin(t * 16) * 0.22
        : inCountdown
          ? 1.15 + ((ct - DRIFT_DURATION) / COUNTDOWN_DURATION) * 0.55
          : 0.95 + Math.sin(t * 2.4) * 0.08;
      foamRingRef.current.scale.setScalar(foamScale);
    }

    // Eruption lava & steam column
    if (plumeGroupRef.current) {
      plumeGroupRef.current.visible = inErupt;
      if (inErupt) {
        const ep = (ct - DRIFT_DURATION - COUNTDOWN_DURATION) / ERUPT_DURATION;
        // Fast blast up, then dissipate
        const heightFactor = ep < 0.22 ? ep / 0.22 : Math.max(0.05, 1 - (ep - 0.22) / 0.78);
        plumeGroupRef.current.scale.set(
          0.75 + heightFactor * 0.75,
          0.25 + heightFactor * 1.45,
          0.75 + heightFactor * 0.75
        );
        plumeGroupRef.current.rotation.y = t * 2.5;
      }
    }

    // Drifting & Sky-Launched Hattifatteners
    if (driftingHattiRef.current) {
      driftingHattiRef.current.visible = isRainy;
      if (inDrift) {
        const u = ct / DRIFT_DURATION;
        driftCurve.getPoint(u, tmpPt);
        driftingHattiRef.current.position.set(
          tmpPt.x,
          0.26 + Math.sin(t * 5.2) * 0.09,
          tmpPt.z
        );
        if (driftingSpriteRef.current) {
          driftingSpriteRef.current.rotation.z = Math.sin(t * 4.5) * 0.12;
        }
      } else if (inCountdown) {
        const prog = (ct - DRIFT_DURATION) / COUNTDOWN_DURATION;
        driftingHattiRef.current.position.set(
          VOLCANO_POS.x + Math.sin(t * 26) * 0.15 * prog,
          0.28 + prog * 0.35,
          VOLCANO_POS.z + Math.cos(t * 22) * 0.15 * prog
        );
        if (driftingSpriteRef.current) {
          driftingSpriteRef.current.rotation.z = Math.sin(t * 20) * (0.1 + prog * 0.2);
        }
      } else if (inErupt) {
        const ep = (ct - DRIFT_DURATION - COUNTDOWN_DURATION) / ERUPT_DURATION;
        // Parabolic launch high into the sky (peaks ~22m high!)
        const arc = Math.sin(ep * Math.PI);
        const skyY = 0.5 + arc * 22.0;
        const driftOutX = VOLCANO_POS.x - ep * 6.5;
        const driftOutZ = VOLCANO_POS.z + Math.sin(ep * Math.PI * 2) * 2.2;
        driftingHattiRef.current.position.set(driftOutX, skyY, driftOutZ);
        if (driftingSpriteRef.current) {
          driftingSpriteRef.current.rotation.z = ep * Math.PI * 6;
        }
      }

      if (isRainy) {
        driftingHattiRef.current.getWorldPosition(worldPos);
        driftingHattiRef.current.lookAt(camera.position.x, worldPos.y, camera.position.z);
      }
    }
  });

  return (
    <group>
      {/* Westward Flowing River-to-Sea Channel */}
      <mesh ref={riverMeshRef} geometry={riverGeo} position={[0, 0.065, 0]} receiveShadow>
        <meshStandardMaterial
          map={streamTex}
          color="#6aa7c9"
          roughness={0.25}
          metalness={0.08}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Underwater Volcano Crater in the Western Sea */}
      <group ref={volcanoGroupRef} position={[VOLCANO_POS.x, 0, VOLCANO_POS.z]}>
        {/* Submerged Dark Basalt Cone */}
        <mesh position={[0, -1.65, 0]}>
          <cylinderGeometry args={[3.9, 8.8, 3.2, 20]} />
          <meshToonMaterial color="#3c4652" gradientMap={toonGrad} />
        </mesh>
        {/* Submerged Rim Rocks peeking near the sea surface */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2 + 0.2;
          return (
            <mesh key={i} position={[Math.cos(a) * 4.2, -0.05, Math.sin(a) * 4.2]}>
              <dodecahedronGeometry args={[0.9 + (i % 2) * 0.35, 0]} />
              <meshToonMaterial color="#4a5562" gradientMap={toonGrad} />
            </mesh>
          );
        })}
        {/* Glowing Underwater Magma Caldera */}
        <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.4, 22]} />
          <meshStandardMaterial
            ref={magmaMatRef}
            color="#ff6b2b"
            emissive="#ff4d1a"
            emissiveIntensity={0.65}
            roughness={0.4}
          />
        </mesh>
        {/* Boiling Sea-Surface Foam Ring */}
        <mesh ref={foamRingRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.1, 4.7, 24]} />
          <meshBasicMaterial color="#e6f5ff" transparent opacity={0.48} depthWrite={false} />
        </mesh>

        {/* Explosive Eruption Plume (Magma Core + Steam Clouds + Sea Spray) */}
        <group ref={plumeGroupRef} visible={false}>
          <mesh position={[0, 7.5, 0]}>
            <cylinderGeometry args={[2.6, 1.3, 15, 14]} />
            <meshStandardMaterial
              color="#ff7a2e"
              emissive="#ff4f14"
              emissiveIntensity={2.2}
              transparent
              opacity={0.86}
            />
          </mesh>
          <mesh position={[0, 14.5, 0]}>
            <dodecahedronGeometry args={[4.4, 1]} />
            <meshStandardMaterial
              color="#fff4e3"
              emissive="#ffaa5c"
              emissiveIntensity={0.75}
              transparent
              opacity={0.82}
            />
          </mesh>
          <mesh position={[0, 4.5, 0]}>
            <cylinderGeometry args={[4.2, 2.2, 9, 14]} />
            <meshBasicMaterial color="#dff4ff" transparent opacity={0.45} depthWrite={false} />
          </mesh>
          <pointLight position={[0, 10, 0]} color="#ff7326" intensity={18} distance={48} />
        </group>
      </group>

      {/* Rising Underwater Volcanic Bubbles */}
      <instancedMesh ref={bubblesRef} args={[undefined, undefined, bubbleSeeds.length]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial color="#e8f7ff" transparent opacity={0.65} />
      </instancedMesh>

      {/* Rainy-Weather Hattifatteners Drifting Down River -> Launched Skyward by Volcano! */}
      <group ref={driftingHattiRef} visible={false}>
        <mesh ref={driftingSpriteRef} position={[0, 0.95, 0]}>
          <planeGeometry args={[1.9 * 0.8522, 1.9]} />
          <meshBasicMaterial
            map={hattiTex}
            alphaTest={0.25}
            transparent
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Single Roaming 2D Character Billboard with Personality Animation & Context-Aware Speech Bubble */
function RoamingCharacterActor({
  def,
  spot,
  phaseOffset,
}: {
  def: RoamingCharacterDef;
  spot: RoamingSpot;
  phaseOffset: number;
}) {
  const texture = useTexture(def.spritePath);
  texture.colorSpace = THREE.SRGBColorSpace;

  const groupRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Mesh>(null);
  const sparkRef = useRef<THREE.Mesh>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  const [isNearby, setIsNearby] = useState(false);
  const lastCheckRef = useRef<number>(0);

  const locale = usePlayerStore((s) => s.locale);
  const seasonMode = usePlayerStore((s) => s.seasonMode);
  const manualSeason = usePlayerStore((s) => s.manualSeason);
  const weatherMode = usePlayerStore((s) => s.weatherMode);
  const autoWeather = usePlayerStore((s) => s.autoWeather);
  const manualWeather = usePlayerStore((s) => s.manualWeather);
  const timeMode = usePlayerStore((s) => s.timeMode);
  const manualHour = usePlayerStore((s) => s.manualHour);
  const anyModalOpen = usePlayerStore(
    (s) =>
      s.isCollectionOpen ||
      s.isMapExpanded ||
      s.isNoticeBoardOpen ||
      Boolean(s.activeLandmark) ||
      Boolean(s.cloudConflict)
  );

  const activeSeason: SeasonId =
    seasonMode === 'manual' ? manualSeason : getBrowserSeason();
  const activeWeather =
    weatherMode === 'manual' ? manualWeather : autoWeather.condition;
  const currentHour = timeMode === 'manual' ? manualHour : getBrowserHour();
  const isNight = evaluateTimeOfDay(currentHour).nightFactor > 0.42;

  // Snufkin travels south during winter!
  const isAwayForWinter = def.id === 'snufkin' && activeSeason === 'winter';

  const width = def.height * def.aspect;

  useFrame(({ camera, clock }) => {
    if (!groupRef.current || isAwayForWinter) return;
    const t = clock.getElapsedTime();

    // Gentle wandering & personality-specific motion
    const speed =
      def.behavior === 'sneaky'
        ? 0.62
        : def.behavior === 'curious'
          ? 0.44
          : def.behavior === 'electric'
            ? 0.18
            : 0.3;

    const wx = spot.x + Math.sin(t * speed + phaseOffset) * spot.wanderRadius;
    const wz = spot.z + Math.cos(t * speed * 0.8 + phaseOffset) * spot.wanderRadius * 0.72;

    let bobY = Math.abs(Math.sin(t * 2.8 + phaseOffset)) * 0.06;
    let tiltZ = Math.sin(t * 2.1 + phaseOffset) * 0.03;

    if (def.behavior === 'timid' && (isNight || activeWeather === 'rainy')) {
      // Sniff shivers nervously at night / in rain
      tiltZ = Math.sin(t * 18 + phaseOffset) * 0.06;
    } else if (def.behavior === 'electric') {
      // Hattifatteners tremble continuously, faster in rainstorms
      const rate = activeWeather === 'rainy' ? 14 : 6;
      tiltZ = Math.sin(t * rate + phaseOffset) * 0.06;
    } else if (def.behavior === 'cheeky') {
      // Little My pops up cheekily
      bobY = Math.abs(Math.sin(t * 3.8 + phaseOffset)) * 0.12;
    }

    groupRef.current.position.set(wx, bobY, wz);
    groupRef.current.getWorldPosition(worldPos);
    groupRef.current.lookAt(camera.position.x, worldPos.y, camera.position.z);

    if (spriteRef.current) {
      spriteRef.current.rotation.z = tiltZ;
    }

    if (sparkRef.current) {
      sparkRef.current.visible =
        def.id === 'hattifatteners' && activeWeather === 'rainy';
      if (sparkRef.current.visible) {
        sparkRef.current.rotation.z = t * 5;
      }
    }

    // Throttled proximity check (~6Hz) for showing comic speech bubble
    const now = performance.now();
    if (now - lastCheckRef.current > 160) {
      lastCheckRef.current = now;
      const state = usePlayerStore.getState();
      const dist = Math.hypot(state.x - wx, state.z - wz);
      const near = dist < 7.6;
      if (near !== isNearby) {
        setIsNearby(near);
      }
    }
  });

  if (isAwayForWinter) return null;

  const dialogue = getRoamingDialogue(
    def.id,
    locale,
    activeWeather,
    activeSeason,
    isNight
  );

  return (
    <group ref={groupRef} position={[spot.x, 0, spot.z]}>
      {/* Soft ground shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[Math.max(0.35, width * 0.45), 18]} />
        <meshBasicMaterial color="#1f362c" transparent opacity={0.2} />
      </mesh>

      {/* Static electricity halo for Hattifatteners during rain */}
      {def.id === 'hattifatteners' && (
        <mesh ref={sparkRef} position={[0, def.height * 0.55, -0.05]} visible={false}>
          <ringGeometry args={[width * 0.55, width * 0.72, 16]} />
          <meshBasicMaterial color="#b3e8ff" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Always-front-facing 2D illustrated character */}
      <mesh ref={spriteRef} position={[0, def.height / 2, 0]}>
        <planeGeometry args={[width, def.height]} />
        <meshBasicMaterial
          map={texture}
          alphaTest={0.28}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Context-Aware Comic Speech Bubble when player walks close */}
      {isNearby && !anyModalOpen && (
        <Html
          distanceFactor={10}
          position={[width * 0.2, def.height + 0.34, 0]}
          occlude
          zIndexRange={[8, 0]}
        >
          <div className="comic-speech-bubble-anchor">
            <div className="comic-speech-bubble" role="status" aria-live="polite">
              <span className="roaming-char-name">{def.name[locale]}</span>
              <span className="comic-speech-bubble-text">{dialogue}</span>
              <svg
                className="comic-speech-bubble-tail"
                viewBox="0 0 34 24"
                aria-hidden="true"
              >
                <path d="M9 -2 L27 -2 L24 5 L10 5 Z" fill="#faf5e8" />
                <path
                  d="M11 1 C9 9 5 15 1 20 C9 16 17 11 25 2"
                  fill="#faf5e8"
                  stroke="#2f546e"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export function RoamingCharactersAndVolcano() {
  // Randomly pick one canon habitat spot per character on each park visit
  const chosenSpots = useMemo(() => {
    return ROAMING_CHARACTERS.map((def, idx) => {
      const pickIdx = Math.floor(Math.random() * def.spots.length);
      return {
        def,
        spot: def.spots[pickIdx],
        phaseOffset: idx * 1.17 + Math.random() * 2.0,
      };
    });
  }, []);

  return (
    <group name="roaming-characters-and-volcano">
      <Suspense fallback={null}>
        <WestwardRiverAndUnderwaterVolcano />
        {chosenSpots.map(({ def, spot, phaseOffset }) => (
          <RoamingCharacterActor
            key={def.id}
            def={def}
            spot={spot}
            phaseOffset={phaseOffset}
          />
        ))}
      </Suspense>
    </group>
  );
}
