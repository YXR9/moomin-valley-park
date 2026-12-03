'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { LANDMARKS, type Landmark } from '@/lib/coordinates';
import { usePlayerStore } from '@/store/usePlayerStore';
import { evaluateTimeOfDay, getBrowserHour } from '@/lib/timeOfDay';
import {
  getBookGateHeaderTexture,
  getBookGatePanelTexture,
  getInkwellPlaqueTexture,
  getScallopedShingleTexture,
  getStorybookToonGradient,
} from '@/lib/storybookTextures';

function LandmarkBeacon({
  landmark,
  height,
}: {
  landmark: Landmark;
  height: number;
}) {
  const playerX = usePlayerStore((s) => s.x);
  const playerZ = usePlayerStore((s) => s.z);
  const visited = usePlayerStore((s) => s.visitedLandmarks.includes(landmark.id));
  const dist = Math.hypot(playerX - landmark.x, playerZ - landmark.z);
  const showLabel = dist < 38;

  return (
    <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.32}>
      <group position={[0, height, 0]}>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color={visited ? '#7db882' : '#f7d872'}
            emissive={visited ? '#4c8c58' : '#e0a938'}
            emissiveIntensity={0.5}
            roughness={0.35}
          />
        </mesh>
        {showLabel && (
          <Html center distanceFactor={24} position={[0, 1.3, 0]}>
            <div className="world-label-pill">
              <span
                className="world-label-dot"
                style={{ background: landmark.accentColor }}
              />
              <span>{landmark.nameZh}</span>
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
}

/**
 * 1. Giant Storybook Archway Entrance (faithful to Reference Photo 1)
 *    - 4 upright giant hardcover books lined up in a walk-through corridor
 *    - Colored left spine, "MOOMINVALLEY PARK" brass-framed header,
 *      botanical etched panel with Moomin silhouette, and open arch cutout
 *    - Navy-blue "MOOMIN VALLEY PARK" Inkwell monument with Moomin & Little My
 */
function BookEntrance({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const inkwellPlaque = useMemo(() => getInkwellPlaqueTexture(), []);

  const books = useMemo(
    () => [
      {
        z: 5.4,
        x: 0.2,
        spine: '#4b7367',
        cover: '#c8d9cc',
        etch: '#82a392',
        titleColor: '#3a4f46',
      },
      {
        z: 1.6,
        x: -0.35,
        spine: '#9a7b56',
        cover: '#e8dcc6',
        etch: '#d4be98',
        titleColor: '#5c462e',
      },
      {
        z: -2.2,
        x: -0.9,
        spine: '#96727c',
        cover: '#e1ccd2',
        etch: '#c49ca7',
        titleColor: '#593d45',
      },
      {
        z: -6.0,
        x: -1.45,
        spine: '#6b8291',
        cover: '#ccd7de',
        etch: '#9bb0be',
        titleColor: '#3a4d59',
      },
    ],
    []
  );

  const bookTextures = useMemo(
    () =>
      books.map((b, idx) => ({
        header: getBookGateHeaderTexture(b.cover, b.titleColor),
        panel: getBookGatePanelTexture(b.cover, b.etch, idx),
      })),
    [books]
  );

  const umbrellaColors = ['#53a7d8', '#f2c94c', '#e67294', '#72c28b', '#f28c52'];

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* 4 Giant Standing Hardcover Storybook Gates */}
      {books.map((b, idx) => (
        <group key={idx} position={[b.x, 0, b.z]}>
          {/* Left thick book spine */}
          <mesh position={[-2.95, 2.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 5.5, 0.72]} />
            <meshToonMaterial color={b.spine} gradientMap={toonGrad} />
          </mesh>

          {/* Left narrow side pillar of the arch */}
          <mesh position={[-2.15, 2.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 4.5, 0.58]} />
            <meshToonMaterial color={b.cover} gradientMap={toonGrad} />
          </mesh>

          {/* Top "MOOMINVALLEY PARK" header beam */}
          <mesh position={[0.1, 4.92, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.7, 1.16, 0.62]} />
            <meshStandardMaterial
              map={bookTextures[idx].header}
              roughness={0.88}
            />
          </mesh>

          {/* Right wide illustrated storybook panel with Moomin silhouette */}
          <mesh position={[1.75, 2.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.4, 4.5, 0.58]} />
            <meshStandardMaterial
              map={bookTextures[idx].panel}
              roughness={0.9}
            />
          </mesh>

          {/* Sculpted inner cutout arch accent on left edge of walkway */}
          <mesh position={[-1.42, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.24, 4.3, 8]} />
            <meshToonMaterial color={b.etch} gradientMap={toonGrad} />
          </mesh>
        </group>
      ))}

      {/* Navy-Blue Inkwell "MOOMIN VALLEY PARK" Welcome Monument (front right) */}
      <group position={[4.5, 0, 6.2]} rotation={[0, -0.25, 0]}>
        {/* Decorative gravel base */}
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[1.7, 1.85, 0.1, 16]} />
          <meshStandardMaterial color="#ebe6db" roughness={0.95} />
        </mesh>
        {/* Rounded navy-blue ink bottle body */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[2.1, 1.45, 1.05]} />
          <meshToonMaterial color="#1f5380" gradientMap={toonGrad} />
        </mesh>
        {/* Front white plaque */}
        <mesh position={[0, 0.85, 0.54]}>
          <planeGeometry args={[1.65, 1.02]} />
          <meshStandardMaterial map={inkwellPlaque} roughness={0.75} />
        </mesh>
        {/* Bottle neck / cap */}
        <mesh position={[0, 1.72, 0]} castShadow>
          <cylinderGeometry args={[0.68, 0.72, 0.36, 16]} />
          <meshToonMaterial color="#3c73a3" gradientMap={toonGrad} />
        </mesh>
        {/* Cute Moomin figurine sitting on cap */}
        <group position={[0.25, 2.22, 0.05]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.24, 0.32, 6, 12]} />
            <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-0.14, 0.22, 0.18]} castShadow>
            <sphereGeometry args={[0.19, 10, 10]} />
            <meshToonMaterial color="#ffffff" gradientMap={toonGrad} />
          </mesh>
        </group>
        {/* Little My figurine in warm orange dress beside Moomin */}
        <group position={[-0.3, 2.12, 0.08]}>
          <mesh castShadow>
            <coneGeometry args={[0.22, 0.45, 10]} />
            <meshToonMaterial color="#e07c3c" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshToonMaterial color="#fce6d2" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[0, 0.54, 0]} castShadow>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshToonMaterial color="#c95b2b" gradientMap={toonGrad} />
          </mesh>
        </group>
        {/* Festive floral & pastel umbrella arch framing the Inkwell */}
        <mesh position={[0, 1.85, -0.05]} rotation={[0, 0, 0]}>
          <torusGeometry args={[1.45, 0.09, 8, 24, Math.PI]} />
          <meshToonMaterial color="#7bb369" gradientMap={toonGrad} />
        </mesh>
        {umbrellaColors.map((col, i) => {
          const angle = 0.35 + (i / (umbrellaColors.length - 1)) * (Math.PI - 0.7);
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 1.45, 1.85 + Math.sin(angle) * 1.45, 0.08]}
              castShadow
            >
              <sphereGeometry args={[0.15, 8, 8]} />
              <meshToonMaterial color={col} gradientMap={toonGrad} />
            </mesh>
          );
        })}
      </group>

      <LandmarkBeacon landmark={landmark} height={7.6} />
    </group>
  );
}

