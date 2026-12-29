'use client';

import { create } from 'zustand';
import {
  DEFAULT_SPAWN,
  EYE_HEIGHT,
  LANDMARKS,
  type Landmark,
} from '@/lib/coordinates';
import {
  FLOWER_SPECIES,
  type FlowerSpecies,
  type FlowerSpeciesId,
} from '@/lib/flowers';
import {
  CHARACTER_CONSTELLATIONS,
  getBrowserSeason,
  getSeasonLabelZh,
  type ConstellationDef,
  type SeasonId,
} from '@/lib/constellations';
import type { GreetCharacterMeta } from '@/lib/greetSchedule';
import {
  DEFAULT_WEATHER_INFO,
  type WeatherCondition,
  type WeatherInfo,
} from '@/lib/weather';
import { getBrowserParkEvent, type ParkEventId } from '@/lib/events';
import {
  LOCALE_STORAGE_KEY,
  detectInitialLocale,
  getCharacterLocalized,
  getConstellationNameLocalized,
  getFlowerNameLocalized,
  getLocaleMeta,
  getSeasonLocalized,
  getUi,
  type Locale,
} from '@/lib/i18n';
import { parkAudio } from '@/lib/audio';

export interface ParkPhoto {
  id: string;
  characterId: string;
  characterNameZh: string;
  takenAt: string;
  imageDataUrl: string;
  borderFlowerId: FlowerSpeciesId | null;
}

export interface SavedProgressPayload {
  posX: number;
  posY: number;
  posZ: number;
  yaw: number;
  visitedLandmarks: string[];
  collectedFlowers?: string[];
  collectedConstellations?: string[];
  savedPhotos?: ParkPhoto[];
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

  // Pressed-flower collection state (Issue #6)
  nearbyFlower: FlowerSpecies | null;
  collectedFlowers: FlowerSpeciesId[];
  flowerToast: { title: string; subtitle: string; isBadge?: boolean } | null;

  // Seasonal constellation collection state (Issue #7 & #9)
  seasonMode: 'auto' | 'manual';
  manualSeason: SeasonId;
  // Seasonal promenade events state (Issue #13)
  eventMode: 'auto' | 'manual';
  manualEvent: ParkEventId;
  spottedConstellation: ConstellationDef | null;
  collectedConstellations: string[];

  // Moominhouse Character Meet-and-Greet & Photo Album state (Issue #4)
  nearbyGreetCharacter: GreetCharacterMeta | null;
  isNearNoticeBoard: boolean;
  isNoticeBoardOpen: boolean;
  savedPhotos: ParkPhoto[];
  cameraFlash: boolean;

  // UI state
  locale: Locale;
  isMapExpanded: boolean;
  isCollectionOpen: boolean;
  isControlsHintVisible: boolean;
  isSceneReady: boolean;
  isIdleOrbit: boolean;
  soundEnabled: boolean;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  lastSavedAt: string | null;

  // Time-of-Day state (auto browser time vs manual testing)
  timeMode: 'auto' | 'manual';
  manualHour: number;
  isTimePanelOpen: boolean;
  isTimelapsePlaying: boolean;

  // Live Location Weather state (auto geolocation/IP vs admin manual override)
  weatherMode: 'auto' | 'manual';
  autoWeather: WeatherInfo;
  manualWeather: WeatherCondition;

