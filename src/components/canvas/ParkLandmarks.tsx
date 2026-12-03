'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { LANDMARKS, type Landmark } from '@/lib/coordinates';
import { usePlayerStore } from '@/store/usePlayerStore';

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
  const showLabel = dist < 34;

  return (
    <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.35}>
      <group position={[0, height, 0]}>
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial
            color={visited ? '#7db882' : '#f4cf7a'}
            emissive={visited ? '#4c8c58' : '#e0a938'}
            emissiveIntensity={0.55}
            roughness={0.3}
          />
        </mesh>
        {showLabel && (
          <Html center distanceFactor={24} position={[0, 1.3, 0]}>
            <div className="world-label-pill">
              <span className="world-label-dot" style={{ background: landmark.accentColor }} />
              <span>{landmark.nameZh}</span>
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
}

/** 1. Giant Book Archway Entrance */
function BookEntrance({ landmark }: { landmark: Landmark }) {
  const colors = ['#d97b66', '#5b8a72', '#4c7ba6', '#d9a84e'];
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {[-4.2, -1.4, 1.4, 4.2].map((offsetX, i) => (
        <group
          key={i}
          position={[offsetX, 0, Math.abs(offsetX) * 0.25]}
          rotation={[0, offsetX * -0.05, 0]}
        >
          {/* Left & Right book covers forming an open book monument */}
          <mesh position={[-0.65, 2.7, 0]} rotation={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.4, 5.4, 0.25]} />
            <meshStandardMaterial color={colors[i]} roughness={0.78} />
          </mesh>
          <mesh position={[0.65, 2.7, 0]} rotation={[0, -0.35, 0]} castShadow>
            <boxGeometry args={[1.4, 5.4, 0.25]} />
            <meshStandardMaterial color={colors[i]} roughness={0.78} />
          </mesh>
          {/* Cream storybook pages */}
          <mesh position={[0, 2.7, 0.1]} castShadow>
            <boxGeometry args={[1.8, 5.1, 0.32]} />
            <meshStandardMaterial color="#f7f1e1" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <LandmarkBeacon landmark={landmark} height={7.2} />
    </group>
  );
}

/** 2. Iconic Blue Cylindrical Moominhouse */
function Moominhouse({ landmark }: { landmark: Landmark }) {
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Stone base & wooden wrap-around porch */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[4.8, 5.1, 1.1, 20]} />
        <meshStandardMaterial color="#9c8971" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.25, 0]} receiveShadow>
        <cylinderGeometry args={[5.0, 5.0, 0.25, 20]} />
        <meshStandardMaterial color="#b88d61" roughness={0.85} />
      </mesh>

      {/* Main iconic sky-blue cylindrical 3-story body */}
      <mesh position={[0, 6.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.7, 3.85, 10.2, 24]} />
        <meshStandardMaterial color="#4682b4" roughness={0.78} />
      </mesh>

      {/* Terracotta conical storybook roof */}
      <mesh position={[0, 13.6, 0]} castShadow>
        <coneGeometry args={[4.6, 5.0, 24]} />
        <meshStandardMaterial color="#c04b3b" roughness={0.72} />
      </mesh>
      {/* Golden roof finial */}
      <mesh position={[0, 16.5, 0]} castShadow>
        <sphereGeometry args={[0.38, 12, 12]} />
        <meshStandardMaterial color="#e8c35a" metalness={0.4} roughness={0.3} />
      </mesh>

      {/* Front entrance porch canopy & warm wooden door */}
      <mesh position={[0, 2.5, 4.1]} castShadow>
        <boxGeometry args={[1.7, 2.7, 0.4]} />
        <meshStandardMaterial color="#7d4f32" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.3, 4.4]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[2.6, 0.25, 1.8]} />
        <meshStandardMaterial color="#c04b3b" roughness={0.75} />
      </mesh>

      {/* Warm glowing storybook windows around the tower */}
      {[3.8, 6.8, 9.4].map((h, levelIdx) =>
        [0, 1, 2, 3, 4, 5].map((idx) => {
          const angle = (idx / 6) * Math.PI * 2 + levelIdx * 0.4;
          const r = 3.78;
          return (
            <group
              key={`${levelIdx}-${idx}`}
              position={[Math.sin(angle) * r, h, Math.cos(angle) * r]}
              rotation={[0, angle, 0]}
            >
              <mesh>
                <boxGeometry args={[1.05, 1.35, 0.18]} />
                <meshStandardMaterial color="#fdf9ee" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0, 0.06]}>
                <boxGeometry args={[0.78, 1.05, 0.1]} />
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

      <LandmarkBeacon landmark={landmark} height={18.2} />
    </group>
  );
}

/** 3. Bathing Hut on Lakefront Wooden Pier */
function BathingHut({ landmark }: { landmark: Landmark }) {
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Wooden pier deck */}
      <mesh position={[-3.5, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[12, 0.35, 3.6]} />
        <meshStandardMaterial color="#a67d53" roughness={0.9} />
      </mesh>
      {/* Pier support stilts */}
      {[-8, -5, -2, 1].map((px, i) => (
        <group key={i}>
          <mesh position={[px, -0.3, -1.4]}>
            <cylinderGeometry args={[0.16, 0.16, 1.5, 8]} />
            <meshStandardMaterial color="#6e4f34" />
          </mesh>
          <mesh position={[px, -0.3, 1.4]}>
            <cylinderGeometry args={[0.16, 0.16, 1.5, 8]} />
            <meshStandardMaterial color="#6e4f34" />
          </mesh>
        </group>
      ))}
      {/* Bathing hut cabin */}
      <mesh position={[0.4, 2.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 3.5, 3.4]} />
        <meshStandardMaterial color="#e8ddc5" roughness={0.85} />
      </mesh>
      {/* Tall Nordic pointed roof */}
      <mesh position={[0.4, 5.4, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[3.2, 3.2, 4]} />
        <meshStandardMaterial color="#3c6e85" roughness={0.75} />
      </mesh>
      {/* Round porthole window */}
      <mesh position={[-1.55, 2.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.55, 0.55, 0.15, 16]} />
        <meshStandardMaterial color="#fce7a2" emissive="#f5c65b" emissiveIntensity={0.4} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={8.5} />
    </group>
  );
}

/** 4. Emma's Theatre */
function EmmasTheatre({ landmark }: { landmark: Landmark }) {
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Wooden stage platform */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.5, 1.2, 6.2]} />
        <meshStandardMaterial color="#9e744b" roughness={0.88} />
      </mesh>
      {/* Stage backdrop wall */}
      <mesh position={[0, 3.4, -2.5]} castShadow>
        <boxGeometry args={[8.8, 4.6, 0.5]} />
        <meshStandardMaterial color="#f5ead4" roughness={0.85} />
      </mesh>
      {/* Red theatrical curtains */}
      <mesh position={[-3.7, 3.4, 1.6]} castShadow>
        <cylinderGeometry args={[0.6, 0.75, 4.6, 10]} />
        <meshStandardMaterial color="#b83e32" roughness={0.75} />
      </mesh>
      <mesh position={[3.7, 3.4, 1.6]} castShadow>
        <cylinderGeometry args={[0.6, 0.75, 4.6, 10]} />
        <meshStandardMaterial color="#b83e32" roughness={0.75} />
      </mesh>
      {/* Striped storybook canopy dome */}
      <mesh position={[0, 6.6, -0.3]} castShadow>
        <coneGeometry args={[6.4, 2.8, 12]} />
        <meshStandardMaterial color="#c94b3c" roughness={0.72} />
      </mesh>
      {/* Audience benches */}
      {[5.2, 7.2].map((bz, idx) => (
        <mesh key={idx} position={[0, 0.5, bz]} castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.45, 0.75]} />
          <meshStandardMaterial color="#8c623d" roughness={0.9} />
        </mesh>
      ))}
      <LandmarkBeacon landmark={landmark} height={9.5} />
    </group>
  );
}

