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
import { getStorybookToonGradient } from '@/lib/storybookTextures';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { getBrowserSeason, type SeasonId } from '@/lib/constellations';
import {
  findSafeRoamingSpot,
  getObstaclesVersion,
  resolveRoamingPosition,
} from '@/lib/worldObstacles';
import { usePlayerStore } from '@/store/usePlayerStore';

const VOLCANO_POS = new THREE.Vector3(-124, 0, 12);

/**
 * Underwater Volcano & Rainy Hattifatteners Drift (河流、大海、海底火山 — Issue #11)
 * - Uses Moominhouse's existing front river (extended westward into the Western Sea in ParkLandmarks.tsx)
 * - During rainy weather, the river swells and Hattifatteners drift under Moominhouse's bridge,
 *   out the western river mouth, across the Western Sea straight to the Underwater Volcano
 * - After arriving above the Underwater Volcano, it rumbles for EXACTLY 3.0 seconds and erupts,
 *   launching the Hattifatteners high into the sky!
 */
function WestwardRiverAndUnderwaterVolcano() {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const hattiTex = useTexture('/images/characters/hattifatteners.png');
  hattiTex.colorSpace = THREE.SRGBColorSpace;

  // Drift path following Moominhouse's existing front river westward out into the Western Sea to the Underwater Volcano
  const driftCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-66.0, 0.2, 19.5), // Just east of Moominhouse bridge
        new THREE.Vector3(-76.7, 0.2, 20.0), // Passing directly under Moominhouse wooden arch bridge
        new THREE.Vector3(-88.7, 0.2, 19.6), // Flowing westward along Moominhouse river
        new THREE.Vector3(-101.2, 0.16, 17.4), // Emerging from the river mouth into the Western Sea
        new THREE.Vector3(-113.0, 0.14, 14.5), // Drifting across the Western Sea
        new THREE.Vector3(VOLCANO_POS.x, 0.14, VOLCANO_POS.z),
      ]),
    []
  );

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
  // 0.0 -> 8.0s : Drifting down swollen Moominhouse river out to Underwater Volcano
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
  const visualRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Mesh>(null);
  const sparkRef = useRef<THREE.Mesh>(null);
  const outerSparkRef = useRef<THREE.Mesh>(null);
  const gatherGroupRef = useRef<THREE.Group>(null);
  const lightningRef = useRef<THREE.Group>(null);
  const lightningLightRef = useRef<THREE.PointLight>(null);
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  const [isNearby, setIsNearby] = useState(false);
  const isNearbyRef = useRef(false);
  const lastCheckRef = useRef<number>(0);
  const touchBoostRef = useRef<number>(0);
  const charRadius = Math.max(0.7, Math.min(1.15, def.height * def.aspect * 0.58));
  const homeRef = useRef<{ x: number; z: number }>({ x: spot.x, z: spot.z });
  const posRef = useRef<{ x: number; z: number }>({ x: spot.x, z: spot.z });
  const seenObstacleVerRef = useRef<number>(-1);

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
  const isHatti = def.id === 'hattifatteners';

  const width = def.height * def.aspect;

  const handleHattiInteract = () => {
    if (!isHatti) return;
    const state = usePlayerStore.getState();
    const curWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    if (curWeather === 'rainy') {
      state.triggerElectricShock();
    } else {
      touchBoostRef.current = 1.0;
    }
  };

  useFrame(({ camera, clock }, rawDelta) => {
    if (!groupRef.current || isAwayForWinter) return;
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.getElapsedTime();
    const state = usePlayerStore.getState();
    const curWeather =
      state.weatherMode === 'manual'
        ? state.manualWeather
        : state.autoWeather.condition;
    const isRainy = curWeather === 'rainy';

    // Re-validate safe home spot whenever forest trees/stones/bushes finish registering
    const obsVer = getObstaclesVersion();
    if (obsVer !== seenObstacleVerRef.current) {
      seenObstacleVerRef.current = obsVer;
      const safeHome = findSafeRoamingSpot(spot.x, spot.z, charRadius);
      homeRef.current = safeHome;
      const safeCur = findSafeRoamingSpot(posRef.current.x, posRef.current.z, charRadius);
      posRef.current = safeCur;
    }

    // Gentle wandering & personality-specific motion with full obstacle avoidance
    const speed =
      def.behavior === 'sneaky'
        ? 0.62
        : def.behavior === 'curious'
          ? 0.44
          : def.behavior === 'electric'
            ? isRainy
              ? 0.05 // Gathered tightly together in rainstorms to absorb lightning
              : 0.18
            : 0.3;

    const wanderScale = isHatti && isRainy ? 0.25 : 1.0;
    const desiredX =
      homeRef.current.x + Math.sin(t * speed + phaseOffset) * spot.wanderRadius * wanderScale;
    const desiredZ =
      homeRef.current.z +
      Math.cos(t * speed * 0.8 + phaseOffset) * spot.wanderRadius * 0.72 * wanderScale;

    // Step smoothly toward desired point and resolve against buildings, trees, piers, stones, rivers & lakes
    const lerpAlpha = Math.min(1, delta * 3.2);
    const stepX = THREE.MathUtils.lerp(posRef.current.x, desiredX, lerpAlpha);
    const stepZ = THREE.MathUtils.lerp(posRef.current.z, desiredZ, lerpAlpha);
    const resolved = resolveRoamingPosition(
      posRef.current.x,
      posRef.current.z,
      stepX,
      stepZ,
      charRadius
    );
    posRef.current.x = resolved.x;
    posRef.current.z = resolved.z;
    const wx = resolved.x;
    const wz = resolved.z;

    const dist = Math.hypot(state.x - wx, state.z - wz);

    // Hattifatteners proximity / touch feedback
    touchBoostRef.current = Math.max(0, touchBoostRef.current - delta * 1.4);
    let bobY = Math.abs(Math.sin(t * 2.8 + phaseOffset)) * 0.06;
    let tiltZ = Math.sin(t * 2.1 + phaseOffset) * 0.03;

    if (def.behavior === 'timid' && (isNight || isRainy)) {
      // Sniff shivers nervously at night / in rain
      tiltZ = Math.sin(t * 18 + phaseOffset) * 0.06;
    } else if (def.behavior === 'electric') {
      const proxFactor = dist < 6.2 ? 1 - dist / 6.2 : 0;
      const reactBoost = Math.max(proxFactor, touchBoostRef.current);

      if (isRainy) {
        // Rainstorm: intense static trembling + electric shock if player approaches closely
        tiltZ = Math.sin(t * 16 + phaseOffset) * (0.08 + reactBoost * 0.12);
        bobY = Math.abs(Math.sin(t * 8.5 + phaseOffset)) * (0.08 + reactBoost * 0.08);
        if (dist < 3.4) {
          state.triggerElectricShock();
        }
      } else {
        // Normal weather: pronounced playful swaying feedback when player walks near or touches them
        const swayRate = 3.2 + reactBoost * 8.5;
        const swayAmp = 0.04 + reactBoost * 0.19;
        tiltZ = Math.sin(t * swayRate + phaseOffset) * swayAmp;
        bobY = Math.abs(Math.sin(t * (3.5 + reactBoost * 4.5) + phaseOffset)) * (0.04 + reactBoost * 0.13);
      }
    } else if (def.behavior === 'cheeky') {
      // Little My pops up cheekily
      bobY = Math.abs(Math.sin(t * 3.8 + phaseOffset)) * 0.12;
    }

    // Keep outer group steady at ground y=0 so <Html> speech bubble never jitters vertically
    groupRef.current.position.set(wx, 0, wz);
    groupRef.current.getWorldPosition(worldPos);
    groupRef.current.lookAt(camera.position.x, worldPos.y, camera.position.z);

    if (visualRef.current) {
      visualRef.current.position.y = bobY;
    }

    if (spriteRef.current) {
      spriteRef.current.rotation.z = tiltZ;
    }

    // Rainy-weather Hattifatteners gathering + sky lightning strike absorption
    if (isHatti) {
      if (gatherGroupRef.current) {
        gatherGroupRef.current.visible = isRainy;
        if (isRainy) {
          gatherGroupRef.current.children.forEach((child, idx) => {
            child.rotation.z = Math.sin(t * 15 + phaseOffset + idx * 1.3) * 0.11;
          });
        }
      }

      // Periodic lightning bolt striking down into the gathered Hattifatteners every ~3.4s
      const strikeCycle = (t + phaseOffset * 0.4) % 3.4;
      const isStriking = isRainy && strikeCycle < 0.34;
      const strikeFlash = isStriking ? Math.sin((strikeCycle / 0.34) * Math.PI) : 0;

      if (lightningRef.current) {
        lightningRef.current.visible = isStriking;
        if (isStriking) {
          lightningRef.current.rotation.y = Math.floor(t * 24) * 0.9;
        }
      }
      if (lightningLightRef.current) {
        lightningLightRef.current.intensity = isRainy
          ? 1.4 + strikeFlash * 10.5
          : 0;
      }
      if (sparkRef.current) {
        sparkRef.current.visible = isRainy;
        if (isRainy) {
          sparkRef.current.rotation.z = t * 5.5;
          const sc = 1.0 + strikeFlash * 0.45 + Math.sin(t * 10) * 0.08;
          sparkRef.current.scale.setScalar(sc);
        }
      }
      if (outerSparkRef.current) {
        outerSparkRef.current.visible = isRainy;
        if (isRainy) {
          outerSparkRef.current.rotation.z = -t * 3.8;
          const sc = 1.15 + strikeFlash * 0.7;
          outerSparkRef.current.scale.setScalar(sc);
        }
      }
    }

    // Throttled proximity check with hysteresis (show < 7.6m, hide > 9.4m) to prevent flicker
    const now = performance.now();
    if (now - lastCheckRef.current > 180) {
      lastCheckRef.current = now;
      const nextNear = isNearbyRef.current ? dist < 9.4 : dist < 7.6;
      if (nextNear !== isNearbyRef.current) {
        isNearbyRef.current = nextNear;
        setIsNearby(nextNear);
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

      {/* Bobbing visual container (decoupled from <Html> so bubble stays rock-steady) */}
      <group ref={visualRef}>
        {/* Rainstorm lightning-gathering companions & static energy aura for Hattifatteners */}
        {isHatti && (
          <>
            <mesh ref={sparkRef} position={[0, def.height * 0.54, -0.06]} visible={false}>
              <ringGeometry args={[width * 0.58, width * 0.78, 20]} />
              <meshBasicMaterial
                color="#9cecff"
                transparent
                opacity={0.72}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            <mesh ref={outerSparkRef} position={[0, def.height * 0.54, -0.08]} visible={false}>
              <ringGeometry args={[width * 0.92, width * 1.06, 20]} />
              <meshBasicMaterial
                color="#d8f8ff"
                transparent
                opacity={0.45}
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Gathered companion Hattifatteners huddling together during rainstorms */}
            <group ref={gatherGroupRef} visible={false}>
              {[
                { x: -width * 0.78, z: -0.22, s: 0.88 },
                { x: width * 0.76, z: -0.18, s: 0.92 },
                { x: 0.06, z: -0.45, s: 0.82 },
              ].map((c, idx) => (
                <mesh
                  key={idx}
                  position={[c.x, (def.height * c.s) / 2, c.z]}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleHattiInteract();
                  }}
                >
                  <planeGeometry args={[width * c.s, def.height * c.s]} />
                  <meshBasicMaterial
                    map={texture}
                    alphaTest={0.28}
                    transparent
                    side={THREE.DoubleSide}
                  />
                </mesh>
              ))}
            </group>
            {/* Jagged 3D sky lightning bolt striking down into the Hattifatteners */}
            <group ref={lightningRef} position={[0, def.height * 0.85, 0]} visible={false}>
              {[
                { y: 1.5, x: 0.08, rotZ: 0.14, h: 3.1 },
                { y: 4.3, x: -0.22, rotZ: -0.18, h: 3.2 },
                { y: 7.2, x: 0.16, rotZ: 0.12, h: 3.4 },
                { y: 10.3, x: -0.12, rotZ: -0.1, h: 3.6 },
              ].map((seg, i) => (
                <mesh key={i} position={[seg.x, seg.y, 0]} rotation={[0, 0, seg.rotZ]}>
                  <cylinderGeometry args={[0.07, 0.13, seg.h, 6]} />
                  <meshBasicMaterial
                    color="#e6fbff"
                    transparent
                    opacity={0.95}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                  />
                </mesh>
              ))}
            </group>
            <pointLight
              ref={lightningLightRef}
              position={[0, def.height * 0.9, 0.3]}
              color="#7ee8ff"
              intensity={0}
              distance={14}
            />
          </>
        )}

        {/* Always-front-facing 2D illustrated character */}
        <mesh
          ref={spriteRef}
          position={[0, def.height / 2, 0]}
          onClick={(e) => {
            if (!isHatti) return;
            e.stopPropagation();
            handleHattiInteract();
          }}
        >
          <planeGeometry args={[width, def.height]} />
          <meshBasicMaterial
            map={texture}
            alphaTest={0.28}
            transparent
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Flicker-Free Context-Aware Comic Speech Bubble when player walks close */}
      {isNearby && !anyModalOpen && (
        <Html
          distanceFactor={10}
          position={[width * 0.2, def.height + 0.38, 0]}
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