/**
 * 2. Lakefront Bathing Hut (faithful to Reference Photo 2)
 *    - Long weathered dark-brown wooden bridge with double-slat railings
 *    - Octagonal timber platform on cylindrical pilings with submerged cross-braces
 *    - White-and-orange lifebuoy hanging on the railing
 *    - Octagonal butter-yellow timber cabin with tall multi-pane white windows & iron chimney
 *    - Concave witch-hat scalloped brown shingle spire roof + golden finial orb
 */
function BathingHut({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const shingleTex = useMemo(
    () => getScallopedShingleTexture('#9e6c4a', '#ba8660', '#543521'),
    []
  );

  // Concave witch-hat curved spire roof profile (matching Reference Photo 2)
  const spireRoofGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(2.65, 0.0),
      new THREE.Vector2(1.95, 0.48),
      new THREE.Vector2(1.25, 1.18),
      new THREE.Vector2(0.68, 2.05),
      new THREE.Vector2(0.28, 3.05),
      new THREE.Vector2(0.06, 3.95),
    ];
    return new THREE.LatheGeometry(pts, 16);
  }, []);

  const pilingPositions: Array<[number, number]> = [
    [-2.8, -2.1],
    [0, -3.1],
    [2.8, -2.1],
    [3.1, 0.6],
    [1.8, 2.8],
    [-1.8, 2.8],
    [-3.1, 0.6],
    [-6.5, -1.35],
    [-6.5, 1.35],
    [-10.5, -1.35],
    [-10.5, 1.35],
    [-14.5, -1.35],
    [-14.5, 1.35],
  ];

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Long weathered timber pier bridge leading from shore (-X) to the octagonal deck */}
      <mesh position={[-8.8, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[13.2, 0.28, 3.1]} />
        <meshToonMaterial color="#755f49" gradientMap={toonGrad} />
      </mesh>

      {/* Bridge side railings (double horizontal wooden slats + vertical posts) */}
      {[-1.45, 1.45].map((rz, sideIdx) => (
        <group key={sideIdx}>
          {/* Top & middle rails */}
          <mesh position={[-8.8, 1.92, rz]} castShadow>
            <boxGeometry args={[12.8, 0.14, 0.12]} />
            <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
          </mesh>
          <mesh position={[-8.8, 1.48, rz]} castShadow>
            <boxGeometry args={[12.8, 0.12, 0.1]} />
            <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
          </mesh>
          {/* Semi-transparent safety mesh net */}
          <mesh position={[-8.8, 1.4, rz]}>
            <boxGeometry args={[12.6, 0.92, 0.03]} />
            <meshStandardMaterial
              color="#d8d2c3"
              transparent
              opacity={0.28}
              roughness={0.9}
            />
          </mesh>
          {/* Vertical railing posts */}
          {[-14.8, -12.4, -10.0, -7.6, -5.2, -2.8].map((px, pi) => (
            <mesh key={pi} position={[px, 1.45, rz]} castShadow>
              <boxGeometry args={[0.16, 1.15, 0.16]} />
              <meshToonMaterial color="#5e4a37" gradientMap={toonGrad} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Octagonal Wooden Deck Platform */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.55, 3.65, 0.34, 8]} />
        <meshToonMaterial color="#755f49" gradientMap={toonGrad} />
      </mesh>

      {/* Octagonal Deck Railings (7 sides open toward the west bridge) */}
      {[0, 1, 2, 3, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 3.25;
        return (
          <group
            key={i}
            position={[Math.cos(angle) * r, 1.45, Math.sin(angle) * r]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          >
            <mesh position={[0, 0.42, 0]} castShadow>
              <boxGeometry args={[2.55, 0.14, 0.12]} />
              <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
            </mesh>
            <mesh position={[0, 0.0, 0]} castShadow>
              <boxGeometry args={[2.55, 0.12, 0.1]} />
              <meshToonMaterial color="#68533e" gradientMap={toonGrad} />
            </mesh>
            <mesh position={[-1.22, 0, 0]} castShadow>
              <boxGeometry args={[0.16, 1.12, 0.16]} />
              <meshToonMaterial color="#5e4a37" gradientMap={toonGrad} />
            </mesh>
          </group>
        );
      })}

      {/* White-and-orange Lifebuoy Ring hanging on the deck railing (Reference Photo 2 detail!) */}
      <group position={[-2.45, 1.42, 1.75]} rotation={[0, 0.55, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.34, 0.11, 10, 20]} />
          <meshToonMaterial color="#faf7f0" gradientMap={toonGrad} />
        </mesh>
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[0.16, 0.14, 0.24]} />
            <meshToonMaterial color="#d4593c" gradientMap={toonGrad} />
          </mesh>
        ))}
      </group>

      {/* Cylindrical Timber Pilings & Cross-Bracing down into the lake */}
      {pilingPositions.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, -0.35, pz]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 2.4, 10]} />
          <meshToonMaterial color="#5e4b3a" gradientMap={toonGrad} />
        </mesh>
      ))}
      {/* Horizontal cross-brace beams just above water */}
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[5.8, 0.16, 0.18]} />
        <meshToonMaterial color="#574535" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[0.18, 0.16, 5.8]} />
        <meshToonMaterial color="#574535" gradientMap={toonGrad} />
      </mesh>

      {/* Octagonal Warm Butter-Yellow Wooden Cabin */}
      <mesh position={[0, 2.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.65, 1.65, 3.05, 8]} />
        <meshToonMaterial color="#e6ca75" gradientMap={toonGrad} />
      </mesh>

      {/* Tall White-Mullioned Multi-Pane Windows around the octagonal walls */}
      {[0, 1, 2, 4, 5, 6, 7].map((i) => {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const r = 1.56;
        return (
          <group
            key={i}
            position={[Math.cos(angle) * r, 2.55, Math.sin(angle) * r]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          >
            {/* White wooden outer frame */}
            <mesh>
              <boxGeometry args={[0.88, 1.95, 0.12]} />
              <meshToonMaterial color="#faf6eb" gradientMap={toonGrad} />
            </mesh>
            {/* Dark cozy interior window pane */}
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[0.7, 1.75, 0.05]} />
              <meshStandardMaterial
                color="#334c57"
                emissive="#f0c975"
                emissiveIntensity={0.25}
                roughness={0.3}
              />
            </mesh>
            {/* White window mullions (vertical + 3 horizontal bars) */}
            <mesh position={[0, 0, 0.08]}>
              <boxGeometry args={[0.05, 1.75, 0.04]} />
              <meshToonMaterial color="#faf6eb" gradientMap={toonGrad} />
            </mesh>
            {[-0.45, 0, 0.45].map((my, mi) => (
              <mesh key={mi} position={[0, my, 0.08]}>
                <boxGeometry args={[0.72, 0.05, 0.04]} />
                <meshToonMaterial color="#faf6eb" gradientMap={toonGrad} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Rustic Wooden Door facing the west bridge */}
      <mesh position={[-1.56, 2.25, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[0.92, 2.35, 0.14]} />
        <meshToonMaterial color="#b08b57" gradientMap={toonGrad} />
      </mesh>

      {/* Dark Iron Chimney Pipe projecting out the right side */}
      <group position={[1.55, 3.65, 0.2]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 1.1, 8]} />
          <meshStandardMaterial color="#3c3c3c" roughness={0.6} />
        </mesh>
        <mesh position={[0.52, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.78, 8]} />
          <meshStandardMaterial color="#3c3c3c" roughness={0.6} />
        </mesh>
        <mesh position={[0.52, 0.78, 0]} castShadow>
          <coneGeometry args={[0.2, 0.16, 8]} />
          <meshStandardMaterial color="#3c3c3c" roughness={0.6} />
        </mesh>
      </group>

      {/* Concave Witch-Hat Scalloped Terracotta-Brown Shingle Spire Roof */}
      <mesh
        geometry={spireRoofGeo}
        position={[0, 4.02, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={shingleTex} roughness={0.85} />
      </mesh>

      {/* Golden Orb & Needle Finial at the spire tip */}
      <mesh position={[0, 8.15, 0]} castShadow>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#e0b84c" metalness={0.45} roughness={0.3} />
      </mesh>
      <mesh position={[0, 8.65, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.04, 0.9, 8]} />
        <meshStandardMaterial color="#e0b84c" metalness={0.45} roughness={0.3} />
      </mesh>

      <LandmarkBeacon landmark={landmark} height={10.2} />
    </group>
  );
}

/** 3. Storybook Moominhouse (styled to match Reference Photo 6) */
function Moominhouse({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const roofTex = useMemo(
    () => getScallopedShingleTexture('#c75540', '#db6e56', '#7a2e20'),
    []
  );

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[4.8, 5.1, 1.1, 20]} />
        <meshToonMaterial color="#a89885" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 1.25, 0]} receiveShadow>
        <cylinderGeometry args={[5.0, 5.0, 0.25, 20]} />
        <meshToonMaterial color="#d4b08c" gradientMap={toonGrad} />
      </mesh>

      {/* Iconic Nordic Slate-Indigo cylindrical 3-story tower */}
      <mesh position={[0, 6.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.65, 3.85, 10.2, 24]} />
        <meshToonMaterial color="#4a638f" gradientMap={toonGrad} />
      </mesh>

      {/* Scalloped Terracotta Storybook Conical Roof */}
      <mesh position={[0, 13.7, 0]} castShadow>
        <coneGeometry args={[4.6, 5.2, 24]} />
        <meshStandardMaterial map={roofTex} roughness={0.85} />
      </mesh>
      {/* Spire Finial */}
      <mesh position={[0, 16.7, 0]} castShadow>
        <sphereGeometry args={[0.32, 12, 12]} />
        <meshStandardMaterial color="#e8c35a" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, 17.5, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 1.4, 8]} />
        <meshStandardMaterial color="#5c4738" />
      </mesh>

      {/* Front Door & Canopy */}
      <mesh position={[0, 2.5, 4.05]} castShadow>
        <boxGeometry args={[1.7, 2.7, 0.4]} />
        <meshToonMaterial color="#7d4f32" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 4.3, 4.35]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[2.6, 0.25, 1.8]} />
        <meshToonMaterial color="#c75540" gradientMap={toonGrad} />
      </mesh>

      {/* Crisp White Storybook Windows */}
      {[3.8, 6.8, 9.4].map((h, levelIdx) =>
        [0, 1, 2, 3, 4, 5].map((idx) => {
          const angle = (idx / 6) * Math.PI * 2 + levelIdx * 0.4;
          const r = 3.76;
          return (
            <group
              key={`${levelIdx}-${idx}`}
              position={[Math.sin(angle) * r, h, Math.cos(angle) * r]}
              rotation={[0, angle, 0]}
            >
              <mesh>
                <boxGeometry args={[1.08, 1.38, 0.18]} />
                <meshToonMaterial color="#fdf9ee" gradientMap={toonGrad} />
              </mesh>
              <mesh position={[0, 0, 0.06]}>
                <boxGeometry args={[0.78, 1.08, 0.1]} />
                <meshStandardMaterial
                  color="#fce7a2"
                  emissive="#f5c65b"
                  emissiveIntensity={0.45}
                />
              </mesh>
            </group>
          );
        })
      )}

      <LandmarkBeacon landmark={landmark} height={19.0} />
    </group>
  );
}

