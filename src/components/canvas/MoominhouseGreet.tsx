'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { LANDMARKS } from '@/lib/coordinates';
import {
  evaluateActiveGreet,
  getDailyGreetSchedule,
  type GreetCharacterId,
} from '@/lib/greetSchedule';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import { getStorybookToonGradient } from '@/lib/storybookTextures';
import { parkAudio } from '@/lib/audio';
import { getCharacterLocalized, getUi, type Locale } from '@/lib/i18n';
import { usePlayerStore } from '@/store/usePlayerStore';

function createNoticeBoardPosterTexture(locale: Locale): THREE.CanvasTexture {
  const ui = getUi(locale);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fbf4e2';
    ctx.fillRect(0, 0, 512, 384);

    ctx.strokeStyle = '#6b4c32';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 488, 360);

    ctx.fillStyle = '#2d5a47';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOOMINHOUSE GREET', 256, 62);

    ctx.fillStyle = '#5c4632';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(ui.noticePosterSubtitle, 256, 102);

    ctx.strokeStyle = '#c4a878';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, 122);
    ctx.lineTo(466, 122);
    ctx.stroke();

    const schedule = getDailyGreetSchedule();
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'left';
    schedule.forEach((slot, i) => {
      const col = i < 5 ? 0 : 1;
      const row = i < 5 ? i : i - 5;
      const x = col === 0 ? 38 : 264;
      const y = 160 + row * 40;
      const charName = getCharacterLocalized(
        locale,
        slot.character.id,
        slot.character.nameZh
      ).name;
      ctx.fillStyle = slot.character.id === 'moomintroll' ? '#2d6ea3' : '#3a4a42';
      ctx.fillText(
        `${String(slot.hour).padStart(2, '0')}:00  ${charName}`,
        x,
        y
      );
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function getGreetCharacterDims(characterId: GreetCharacterId): {
  w: number;
  h: number;
} {
  switch (characterId) {
    case 'little-my':
      return { w: 0.72, h: 1.9 };
    case 'moominpappa':
      return { w: 1.78, h: 2.68 };
    case 'moominmamma':
      return { w: 1.51, h: 2.49 };
    case 'snorkmaiden':
      return { w: 1.52, h: 2.49 };
    case 'hattifatteners':
      return { w: 1.63, h: 2.42 };
    default:
      return { w: 1.54, h: 2.49 };
  }
}

/** 2D Official Storybook Character Cutout (always kept front-facing toward the user) */
function GreetCharacterMesh({
  characterId,
}: {
  characterId: GreetCharacterId;
  toonGrad: THREE.DataTexture;
}) {
  const texture = useTexture(`/images/characters/${characterId}.png?v=3`);
  texture.colorSpace = THREE.SRGBColorSpace;

  const dims = useMemo(() => getGreetCharacterDims(characterId), [characterId]);

  return (
    <group>
      {/* Soft ground shadow underneath the 2D character */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[dims.w * 0.38, 20]} />
        <meshBasicMaterial color="#1f362c" transparent opacity={0.22} />
      </mesh>
      {/* Front-facing 2D character cutout */}
      <mesh position={[0, dims.h / 2, 0]}>
        <planeGeometry args={[dims.w, dims.h]} />
        <meshBasicMaterial
          map={texture}
          alphaTest={0.28}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export function MoominhouseGreet() {
  const { gl, scene, camera } = useThree();
  const locale = usePlayerStore((s) => s.locale);
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const posterTex = useMemo(() => createNoticeBoardPosterTexture(locale), [locale]);
  const schedule = useMemo(() => getDailyGreetSchedule(), []);

  const moominhouse = useMemo(
    () => LANDMARKS.find((l) => l.id === 'moominhouse')!,
    []
  );

  // Wooden Notice Board position right in front-right of Moominhouse
  const boardPos = useMemo(
    () => new THREE.Vector3(moominhouse.x + 5.6, 0, moominhouse.z + 6.4),
    [moominhouse]
  );

  const charGroupRef = useRef<THREE.Group>(null);
  const boardLightRef = useRef<THREE.PointLight>(null);
  const boardBulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const [activeCharId, setActiveCharId] = useState<GreetCharacterId | null>(null);
  const nearbyGreetCharacter = usePlayerStore((s) => s.nearbyGreetCharacter);
  const anyModalOpen = usePlayerStore(
    (s) =>
      s.isCollectionOpen ||
      s.isMapExpanded ||
      s.isNoticeBoardOpen ||
      Boolean(s.activeLandmark) ||
      Boolean(s.cloudConflict)
  );
  const lastCharIdRef = useRef<GreetCharacterId | null>(null);
  const lastNearCharRef = useRef<boolean>(false);
  const lastNearBoardRef = useRef<boolean>(false);
  const lastCheckRef = useRef<number>(0);

  // Listen for photo capture event (from P key or HUD button)
  useEffect(() => {
    const onCapturePhoto = () => {
      const state = usePlayerStore.getState();
      const greetChar = state.nearbyGreetCharacter;
      if (!greetChar) return;

      parkAudio.playShutter();
      state.setCameraFlash(true);
      setTimeout(() => usePlayerStore.getState().setCameraFlash(false), 260);

      // Force a fresh render right before capturing landscape 16:10 photo
      gl.render(scene, camera);
      const srcCanvas = gl.domElement;

      const outW = 640;
      const outH = 400; // Landscape (橫式 16:10)
      const outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      const ctx = outCanvas.getContext('2d');
      if (!ctx) return;

      // Center-crop source WebGL canvas into clean 16:10 landscape frame
      const srcRatio = srcCanvas.width / srcCanvas.height;
      const targetRatio = outW / outH;
      let sx = 0;
      let sy = 0;
      let sw = srcCanvas.width;
      let sh = srcCanvas.height;

      if (srcRatio > targetRatio) {
        sw = srcCanvas.height * targetRatio;
        sx = (srcCanvas.width - sw) / 2;
      } else {
        sh = srcCanvas.width / targetRatio;
        sy = (srcCanvas.height - sh) / 2;
      }

      ctx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

      const dataUrl = outCanvas.toDataURL('image/jpeg', 0.82);
      state.addPhoto({
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        characterId: greetChar.id,
        characterNameZh: greetChar.nameZh,
        takenAt: new Date().toISOString(),
        imageDataUrl: dataUrl,
        borderFlowerId: null,
      });
    };

    window.addEventListener('moomin:capture-photo', onCapturePhoto);
    return () => window.removeEventListener('moomin:capture-photo', onCapturePhoto);
  }, [gl, scene, camera]);

  useFrame(({ clock }) => {
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const greet = evaluateActiveGreet(hour, schedule);
    const tod = evaluateTimeOfDay(hour);

    // Smoothly turn on the notice board eave lantern when dusk/night falls
    const lampPower = THREE.MathUtils.smoothstep(tod.nightFactor, 0.2, 0.78);
    if (boardLightRef.current) {
      boardLightRef.current.intensity = lampPower * 8.0;
    }
    if (boardBulbMatRef.current) {
      boardBulbMatRef.current.emissiveIntensity = 0.08 + lampPower * 2.2;
    }

    const charId = greet ? greet.slot.character.id : null;
    if (charId !== lastCharIdRef.current) {
      lastCharIdRef.current = charId;
      setActiveCharId(charId);
    }

    // Animate character walking out from Moominhouse front door -> greeting spot -> back inside
    if (charGroupRef.current && greet) {
      const doorZ = moominhouse.z + 4.0;
      const greetZ = moominhouse.z + 7.8;
      const curZ = THREE.MathUtils.lerp(doorZ, greetZ, greet.walkProgress);
      const t = clock.getElapsedTime();
      const isWalking = greet.phase !== 'posing';
      const bobY = isWalking
        ? Math.abs(Math.sin(t * 7.5)) * 0.14
        : Math.sin(t * 2.4) * 0.05;

      charGroupRef.current.position.set(moominhouse.x, bobY, curZ);

      // Always keep the 2D character facing directly toward the user's camera
      const angleToCamera = Math.atan2(
        camera.position.x - moominhouse.x,
        camera.position.z - curZ
      );
      charGroupRef.current.rotation.y = angleToCamera;
    }

    // Throttled proximity checks (~10Hz)
    const now = performance.now();
    if (now - lastCheckRef.current > 100) {
      lastCheckRef.current = now;

      const distToBoard = Math.hypot(
        state.x - boardPos.x,
        state.z - boardPos.z
      );
      const nearBoard = distToBoard < 6.5;
      if (nearBoard !== lastNearBoardRef.current) {
        lastNearBoardRef.current = nearBoard;
        state.setNearNoticeBoard(nearBoard);
      }

      const distToChar = Math.hypot(
        state.x - moominhouse.x,
        state.z - (moominhouse.z + 7.8)
      );
      const nearChar = Boolean(greet) && distToChar < 13.5;
      if (
        nearChar !== lastNearCharRef.current ||
        (nearChar && state.nearbyGreetCharacter?.id !== greet?.slot.character.id)
      ) {
        lastNearCharRef.current = nearChar;
        state.setNearbyGreetCharacter(nearChar && greet ? greet.slot.character : null);
      }
    }
  });

  return (
    <group>
      {/* Wooden Notice Board in front of Moominhouse */}
      <group position={[boardPos.x, 0, boardPos.z]} rotation={[0, -0.35, 0]}>
        {/* Two timber legs */}
        <mesh position={[-1.05, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 2.5, 8]} />
          <meshToonMaterial color="#6e4f34" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[1.05, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 2.5, 8]} />
          <meshToonMaterial color="#6e4f34" gradientMap={toonGrad} />
        </mesh>
        {/* Wooden backboard frame */}
        <mesh position={[0, 1.85, 0]} castShadow>
          <boxGeometry args={[2.4, 1.75, 0.16]} />
          <meshToonMaterial color="#876140" gradientMap={toonGrad} />
        </mesh>
        {/* Parchment schedule poster */}
        <mesh position={[0, 1.85, 0.09]}>
          <planeGeometry args={[2.12, 1.5]} />
          <meshStandardMaterial map={posterTex} roughness={0.85} />
        </mesh>
        {/* Cozy pitched timber rain roof over the notice board */}
        <mesh position={[0, 2.9, 0.15]} rotation={[0.45, 0, 0]} castShadow>
          <boxGeometry args={[2.75, 0.12, 0.85]} />
          <meshToonMaterial color="#9e5a42" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 2.9, -0.15]} rotation={[-0.45, 0, 0]} castShadow>
          <boxGeometry args={[2.75, 0.12, 0.85]} />
          <meshToonMaterial color="#9e5a42" gradientMap={toonGrad} />
        </mesh>

        {/* Center Hanging Eave Lantern (automatically lights up the schedule at dusk & night) */}
        <group position={[0, 2.74, 0.36]}>
          {/* Iron stem & vintage lantern cap */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.2, 8]} />
            <meshStandardMaterial color="#2f3235" roughness={0.5} metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.02, 0]} castShadow>
            <coneGeometry args={[0.22, 0.12, 12]} />
            <meshStandardMaterial color="#383d42" roughness={0.5} metalness={0.45} />
          </mesh>
          {/* Glowing warm amber glass bulb */}
          <mesh position={[0, -0.13, 0]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial
              ref={boardBulbMatRef}
              color="#fff6d4"
              emissive="#ffca5c"
              emissiveIntensity={0.08}
              roughness={0.25}
            />
          </mesh>
          {/* Warm downward glow illuminating the notice board at night */}
          <pointLight
            ref={boardLightRef}
            position={[0, -0.26, 0.25]}
            color="#ffd885"
            intensity={0}
            distance={10}
            decay={1.6}
          />
        </group>
      </group>

      {/* Active Meet-and-Greet Character outside Moominhouse */}
      {activeCharId && (
        <group
          ref={charGroupRef}
          position={[moominhouse.x, 0, moominhouse.z + 7.8]}
        >
          <Suspense fallback={null}>
            <GreetCharacterMesh characterId={activeCharId} toonGrad={toonGrad} />
          </Suspense>
          {nearbyGreetCharacter &&
            nearbyGreetCharacter.id === activeCharId &&
            !anyModalOpen &&
            (() => {
              const charDims = getGreetCharacterDims(activeCharId);
              return (
                <Html
                  distanceFactor={10}
                  position={[charDims.w * 0.28, charDims.h + 0.26, 0]}
                  occlude
                  zIndexRange={[8, 0]}
                >
                  <div className="comic-speech-bubble-anchor">
                    <div
                      className="comic-speech-bubble"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="comic-speech-bubble-text">
                        {
                          getCharacterLocalized(
                            locale,
                            nearbyGreetCharacter.id,
                            nearbyGreetCharacter.nameZh
                          ).greeting
                        }
                      </span>
                      <svg
                        className="comic-speech-bubble-tail"
                        viewBox="0 0 34 24"
                        aria-hidden="true"
                      >
                        {/* White mask covering the bubble's bottom border seam */}
                        <path d="M9 -2 L27 -2 L24 5 L10 5 Z" fill="#faf5e8" />
                        {/* Curved comic pointer tail pointing down-left toward the character */}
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
              );
            })()}
        </group>
      )}
    </group>
  );
}