  // Boat ride to/from Hattifatteners' Island
  nearbyBoatDock: 'mainland' | 'island' | null;
  boatRide: {
    active: boolean;
    direction: 'to-island' | 'to-mainland';
    progress: number;
    x: number;
    z: number;
  } | null;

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
  setNearbyFlower: (flower: FlowerSpecies | null) => void;
  collectFlower: (flower: FlowerSpecies) => void;
  setCollectedFlowers: (ids: FlowerSpeciesId[]) => void;
  clearFlowerToast: () => void;
  setSeasonMode: (mode: 'auto' | 'manual') => void;
  setManualSeason: (season: SeasonId) => void;
  setEventMode: (mode: 'auto' | 'manual') => void;
  setManualEvent: (eventId: ParkEventId) => void;
  setSpottedConstellation: (c: ConstellationDef | null) => void;
  collectConstellation: (c: ConstellationDef) => void;
  setCollectedConstellations: (ids: string[]) => void;
  setNearbyGreetCharacter: (c: GreetCharacterMeta | null) => void;
  setNearNoticeBoard: (near: boolean) => void;
  setNoticeBoardOpen: (open: boolean) => void;
  addPhoto: (photo: ParkPhoto) => void;
  updatePhotoBorder: (photoId: string, borderFlowerId: FlowerSpeciesId | null) => void;
  deletePhoto: (photoId: string) => void;
  setSavedPhotos: (photos: ParkPhoto[]) => void;
  setCameraFlash: (flash: boolean) => void;
  electricShockAt: number;
  triggerElectricShock: () => void;
  setLocale: (locale: Locale) => void;
  hydrateLocale: () => void;
  setMapExpanded: (expanded: boolean) => void;
  setCollectionOpen: (open: boolean) => void;
  setControlsHintVisible: (visible: boolean) => void;
  setSceneReady: (ready: boolean) => void;
  setIdleOrbit: (idle: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSaveStatus: (status: 'idle' | 'saving' | 'saved' | 'error', timestamp?: string) => void;
  setTimeMode: (mode: 'auto' | 'manual') => void;
  setManualHour: (hour: number) => void;
  setTimePanelOpen: (open: boolean) => void;
  setTimelapsePlaying: (playing: boolean) => void;
  setWeatherMode: (mode: 'auto' | 'manual') => void;
  setAutoWeather: (info: WeatherInfo) => void;
  setManualWeather: (condition: WeatherCondition) => void;
  setNearbyBoatDock: (dock: 'mainland' | 'island' | null) => void;
  startBoatRide: (direction: 'to-island' | 'to-mainland', startX: number, startZ: number) => void;
  updateBoatRide: (progress: number, x: number, z: number) => void;
  finishBoatRide: () => void;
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

  nearbyFlower: null,
  collectedFlowers: [],
  flowerToast: null,

  seasonMode: 'auto',
  manualSeason: getBrowserSeason(),
  eventMode: 'auto',
  manualEvent: getBrowserParkEvent(),
  spottedConstellation: null,
  collectedConstellations: [],

  nearbyGreetCharacter: null,
  isNearNoticeBoard: false,
  isNoticeBoardOpen: false,
  savedPhotos: [],
  cameraFlash: false,
  electricShockAt: 0,
  triggerElectricShock: () =>
    set((state) => {
      const now = Date.now();
      if (now - state.electricShockAt < 2400) return state;
      return { electricShockAt: now };
    }),

  locale: 'zh-TW',
  isMapExpanded: false,
  isCollectionOpen: false,
  isControlsHintVisible: true,
  isSceneReady: false,
  isIdleOrbit: false,
  soundEnabled: false,
  saveStatus: 'idle',
  lastSavedAt: null,

  timeMode: 'auto',
  manualHour: 14.5,
  isTimePanelOpen: false,
  isTimelapsePlaying: false,

  weatherMode: 'auto',
  autoWeather: DEFAULT_WEATHER_INFO,
  manualWeather: 'sunny',

  nearbyBoatDock: null,
  boatRide: null,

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

  setNearbyFlower: (flower) => set({ nearbyFlower: flower }),

  collectFlower: (flower) => {
    const locale = get().locale;
    const ui = getUi(locale);
    const flowerName = getFlowerNameLocalized(locale, flower.id);
    const current = get().collectedFlowers;
    if (current.includes(flower.id)) {
      parkAudio.playPickFlower();
      set({
        flowerToast: {
          title: ui.toastFlowerAlreadyTitle(flowerName),
          subtitle: ui.toastFlowerAlreadySub,
        },
      });
      return;
    }

    const next = [...current, flower.id];
    const earnedBadge = next.length >= FLOWER_SPECIES.length;

    if (earnedBadge) {
      parkAudio.playBadgeFanfare();
    } else {
      parkAudio.playPickFlower();
    }

    set({
      collectedFlowers: next,
      flowerToast: earnedBadge
        ? {
            title: ui.toastFlowerBadgeTitle,
            subtitle: ui.toastFlowerBadgeSub(FLOWER_SPECIES.length),
            isBadge: true,
          }
        : {
            title: ui.toastFlowerNewTitle(flowerName),
            subtitle: ui.toastFlowerNewSub(next.length, FLOWER_SPECIES.length),
          },
    });
  },

  setCollectedFlowers: (ids) => set({ collectedFlowers: ids }),

  clearFlowerToast: () => set({ flowerToast: null }),

  setSeasonMode: (mode) => set({ seasonMode: mode }),
  setManualSeason: (season) => set({ manualSeason: season }),
  setEventMode: (mode) => set({ eventMode: mode }),
  setManualEvent: (eventId) => set({ manualEvent: eventId }),
  setSpottedConstellation: (c) => set({ spottedConstellation: c }),

  collectConstellation: (c) => {
    const locale = get().locale;
    const ui = getUi(locale);
    const current = get().collectedConstellations;
    const seasonName = getSeasonLocalized(locale, c.season).name;
    const constName = getConstellationNameLocalized(locale, c.id, c.nameZh);
    if (current.includes(c.id)) {
      parkAudio.playPickFlower();
      set({
        flowerToast: {
          title: ui.toastConstellationAlreadyTitle(constName),
          subtitle: ui.toastConstellationAlreadySub(seasonName),
        },
      });
      return;
    }

    const next = [...current, c.id];
    const earnedBadge = next.length >= CHARACTER_CONSTELLATIONS.length;

    if (earnedBadge) {
      parkAudio.playBadgeFanfare();
    } else {
      parkAudio.playPickFlower();
    }

    set({
      collectedConstellations: next,
      flowerToast: earnedBadge
        ? {
            title: ui.toastConstellationBadgeTitle,
            subtitle: ui.toastConstellationBadgeSub(
              CHARACTER_CONSTELLATIONS.length
            ),
            isBadge: true,
          }
        : {
            title: ui.toastConstellationNewTitle(seasonName, constName),
            subtitle: ui.toastConstellationNewSub(
              next.length,
              CHARACTER_CONSTELLATIONS.length
            ),
          },
    });
  },

  setCollectedConstellations: (ids) => set({ collectedConstellations: ids }),

  setNearbyGreetCharacter: (c) => set({ nearbyGreetCharacter: c }),
  setNearNoticeBoard: (near) => set({ isNearNoticeBoard: near }),
  setNoticeBoardOpen: (open) => set({ isNoticeBoardOpen: open }),

  addPhoto: (photo) => {
    const locale = get().locale;
    const ui = getUi(locale);
    const charName = getCharacterLocalized(
      locale,
      photo.characterId,
      photo.characterNameZh
    ).name;
    const next = [photo, ...get().savedPhotos].slice(0, 16);
    set({
      savedPhotos: next,
      flowerToast: {
        title: ui.toastPhotoTitle(charName),
        subtitle: ui.toastPhotoSub,
      },
    });
  },

  updatePhotoBorder: (photoId, borderFlowerId) => {
    set((state) => ({
      savedPhotos: state.savedPhotos.map((p) =>
        p.id === photoId ? { ...p, borderFlowerId } : p
      ),
    }));
  },

  deletePhoto: (photoId) => {
    set((state) => ({
      savedPhotos: state.savedPhotos.filter((p) => p.id !== photoId),
    }));
  },

  setSavedPhotos: (photos) => set({ savedPhotos: photos }),
  setCameraFlash: (flash) => set({ cameraFlash: flash }),

  setLocale: (locale) => {
    set({ locale });
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
      } catch {
        // ignore storage errors
      }
      document.documentElement.lang = getLocaleMeta(locale).htmlLang;
    }
  },

  hydrateLocale: () => {
    const detected = detectInitialLocale();
    set({ locale: detected });
    if (typeof document !== 'undefined') {
      document.documentElement.lang = getLocaleMeta(detected).htmlLang;
    }
  },

  setMapExpanded: (expanded) => set({ isMapExpanded: expanded }),
  setCollectionOpen: (open) => set({ isCollectionOpen: open }),
  setControlsHintVisible: (visible) => set({ isControlsHintVisible: visible }),
  setSceneReady: (ready) => set({ isSceneReady: ready }),
  setIdleOrbit: (idle) => set({ isIdleOrbit: idle }),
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
  setWeatherMode: (mode) => set({ weatherMode: mode }),
  setAutoWeather: (info) => set({ autoWeather: info }),
  setManualWeather: (condition) => set({ manualWeather: condition }),
  setNearbyBoatDock: (dock) => set({ nearbyBoatDock: dock }),
  startBoatRide: (direction, startX, startZ) =>
    set({
      boatRide: { active: true, direction, progress: 0, x: startX, z: startZ },
    }),
  updateBoatRide: (progress, x, z) =>
    set((state) =>
      state.boatRide
        ? { boatRide: { ...state.boatRide, progress, x, z } }
        : state
    ),
  finishBoatRide: () => set({ boatRide: null }),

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
        const validFlowerIds = new Set<string>(FLOWER_SPECIES.map((f) => f.id));
        const flowers = Array.isArray(parsed.collectedFlowers)
          ? parsed.collectedFlowers.filter(
              (v): v is FlowerSpeciesId =>
                typeof v === 'string' && validFlowerIds.has(v)
            )
          : [];
        const validConstellationIds = new Set<string>(
          CHARACTER_CONSTELLATIONS.map((c) => c.id)
        );
        const constellations = Array.isArray(parsed.collectedConstellations)
          ? parsed.collectedConstellations.filter(
              (v): v is string =>
                typeof v === 'string' && validConstellationIds.has(v)
            )
          : [];
        const photos = Array.isArray(parsed.savedPhotos)
          ? parsed.savedPhotos.filter(
              (p): p is ParkPhoto =>
                typeof p === 'object' &&
                p !== null &&
                typeof p.id === 'string' &&
                typeof p.imageDataUrl === 'string'
            )
          : [];
        set({
          visitedLandmarks: visited.length > 0 ? visited : ['park-entrance'],
          collectedFlowers: flowers,
          collectedConstellations: constellations,
          savedPhotos: photos.slice(0, 16),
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
