import {
  LAKE_ELLIPSES,
  LANDMARKS,
  PLAYABLE_BOUNDS,
  WALKABLE_PIERS,
  WESTERN_SEA_SHORE_X,
} from '@/lib/coordinates';

export interface CircleObstacle {
  x: number;
  z: number;
  r: number;
}

export interface BoxObstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface RiverSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  halfWidth: number;
}

// Dynamic obstacle groups registered by ParkTerrainAndForest, StorybookFlora, and ParkLandmarks
const dynamicGroups = new Map<string, CircleObstacle[]>();
let cachedDynamicList: CircleObstacle[] = [];
let obstaclesVersion = 0;

export function registerObstacleGroup(
  groupId: string,
  obstacles: CircleObstacle[]
): void {
  dynamicGroups.set(groupId, obstacles);
  const merged: CircleObstacle[] = [];
  for (const list of dynamicGroups.values()) {
    for (let i = 0; i < list.length; i++) {
      merged.push(list[i]);
    }
  }
  cachedDynamicList = merged;
  obstaclesVersion++;
}

export function getObstaclesVersion(): number {
  return obstaclesVersion;
}

// Static rectangular obstacles (wide buildings + all piers/docks that roaming characters must stay off)
const STATIC_BOXES: BoxObstacle[] = (() => {
  const boxes: BoxObstacle[] = [];

  // Keep roaming characters completely OFF all wooden piers & boat docks
  for (const pier of WALKABLE_PIERS) {
    boxes.push({
      minX: pier.minX - 1.2,
      maxX: pier.maxX + 1.2,
      minZ: pier.minZ - 1.2,
      maxZ: pier.maxZ + 1.2,
    });
  }

  // Kokemus Exhibition Facility wide rectangular footprint (14.8m x 9.8m + front terrace)
  const kokemus = LANDMARKS.find((l) => l.id === 'kokemus');
  if (kokemus) {
    boxes.push({
      minX: kokemus.x - 8.4,
      maxX: kokemus.x + 8.4,
      minZ: kokemus.z - 5.8,
      maxZ: kokemus.z + 6.4,
    });
  }

  // Welcome Gate 4 giant book arches + inkwell monument
  const entrance = LANDMARKS.find((l) => l.id === 'park-entrance');
  if (entrance) {
    boxes.push({
      minX: entrance.x - 7.5,
      maxX: entrance.x + 9.0,
      minZ: entrance.z - 5.0,
      maxZ: entrance.z + 5.0,
    });
  }

  // Metsä Village Market Hall wide facade
  const metsa = LANDMARKS.find((l) => l.id === 'metsa-village');
  if (metsa) {
    boxes.push({
      minX: metsa.x - 9.0,
      maxX: metsa.x + 9.0,
      minZ: metsa.z - 6.5,
      maxZ: metsa.z + 6.5,
    });
  }

  return boxes;
})();

// Static river & stream corridors (Moominhouse front river + Snufkin mountain stream)
const RIVER_SEGMENTS: RiverSegment[] = (() => {
  const segs: RiverSegment[] = [];
  const mh = LANDMARKS.find((l) => l.id === 'moominhouse');
  if (mh) {
    const bx = mh.x;
    const bz = mh.z + 12.8;
    const pts: Array<[number, number]> = [
      [bx - 32.0, bz - 4.6],
      [bx - 24.5, bz - 2.6],
      [bx - 15.5, bz - 0.6],
      [bx - 6.5, bz + 0.1],
      [bx, bz],
      [bx + 10, bz - 0.5],
      [bx + 23, bz - 2.2],
      [bx + 36, bz - 6.2],
      [bx + 50, bz - 12.6],
      [bx + 62, bz - 17.8],
      [bx + 70, bz - 20.6],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      segs.push({
        x1: pts[i][0],
        z1: pts[i][1],
        x2: pts[i + 1][0],
        z2: pts[i + 1][1],
        halfWidth: 3.1,
      });
    }
  }

  // Snufkin's tent mountain stream corridor
  const snufkin = LANDMARKS.find((l) => l.id === 'snufkins-tent');
  if (snufkin) {
    segs.push(
      {
        x1: snufkin.x - 14,
        z1: snufkin.z - 12,
        x2: snufkin.x - 2,
        z2: snufkin.z + 4,
        halfWidth: 2.8,
      },
      {
        x1: snufkin.x - 2,
        z1: snufkin.z + 4,
        x2: snufkin.x + 12,
        z2: snufkin.z + 18,
        halfWidth: 2.8,
      }
    );
  }

  return segs;
})();