/** 5. Kokemus Exhibition Facility */
function Kokemus({ landmark }: { landmark: Landmark }) {
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* 3-story Nordic hall */}
      <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[12.5, 8.4, 8.5]} />
        <meshStandardMaterial color="#f2ece0" roughness={0.85} />
      </mesh>
      {/* Sage green accent band */}
      <mesh position={[0, 8.6, 0]} castShadow>
        <boxGeometry args={[13.0, 0.8, 9.0]} />
        <meshStandardMaterial color="#5c7d64" roughness={0.8} />
      </mesh>
      {/* Gallery glass facade */}
      <mesh position={[6.3, 3.6, 0]}>
        <boxGeometry args={[0.15, 5.4, 6.2]} />
        <meshStandardMaterial color="#a6d0e0" roughness={0.2} metalness={0.2} />
      </mesh>
      {/* Rooftop garden trees */}
      {[-3.5, 0, 3.5].map((tx, idx) => (
        <mesh key={idx} position={[tx, 10.2, 0]} castShadow>
          <dodecahedronGeometry args={[1.25, 0]} />
          <meshStandardMaterial color="#54855c" roughness={0.88} />
        </mesh>
      ))}
      <LandmarkBeacon landmark={landmark} height={13.0} />
    </group>
  );
}

/** 6. Little My's Attraction Cottage */
function LittleMyHouse({ landmark }: { landmark: Landmark }) {
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 4.2, 5.0]} />
        <meshStandardMaterial color="#f5e3c6" roughness={0.86} />
      </mesh>
      <mesh position={[0, 5.3, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[5.0, 2.8, 4]} />
        <meshStandardMaterial color="#cf6238" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.35, 2.55]}>
        <boxGeometry args={[1.3, 2.5, 0.15]} />
        <meshStandardMaterial color="#a33929" roughness={0.8} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={8.2} />
    </group>
  );
}

