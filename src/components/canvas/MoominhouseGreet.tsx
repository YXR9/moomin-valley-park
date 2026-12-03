'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { LANDMARKS } from '@/lib/coordinates';
import {
  evaluateActiveGreet,
  getDailyGreetSchedule,
  type GreetCharacterId,
} from '@/lib/greetSchedule';
import { getBrowserHour } from '@/lib/timeOfDay';
import { getStorybookToonGradient } from '@/lib/storybookTextures';
import { parkAudio } from '@/lib/audio';
import { usePlayerStore } from '@/store/usePlayerStore';

function createNoticeBoardPosterTexture(): THREE.CanvasTexture {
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
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('每日見面會班表 09:00 - 17:00', 256, 102);

    ctx.strokeStyle = '#c4a878';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, 122);
    ctx.lineTo(466, 122);
    ctx.stroke();

    const schedule = getDailyGreetSchedule();
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'left';
    schedule.forEach((slot, i) => {
      const col = i < 5 ? 0 : 1;
      const row = i < 5 ? i : i - 5;
      const x = col === 0 ? 44 : 268;
      const y = 160 + row * 40;
      ctx.fillStyle = slot.character.id === 'moomintroll' ? '#2d6ea3' : '#3a4a42';
      ctx.fillText(
        `${String(slot.hour).padStart(2, '0')}:00  ${slot.character.nameZh}`,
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

/** 3D Storybook Figures for the 6 Meet-and-Greet Characters */
function GreetCharacterMesh({
  characterId,
  toonGrad,
}: {
  characterId: GreetCharacterId;
  toonGrad: THREE.DataTexture;
}) {
  // Hattifatteners: glowing trio
  if (characterId === 'hattifatteners') {
    return (
      <group>
        {[
          { x: -0.58, s: 0.88, z: 0.1 },
          { x: 0, s: 1.05, z: -0.05 },
          { x: 0.58, s: 0.9, z: 0.12 },
        ].map((h, i) => (
          <group key={i} position={[h.x, 0, h.z]} scale={h.s}>
            <mesh position={[0, 0.85, 0]} castShadow>
              <capsuleGeometry args={[0.24, 1.05, 8, 12]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#dff0ff"
                emissiveIntensity={0.45}
                roughness={0.6}
              />
            </mesh>
            {/* Eyes */}
            <mesh position={[-0.08, 1.24, 0.21]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshBasicMaterial color="#1f2a33" />
            </mesh>
            <mesh position={[0.08, 1.24, 0.21]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshBasicMaterial color="#1f2a33" />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // Little My: petite red dress + orange onion-bun hair
  if (characterId === 'little-my') {
    return (
      <group scale={0.85}>
        {/* Red triangular dress */}
        <mesh position={[0, 0.62, 0]} castShadow>
          <coneGeometry args={[0.52, 1.05, 14]} />
          <meshToonMaterial color="#d44b38" gradientMap={toonGrad} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.28, 0]} castShadow>
          <sphereGeometry args={[0.34, 14, 14]} />
          <meshToonMaterial color="#fde8d4" gradientMap={toonGrad} />
        </mesh>
        {/* Iconic orange hair & onion bun */}
        <mesh position={[0, 1.62, -0.02]} castShadow>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshToonMaterial color="#c95b2b" gradientMap={toonGrad} />
        </mesh>
        <mesh position={[0, 1.85, -0.02]} castShadow>
          <coneGeometry args={[0.14, 0.28, 10]} />
          <meshToonMaterial color="#c95b2b" gradientMap={toonGrad} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.11, 1.32, 0.3]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#1e2421" />
        </mesh>
        <mesh position={[0.11, 1.32, 0.3]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#1e2421" />
        </mesh>
      </group>
    );
  }

  // Moomin family silhouette (Moomintroll, Snorkmaiden, Moominpappa, Moominmamma)
  const isPappa = characterId === 'moominpappa';
  const isMamma = characterId === 'moominmamma';
  const isSnork = characterId === 'snorkmaiden';

  return (
    <group>
      {/* Plump white Moomin body */}
      <mesh position={[0, 0.85, 0]} scale={[1.05, 1.15, 0.95]} castShadow>
        <sphereGeometry args={[0.58, 16, 14]} />
        <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
      </mesh>
      {/* Head & iconic rounded snout */}
      <mesh position={[0, 1.62, 0.04]} castShadow>
        <sphereGeometry args={[0.42, 16, 14]} />
        <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 1.54, 0.42]} scale={[0.92, 0.78, 1.15]} castShadow>
        <sphereGeometry args={[0.34, 14, 12]} />
        <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
      </mesh>
      {/* Pointed ears */}
      <mesh position={[-0.22, 2.04, -0.02]} rotation={[0, 0, 0.18]} castShadow>
        <coneGeometry args={[0.11, 0.34, 8]} />
        <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0.22, 2.04, -0.02]} rotation={[0, 0, -0.18]} castShadow>
        <coneGeometry args={[0.11, 0.34, 8]} />
        <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.14, 1.72, 0.38]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color="#1a2429" />
      </mesh>
      <mesh position={[0.14, 1.72, 0.38]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color="#1a2429" />
      </mesh>
      {/* Little arms */}
      <mesh position={[-0.56, 1.02, 0.18]} rotation={[0.4, 0, 0.65]} castShadow>
        <capsuleGeometry args={[0.11, 0.34, 6, 8]} />
        <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0.56, 1.02, 0.18]} rotation={[0.4, 0, -0.65]} castShadow>
        <capsuleGeometry args={[0.11, 0.34, 6, 8]} />
        <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
      </mesh>

      {/* Moominpappa: iconic black top hat & walking cane */}
      {isPappa && (
        <group>
          <mesh position={[0, 2.12, 0.02]} castShadow>
            <cylinderGeometry args={[0.46, 0.46, 0.08, 16]} />
            <meshToonMaterial color="#21262c" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 2.52, 0.02]} castShadow>
            <cylinderGeometry args={[0.3, 0.28, 0.72, 16]} />
            <meshToonMaterial color="#21262c" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0.68, 0.65, 0.32]} rotation={[0.08, 0, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 1.3, 8]} />
            <meshToonMaterial color="#4a3728" gradientMap={toonGrad} />
          </mesh>
        </group>
      )}

      {/* Moominmamma: striped red-white apron & black handbag */}
      {isMamma && (
        <group>
          <mesh position={[0, 0.78, 0.46]} castShadow>
            <boxGeometry args={[0.72, 0.78, 0.18]} />
            <meshToonMaterial color="#cf5242" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0.66, 0.72, 0.26]} castShadow>
            <boxGeometry args={[0.24, 0.32, 0.14]} />
            <meshToonMaterial color="#1f2428" gradientMap={toonGrad} />
          </mesh>
        </group>
      )}

      {/* Snorkmaiden: golden forehead bangs & golden anklet */}
      {isSnork && (
        <group>
          <mesh position={[0, 1.96, 0.32]} rotation={[0.3, 0, 0]} castShadow>
            <coneGeometry args={[0.22, 0.32, 8]} />
            <meshToonMaterial color="#f5d259" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-0.25, 0.18, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.16, 0.035, 8, 16]} />
            <meshStandardMaterial color="#f5c942" metalness={0.5} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function MoominhouseGreet() {
  const { gl, scene, camera } = useThree();
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const posterTex = useMemo(() => createNoticeBoardPosterTexture(), []);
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
  const [activeCharId, setActiveCharId] = useState<GreetCharacterId | null>(null);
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

      if (greet.phase === 'walking-in') {
        charGroupRef.current.rotation.y = Math.PI; // Facing back toward front door
      } else if (greet.phase === 'walking-out') {
        charGroupRef.current.rotation.y = 0; // Walking forward out of house
      } else {
        // Gently face toward the player for photos
        const angleToPlayer = Math.atan2(
          state.x - moominhouse.x,
          state.z - curZ
        );
        charGroupRef.current.rotation.y = angleToPlayer;
      }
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
        {/* Parchment schedule poster (front & back) */}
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
      </group>

      {/* Active Meet-and-Greet Character outside Moominhouse */}
      {activeCharId && (
        <group
          ref={charGroupRef}
          position={[moominhouse.x, 0, moominhouse.z + 7.8]}
        >
          <GreetCharacterMesh characterId={activeCharId} toonGrad={toonGrad} />
          <Html center distanceFactor={16} position={[0, 2.85, 0]}>
            <div className="world-label-pill greet-bubble">
              <span>✨ 正在見面會合照中</span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}