function distToSegment(
  px: number,
  pz: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number
): { dist: number; cx: number; cz: number } {
  const vx = x2 - x1;
  const vz = z2 - z1;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) {
    return { dist: Math.hypot(px - x1, pz - z1), cx: x1, cz: z1 };
  }
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (pz - z1) * vz) / lenSq));
  const cx = x1 + t * vx;
  const cz = z1 + t * vz;
  return { dist: Math.hypot(px - cx, pz - cz), cx, cz };
}

/** True if point lies inside Lake Miyazawa (ignoring piers) or Western Sea water */
function isPointInWaterForRoaming(x: number, z: number, margin: number): boolean {
  // Keep inland from Western Sea shore (roaming characters stay on mainland)
  if (x < WESTERN_SEA_SHORE_X + margin + 1.8) return true;
  // Keep clear of Eastern Lonely Mountain steep cliff edge
  if (x > 103 - margin) return true;
  if (
    x < PLAYABLE_BOUNDS.minX + 2 ||
    x > PLAYABLE_BOUNDS.maxX - 2 ||
    z < PLAYABLE_BOUNDS.minZ + 3 ||
    z > PLAYABLE_BOUNDS.maxZ - 3
  ) {
    return true;
  }

  for (const e of LAKE_ELLIPSES) {
    const dx = (x - e.x) / (e.rx + margin + 1.4);
    const dz = (z - e.z) / (e.rz + margin + 1.4);
    if (dx * dx + dz * dz < 1) return true;
  }

  for (const seg of RIVER_SEGMENTS) {
    const { dist } = distToSegment(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
    if (dist < seg.halfWidth + margin) return true;
  }

  return false;
}

/** Returns true if (x, z) overlaps ANY building, pier, water/river, tree, stone, or bush */
export function isPointBlockedForRoaming(
  x: number,
  z: number,
  charRadius = 0.75
): boolean {
  if (isPointInWaterForRoaming(x, z, charRadius)) return true;

  // Landmarks / buildings
  for (const lm of LANDMARKS) {
    if (lm.collisionRadius <= 0) continue;
    const minDist = lm.collisionRadius + charRadius + 1.1;
    const dx = x - lm.x;
    const dz = z - lm.z;
    if (dx * dx + dz * dz < minDist * minDist) return true;
  }

  // Piers & wide building boxes
  for (const b of STATIC_BOXES) {
    if (
      x >= b.minX - charRadius &&
      x <= b.maxX + charRadius &&
      z >= b.minZ - charRadius &&
      z <= b.maxZ + charRadius
    ) {
      return true;
    }
  }

  // Trees, stones, berry bushes, boulders
  for (let i = 0; i < cachedDynamicList.length; i++) {
    const o = cachedDynamicList[i];
    const minDist = o.r + charRadius;
    const dx = x - o.x;
    const dz = z - o.z;
    if (dx * dx + dz * dz < minDist * minDist) return true;
  }

  return false;
}

/** Finds the nearest 100% obstacle-free walkable point around a preferred spot */
export function findSafeRoamingSpot(
  preferredX: number,
  preferredZ: number,
  charRadius = 0.75
): { x: number; z: number } {
  if (!isPointBlockedForRoaming(preferredX, preferredZ, charRadius)) {
    return { x: preferredX, z: preferredZ };
  }

  // Expanding spiral search up to 16m away
  for (let radius = 1.0; radius <= 16.0; radius += 1.0) {
    const steps = Math.max(12, Math.round(radius * 6));
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const cx = preferredX + Math.cos(angle) * radius;
      const cz = preferredZ + Math.sin(angle) * radius;
      if (!isPointBlockedForRoaming(cx, cz, charRadius)) {
        return { x: cx, z: cz };
      }
    }
  }

  return { x: preferredX, z: preferredZ };
}