/** 7. Hobgoblin's Zipline Lookout Tower */
function ZiplineTower({ landmark }: { landmark: Landmark }) {
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Four timber pillars */}
      {[
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6],
      ].map(([px, pz], i) => (
        <mesh key={i} position={[px, 5.5, pz]} castShadow>
          <cylinderGeometry args={[0.25, 0.3, 11, 8]} />
          <meshStandardMaterial color="#755234" roughness={0.9} />
        </mesh>
      ))}
      {/* Lookout deck */}
      <mesh position={[0, 10.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.5, 4.4]} />
        <meshStandardMaterial color="#a1774d" roughness={0.85} />
      </mesh>
      {/* Roof canopy */}
      <mesh position={[0, 13.8, 0]} castShadow>
        <coneGeometry args={[3.4, 2.2, 6]} />
        <meshStandardMaterial color="#486e4c" roughness={0.8} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={16.0} />
    </group>
  );
}

/** 8. Lonely Mountain Observatory & Treehouse */
function Observatory({ landmark }: { landmark: Landmark }) {
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Rocky hilltop mound */}
      <mesh position={[0, 1.2, 0]} scale={[7.2, 2.6, 6.2]} receiveShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#8c9684" roughness={0.95} />
      </mesh>
      {/* Stone cylinder tower */}
      <mesh position={[0, 4.6, 0]} castShadow>
        <cylinderGeometry args={[2.8, 3.2, 5.2, 16]} />
        <meshStandardMaterial color="#e5ded0" roughness={0.88} />
      </mesh>
      {/* Observatory dome */}
      <mesh position={[0, 7.2, 0]} castShadow>
        <sphereGeometry args={[2.85, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#5c7d72" roughness={0.6} metalness={0.15} />
      </mesh>
      {/* Telescope peeking out */}
      <mesh position={[1.8, 8.6, 1.4]} rotation={[0.6, 0, -0.5]} castShadow>
        <cylinderGeometry args={[0.3, 0.38, 2.8, 10]} />
        <meshStandardMaterial color="#d4b157" metalness={0.5} roughness={0.35} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={12.0} />
    </group>
  );
}

