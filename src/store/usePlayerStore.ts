'use client';

import { create } from 'zustand';
import {
  DEFAULT_SPAWN,
  EYE_HEIGHT,
  LANDMARKS,
  type Landmark,
} from '@/lib/coordinates';

export interface SavedProgressPayload {
  posX: number;
  posY: number;
  posZ: number;
  yaw: number;
  visitedLandmarks: string[];
  updatedAt?: string;
}

export const GUEST_STORAGE_KEY = 'moomin_park_guest_progress_v1';

interface PlayerState {
  // Real-time player transform
  x: number;
  y: number;
  z: number;
  yaw: number;
  isMoving: boolean;
  isPointerLocked: boolean;

  // Teleport request (consumed by FirstPersonController)
  teleportTarget: { x: number; y: number; z: number; yaw: number; nonce: number } | null;

  // Exploration state
  nearbyLandmark: Landmark | null;
  activeLandmark: Landmark | null;
  visitedLandmarks: string[];

  // UI state
  isMapExpanded: boolean;
  isCollectionOpen: boolean;
  isControlsHintVisible: boolean;
  isSceneReady: boolean;
  soundEnabled: boolean;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  lastSavedAt: string | null;

  // Time-of-Day state (auto browser time vs manual testing)
  timeMode: 'auto' | 'manual';
  manualHour: number;
  isTimePanelOpen: boolean;
  isTimelapsePlaying: boolean;

  // Cloud conflict resolution modal
  cloudConflict: SavedProgressPayload | null;

  // Mobile virtual joystick & look deltas
  mobileMove: { x: number; y: number };
  mobileLookDelta: { dx: number; dy: number };

  // Actions
  setTransform: (x: number, y: number, z: number, yaw: number, isMoving: boolean) => void;
  teleportTo: (x: number, y: number, z: number, yaw?: number) => void;
  clearTeleport: () => void;
  setPointerLocked: (locked: boolean) => void;
  setNearbyLandmark: (landmark: Landmark | null) => void;
  setActiveLandmark: (landmark: Landmark | null) => void;
  markLandmarkVisited: (landmarkId: string) => void;
  setVisitedLandmarks: (ids: string[]) => void;
  setMapExpanded: (expanded: boolean) => void;
  setCollectionOpen: (open: boolean) => void;
  setControlsHintVisible: (visible: boolean) => void;
  setSceneReady: (ready: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSaveStatus: (status: 'idle' | 'saving' | 'saved' | 'error', timestamp?: string) => void;
  setTimeMode: (mode: 'auto' | 'manual') => void;
  setManualHour: (hour: number) => void;
  setTimePanelOpen: (open: boolean) => void;
  setTimelapsePlaying: (playing: boolean) => void;
  setCloudConflict: (conflict: SavedProgressPayload | null) => void;
  setMobileMove: (x: number, y: number) => void;
  addMobileLookDelta: (dx: number, dy: number) => void;
  consumeMobileLookDelta: () => { dx: number; dy: number };
  hydrateGuestProgress: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  x: DEFAULT_SPAWN.x,
  y: DEFAULT_SPAWN.y,
  z: DEFAULT_SPAWN.z,
  yaw: DEFAULT_SPAWN.yaw,
  isMoving: false,
  isPointerLocked: false,

  teleportTarget: null,

  nearbyLandmark: LANDMARKS[0],
  activeLandmark: null,
  visitedLandmarks: ['park-entrance'],

  isMapExpanded: false,
  isCollectionOpen: false,
  isControlsHintVisible: true,
  isSceneReady: false,
  soundEnabled: false,
  saveStatus: 'idle',
  lastSavedAt: null,

  timeMode: 'auto',
  manualHour: 14.5,
  isTimePanelOpen: false,
  isTimelapsePlaying: false,

  cloudConflict: null,

  mobileMove: { x: 0, y: 0 },
  mobileLookDelta: { dx: 0, dy: 0 },

  setTransform: (x, y, z, yaw, isMoving) =>
    set({ x, y, z, yaw, isMoving }),

  teleportTo: (x, y, z, yaw = 0) =>
    set({
      x,
      y: y || EYE_HEIGHT,
      z,
      yaw,
      teleportTarget: { x, y: y || EYE_HEIGHT, z, yaw, nonce: Date.now() },
    }),

  clearTeleport: () => set({ teleportTarget: null }),

  setPointerLocked: (locked) => set({ isPointerLocked: locked }),

  setNearbyLandmark: (landmark) => set({ nearbyLandmark: landmark }),

  setActiveLandmark: (landmark) => set({ activeLandmark: landmark }),

  markLandmarkVisited: (landmarkId) => {
    const current = get().visitedLandmarks;
    if (!current.includes(landmarkId)) {
      set({ visitedLandmarks: [...current, landmarkId] });
    }
  },

  setVisitedLandmarks: (ids) => set({ visitedLandmarks: ids }),

  setMapExpanded: (expanded) => set({ isMapExpanded: expanded }),
  setCollectionOpen: (open) => set({ isCollectionOpen: open }),
  setControlsHintVisible: (visible) => set({ isControlsHintVisible: visible }),
  setSceneReady: (ready) => set({ isSceneReady: ready }),
  setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
  setSaveStatus: (status, timestamp) =>
    set((state) => ({
      saveStatus: status,
      lastSavedAt: timestamp ?? state.lastSavedAt,
    })),

  setTimeMode: (mode) => set({ timeMode: mode }),
  setManualHour: (hour) => set({ manualHour: ((hour % 24) + 24) % 24 }),
  setTimePanelOpen: (open) => set({ isTimePanelOpen: open }),
  setTimelapsePlaying: (playing) => set({ isTimelapsePlaying: playing }),

  setCloudConflict: (conflict) => set({ cloudConflict: conflict }),

  setMobileMove: (x, y) => set({ mobileMove: { x, y } }),

  addMobileLookDelta: (dx, dy) =>
    set((state) => ({
      mobileLookDelta: {
        dx: state.mobileLookDelta.dx + dx,
        dy: state.mobileLookDelta.dy + dy,
      },
    })),

  consumeMobileLookDelta: () => {
    const delta = get().mobileLookDelta;
    if (delta.dx !== 0 || delta.dy !== 0) {
      set({ mobileLookDelta: { dx: 0, dy: 0 } });
    }
    return delta;
  },

  hydrateGuestProgress: () => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedProgressPayload>;
      if (typeof parsed.posX === 'number' && typeof parsed.posZ === 'number') {
        const visited = Array.isArray(parsed.visitedLandmarks)
          ? parsed.visitedLandmarks.filter((v): v is string => typeof v === 'string')
          : ['park-entrance'];
        set({
          visitedLandmarks: visited.length > 0 ? visited : ['park-entrance'],
        });
        get().teleportTo(
          parsed.posX,
          typeof parsed.posY === 'number' ? parsed.posY : EYE_HEIGHT,
          parsed.posZ,
          typeof parsed.yaw === 'number' ? parsed.yaw : 0
        );
      }
    } catch {
      // Ignore malformed localStorage
    }
  },
}));