/** 4. Emma's Theatre */
function EmmasTheatre({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.5, 1.2, 6.2]} />
        <meshToonMaterial color="#a8805a" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 3.4, -2.5]} castShadow>
        <boxGeometry args={[8.8, 4.6, 0.5]} />
        <meshToonMaterial color="#faf2e1" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[-3.7, 3.4, 1.6]} castShadow>
        <cylinderGeometry args={[0.6, 0.75, 4.6, 10]} />
        <meshToonMaterial color="#c44b3d" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[3.7, 3.4, 1.6]} castShadow>
        <cylinderGeometry args={[0.6, 0.75, 4.6, 10]} />
        <meshToonMaterial color="#c44b3d" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 6.6, -0.3]} castShadow>
        <coneGeometry args={[6.4, 2.8, 12]} />
        <meshToonMaterial color="#d45546" gradientMap={toonGrad} />
      </mesh>
      {[5.2, 7.2].map((bz, idx) => (
        <mesh key={idx} position={[0, 0.5, bz]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.45, 0.75]} />
          <meshToonMaterial color="#966c47" gradientMap={toonGrad} />
        </mesh>
      ))}
      <LandmarkBeacon landmark={landmark} height={9.5} />
    </group>
  );
}

/** 5. Kokemus Exhibition Facility */
function Kokemus({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.0, 8.4, 8.2]} />
        <meshToonMaterial color="#f5efe4" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 8.6, 0]} castShadow>
        <boxGeometry args={[12.5, 0.8, 8.7]} />
        <meshToonMaterial color="#678a74" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[6.05, 3.6, 0]}>
        <boxGeometry args={[0.15, 5.4, 6.0]} />
        <meshStandardMaterial color="#b3d9e8" roughness={0.25} />
      </mesh>
      {[-3.4, 0, 3.4].map((tx, idx) => (
        <mesh key={idx} position={[tx, 10.1, 0]} castShadow>
          <dodecahedronGeometry args={[1.25, 0]} />
          <meshToonMaterial color="#7da87e" gradientMap={toonGrad} />
        </mesh>
      ))}
      <LandmarkBeacon landmark={landmark} height={13.0} />
    </group>
  );
}