/**
 * Resolves a roaming character's movement step from (curX, curZ) toward (targetX, targetZ),
 * pushing smoothly out of buildings, piers, trees, stones, bushes, and water/rivers.
 */
export function resolveRoamingPosition(
  curX: number,
  curZ: number,
  targetX: number,
  targetZ: number,
  charRadius = 0.75
): { x: number; z: number; blocked: boolean } {
  let x = targetX;
  let z = targetZ;
  let blocked = false;

  // 2 relaxation passes for smooth sliding around overlapping trees/stones/buildings
  for (let pass = 0; pass < 2; pass++) {
    // 1. Buildings / Landmarks
    for (const lm of LANDMARKS) {
      if (lm.collisionRadius <= 0) continue;
      const minDist = lm.collisionRadius + charRadius + 1.1;
      const dx = x - lm.x;
      const dz = z - lm.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDist * minDist) {
        const d = Math.sqrt(dSq) || 0.001;
        x = lm.x + (dx / d) * minDist;
        z = lm.z + (dz / d) * minDist;
        blocked = true;
      }
    }

    // 2. Piers & wide rectangular building footprints
    for (const b of STATIC_BOXES) {
      const minX = b.minX - charRadius;
      const maxX = b.maxX + charRadius;
      const minZ = b.minZ - charRadius;
      const maxZ = b.maxZ + charRadius;
      if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
        const dl = x - minX;
        const dr = maxX - x;
        const dt = z - minZ;
        const db = maxZ - z;
        const m = Math.min(dl, dr, dt, db);
        if (m === dl) x = minX - 0.05;
        else if (m === dr) x = maxX + 0.05;
        else if (m === dt) z = minZ - 0.05;
        else z = maxZ + 0.05;
        blocked = true;
      }
    }

    // 3. Trees, stones, bushes, boulders
    for (let i = 0; i < cachedDynamicList.length; i++) {
      const o = cachedDynamicList[i];
      const minDist = o.r + charRadius;
      const dx = x - o.x;
      const dz = z - o.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDist * minDist) {
        const d = Math.sqrt(dSq) || 0.001;
        x = o.x + (dx / d) * minDist;
        z = o.z + (dz / d) * minDist;
        blocked = true;
      }
    }

    // 4. River corridors
    for (const seg of RIVER_SEGMENTS) {
      const { dist, cx, cz } = distToSegment(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
      const minDist = seg.halfWidth + charRadius;
      if (dist < minDist) {
        const dx = x - cx;
        const dz = z - cz;
        const d = dist || 0.001;
        x = cx + (dx / d) * minDist;
        z = cz + (dz / d) * minDist;
        blocked = true;
      }
    }
  }

  // 5. Final hard water/lake/shore/bounds guard: never enter lake, sea, or river
  if (isPointBlockedForRoaming(x, z, charRadius * 0.85)) {
    // Try axis-aligned slides before holding current safe position
    if (!isPointBlockedForRoaming(x, curZ, charRadius * 0.85)) {
      return { x, z: curZ, blocked: true };
    }
    if (!isPointBlockedForRoaming(curX, z, charRadius * 0.85)) {
      return { x: curX, z, blocked: true };
    }
    return { x: curX, z: curZ, blocked: true };
  }

  return { x, z, blocked };
}