/** 9. Peninsula Lighthouse with rotating beacon */
function Lighthouse({ landmark }: { landmark: Landmark }) {
  const beamRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (beamRef.current) {
      beamRef.current.rotation.y += delta * 0.9;
    }
  });

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Stone base */}
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.2, 3.6, 1.6, 16]} />
        <meshStandardMaterial color="#9c998e" roughness={0.92} />
      </mesh>
      {/* White tapered tower */}
      <mesh position={[0, 6.6, 0]} castShadow>
        <cylinderGeometry args={[1.8, 2.7, 10.5, 18]} />
        <meshStandardMaterial color="#f7f4ec" roughness={0.8} />
      </mesh>
      {/* Crimson stripe */}
      <mesh position={[0, 7.2, 0]}>
        <cylinderGeometry args={[2.16, 2.34, 2.2, 18]} />
        <meshStandardMaterial color="#c44536" roughness={0.75} />
      </mesh>
      {/* Lantern glass gallery */}
      <mesh position={[0, 12.6, 0]}>
        <cylinderGeometry args={[1.65, 1.65, 1.8, 14]} />
        <meshStandardMaterial
          color="#fff0b3"
          emissive="#f5c647"
          emissiveIntensity={0.85}
        />
      </mesh>
      {/* Rotating warm light beam */}
      <group ref={beamRef} position={[0, 12.6, 0]}>
        <mesh position={[5.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[1.8, 10, 12, 1, true]} />
          <meshBasicMaterial
            color="#ffe99c"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
      {/* Red roof cap */}
      <mesh position={[0, 14.3, 0]} castShadow>
        <coneGeometry args={[2.0, 2.0, 16]} />
        <meshStandardMaterial color="#c44536" roughness={0.72} />
      </mesh>
      <LandmarkBeacon landmark={landmark} height={16.8} />
    </group>
  );
}

/** 10. Snufkin's Conical Green Tent & Campfire */
function SnufkinsTent({ landmark }: { landmark: Landmark }) {
  const flameRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (flameRef.current) {
      const s = 0.9 + Math.sin(clock.getElapsedTime() * 7) * 0.16;
      flameRef.current.scale.set(s, s * 1.15, s);
    }
  });

  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Iconic forest-green conical tent */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <coneGeometry args={[2.7, 4.4, 12]} />
        <meshStandardMaterial color="#3c6e4b" roughness={0.88} />
      </mesh>
      {/* Tent doorway flap */}
      <mesh position={[0, 1.1, 2.0]} rotation={[-0.35, 0, 0]}>
        <coneGeometry args={[0.85, 2.1, 3]} />
        <meshStandardMaterial color="#233d2b" roughness={0.95} />
      </mesh>
      {/* Cozy campfire ring */}
      <group position={[3.2, 0, 2.6]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.75, 0.2, Math.sin(a) * 0.75]}>
              <dodecahedronGeometry args={[0.25, 0]} />
              <meshStandardMaterial color="#7d7c74" roughness={0.95} />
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
  return (
    <group position={[landmark.x, 0, landmark.z]}>
      {/* Grand Nordic dark-timber A-frame Market Hall */}
      <mesh position={[0, 3.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.5, 6.0, 12.0]} />
        <meshStandardMaterial color="#7d593e" roughness={0.88} />
      </mesh>
      {/* Steep pitched roof */}
      <mesh position={[0, 7.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[8.6, 4.0, 4]} />
        <meshStandardMaterial color="#4a3b31" roughness={0.85} />
      </mesh>
      {/* Warm Nordic shopfront windows */}
      {[-3.2, 0, 3.2].map((wz, i) => (
        <mesh key={i} position={[-4.3, 2.2, wz]}>
          <boxGeometry args={[0.15, 2.2, 1.8]} />
          <meshStandardMaterial color="#fce7a2" emissive="#f5c65b" emissiveIntensity={0.45} />
        </mesh>
      ))}
      {/* Lakeside wooden pier extending west into lake */}
      <mesh position={[-12, 0.35, -16]} castShadow receiveShadow>
        <boxGeometry args={[18, 0.35, 4.5]} />
        <meshStandardMaterial color="#a67d53" roughness={0.9} />
      </mesh>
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