/** 6. Little My's Attraction Cottage */
function LittleMyHouse({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 4.2, 4.8]} />
        <meshToonMaterial color="#fae9cc" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 5.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[4.8, 2.8, 4]} />
        <meshToonMaterial color="#d96b43" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 1.35, 2.45]}>
        <boxGeometry args={[1.3, 2.5, 0.15]} />
        <meshToonMaterial color="#a83d2d" gradientMap={toonGrad} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={8.2} />
    </group>
  );
}

/** 7. Hobgoblin's Zipline Lookout Tower */
function ZiplineTower({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {[
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 5.5, pz]} castShadow>
          <cylinderGeometry args={[0.25, 0.3, 11, 8]} />
          <meshToonMaterial color="#7d5c3e" gradientMap={toonGrad} />
        </mesh>
      ))}
      <mesh position={[0, 10.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.5, 4.4]} />
        <meshToonMaterial color="#b3885d" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 13.8, 0]} castShadow>
        <coneGeometry args={[3.4, 2.2, 6]} />
        <meshToonMaterial color="#5c856d" gradientMap={toonGrad} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={16.0} />
    </group>
  );
}

/** 8. Lonely Mountain Observatory & Treehouse */
function Observatory({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 1.2, 0]} scale={[7.2, 2.6, 6.2]} receiveShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshToonMaterial color="#a4ada6" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 4.6, 0]} castShadow>
        <cylinderGeometry args={[2.8, 3.2, 5.2, 16]} />
        <meshToonMaterial color="#f2ece0" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 7.2, 0]} castShadow>
        <sphereGeometry args={[2.85, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshToonMaterial color="#6d9186" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[1.8, 8.6, 1.4]} rotation={[0.6, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.3, 0.38, 2.8, 10]} />
        <meshStandardMaterial color="#e0be62" metalness={0.45} roughness={0.35} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={12.0} />
    </group>
  );
}

/** 9. Peninsula Lighthouse */
function Lighthouse({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const beamRef = useRef<THREE.Group>(null);
  const beamMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const lanternMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    if (beamRef.current) {
      beamRef.current.rotation.y += delta * 0.9;
    }
    const state = usePlayerStore.getState();
    const hour = state.timeMode === 'manual' ? state.manualHour : getBrowserHour();
    const tod = evaluateTimeOfDay(hour);
    if (beamMatRef.current) {
      beamMatRef.current.opacity = 0.12 + tod.nightFactor * 0.34;
    }
    if (lanternMatRef.current) {
      lanternMatRef.current.emissiveIntensity = 0.55 + tod.windowEmissive * 0.9;
    }
  });

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.2, 3.6, 1.6, 16]} />
        <meshToonMaterial color="#aba89e" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 6.6, 0]} castShadow>
        <cylinderGeometry args={[1.8, 2.7, 10.5, 18]} />
        <meshToonMaterial color="#faf6ee" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 7.2, 0]}>
        <cylinderGeometry args={[2.16, 2.34, 2.2, 18]} />
        <meshToonMaterial color="#cf5242" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 12.6, 0]}>
        <cylinderGeometry args={[1.65, 1.65, 1.8, 14]} />
        <meshStandardMaterial
          ref={lanternMatRef}
          color="#fff0b3"
          emissive="#f5c647"
          emissiveIntensity={0.85}
        />
      </mesh>
      <group ref={beamRef} position={[0, 12.6, 0]}>
        <mesh position={[5.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[1.8, 10, 12, 1, true]} />
          <meshBasicMaterial
            ref={beamMatRef}
            color="#ffe99c"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
      <mesh position={[0, 14.3, 0]} castShadow>
        <coneGeometry args={[2.0, 2.0, 16]} />
        <meshToonMaterial color="#cf5242" gradientMap={toonGrad} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={16.8} />
    </group>
  );
}

/** 10. Snufkin's Conical Green Tent & Campfire */
function SnufkinsTent({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  const flameRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (flameRef.current) {
      const s = 0.9 + Math.sin(clock.getElapsedTime() * 7) * 0.16;
      flameRef.current.scale.set(s, s * 1.15, s);
    }
  });

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <coneGeometry args={[2.7, 4.4, 12]} />
        <meshToonMaterial color="#4c7d5e" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 1.1, 2.0]} rotation={[-0.35, 0, 0]}>
        <coneGeometry args={[0.85, 2.1, 3]} />
        <meshToonMaterial color="#2a4533" gradientMap={toonGrad} />
      </mesh>
      <group position={[3.2, 0, 2.6]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.75, 0.2, Math.sin(a) * 0.75]}>
              <dodecahedronGeometry args={[0.25, 0]} />
              <meshToonMaterial color="#8c8a82" gradientMap={toonGrad} />
            </mesh>
          );
        })}
        <mesh ref={flameRef} position={[0, 0.55, 0]}>
          <coneGeometry args={[0.38, 0.95, 7]} />
          <meshStandardMaterial
            color="#ff9933"
            emissive="#ff6600"
            emissiveIntensity={1.1}
          />
        </mesh>
        <pointLight position={[0, 1.2, 0]} color="#ff9d42" intensity={4} distance={10} />
      </group>
      <LandmarkBeacon landmark={landmark} height={6.2} />
    </group>
  );
}

/** 11. Metsä Village Market Hall & Lakeside Pier */
function MetsaVillage({ landmark }: { landmark: Landmark }) {
  const toonGrad = useMemo(() => getStorybookToonGradient(), []);
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 3.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 6.0, 12.0]} />
        <meshToonMaterial color="#8c674a" gradientMap={toonGrad} />
      </mesh>
      <mesh position={[0, 7.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[8.6, 4.0, 4]} />
        <meshToonMaterial color="#57473c" gradientMap={toonGrad} />
      </mesh>
      {[-3.2, 0, 3.2].map((wz, i) => (
        <mesh key={i} position={[-4.3, 2.2, wz]}>
          <boxGeometry args={[0.15, 2.2, 1.8]} />
          <meshStandardMaterial
            color="#fce7a2"
            emissive="#f5c65b"
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}
      <LandmarkBeacon landmark={landmark} height={11.5} />
    </group>
  );
}

export function ParkLandmarks() {
  return (
    <group>
      {LANDMARKS.map((lm) => {
        switch (lm.id) {
          case 'park-entrance':
            return <BookEntrance key={lm.id} landmark={lm} />;
          case 'moominhouse':
            return <Moominhouse key={lm.id} landmark={lm} />;
          case 'bathing-hut':
            return <BathingHut key={lm.id} landmark={lm} />;
          case 'emmas-theatre':
            return <EmmasTheatre key={lm.id} landmark={lm} />;
          case 'kokemus':
            return <Kokemus key={lm.id} landmark={lm} />;
          case 'little-my-attraction':
            return <LittleMyHouse key={lm.id} landmark={lm} />;
          case 'hobgoblin-zipline':
            return <ZiplineTower key={lm.id} landmark={lm} />;
          case 'observatory':
            return <Observatory key={lm.id} landmark={lm} />;
          case 'lighthouse':
            return <Lighthouse key={lm.id} landmark={lm} />;
          case 'snufkins-tent':
            return <SnufkinsTent key={lm.id} landmark={lm} />;
          case 'metsa-village':
            return <MetsaVillage key={lm.id} landmark={lm} />;
          default:
            return null;
        }
      })}
    </group>
  );
}
