'use client';

import { useCallback, useEffect, useRef } from 'react';
import {
  GUEST_STORAGE_KEY,
  usePlayerStore,
  type SavedProgressPayload,
} from '@/store/usePlayerStore';
import { EYE_HEIGHT } from '@/lib/coordinates';
import { FLOWER_SPECIES, type FlowerSpeciesId } from '@/lib/flowers';
import { CHARACTER_CONSTELLATIONS } from '@/lib/constellations';

interface ProgressSyncManagerProps {
  isAuthenticated: boolean;
}

export function ProgressSyncManager({
  isAuthenticated,
}: ProgressSyncManagerProps) {
  const hasHydratedGuestRef = useRef(false);
  const hasSyncedCloudRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLocalWriteRef = useRef<number>(0);

  const buildPayload = useCallback((): SavedProgressPayload => {
    const s = usePlayerStore.getState();
    return {
      posX: Number(s.x.toFixed(2)),
      posY: Number((s.y || EYE_HEIGHT).toFixed(2)),
      posZ: Number(s.z.toFixed(2)),
      yaw: Number(s.yaw.toFixed(3)),
      visitedLandmarks: s.visitedLandmarks,
      collectedFlowers: s.collectedFlowers,
      collectedConstellations: s.collectedConstellations,
      savedPhotos: s.savedPhotos,
      updatedAt: new Date().toISOString(),
    };
  }, []);

  const saveToCloud = useCallback(
    async (payload?: SavedProgressPayload) => {
      if (!isAuthenticated) return;
      const body = payload ?? buildPayload();
      const store = usePlayerStore.getState();
      store.setSaveStatus('saving');
      try {
        const res = await fetch('/api/progress', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error('Save failed');
        const data = await res.json();
        store.setSaveStatus('saved', data.progress?.updatedAt ?? new Date().toISOString());
      } catch {
        store.setSaveStatus('error');
      }
    },
    [isAuthenticated, buildPayload]
  );

  // 1. Hydrate guest position from localStorage on initial load
  useEffect(() => {
    if (hasHydratedGuestRef.current) return;
    hasHydratedGuestRef.current = true;
    usePlayerStore.getState().hydrateGuestProgress();
  }, []);

  // 2. When authenticated, check cloud progress & handle conflict or resume
  useEffect(() => {
    if (!isAuthenticated || hasSyncedCloudRef.current) return;
    hasSyncedCloudRef.current = true;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/progress');
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { progress: SavedProgressPayload | null };
        if (cancelled) return;

        const store = usePlayerStore.getState();
        const cloud = data.progress;

        if (!cloud) {
          await saveToCloud();
          return;
        }

        const mergedVisited = Array.from(
          new Set([...store.visitedLandmarks, ...(cloud.visitedLandmarks || [])])
        );
        store.setVisitedLandmarks(mergedVisited);

        const validFlowerIds = new Set<string>(FLOWER_SPECIES.map((f) => f.id));
        const mergedFlowers = Array.from(
          new Set([
            ...store.collectedFlowers,
            ...((cloud.collectedFlowers || []).filter(
              (f): f is FlowerSpeciesId => validFlowerIds.has(f)
            )),
          ])
        );
        store.setCollectedFlowers(mergedFlowers);

        const validConstellationIds = new Set<string>(
          CHARACTER_CONSTELLATIONS.map((c) => c.id)
        );
        const mergedConstellations = Array.from(
          new Set([
            ...store.collectedConstellations,
            ...((cloud.collectedConstellations || []).filter((c) =>
              validConstellationIds.has(c)
            )),
          ])
        );
        store.setCollectedConstellations(mergedConstellations);

        // Merge saved photos by unique id
        const photoMap = new Map(store.savedPhotos.map((p) => [p.id, p]));
        for (const cp of cloud.savedPhotos || []) {
          if (cp && cp.id && !photoMap.has(cp.id)) {
            photoMap.set(cp.id, cp);
          }
        }
        const mergedPhotos = Array.from(photoMap.values()).slice(0, 16);
        store.setSavedPhotos(mergedPhotos);

        const hasGuestMoved =
          typeof window !== 'undefined' &&
          Boolean(window.localStorage.getItem(GUEST_STORAGE_KEY));
        const distFromCloud = Math.hypot(
          store.x - cloud.posX,
          store.z - cloud.posZ
        );

        if (hasGuestMoved && distFromCloud > 6) {
          store.setCloudConflict({
            ...cloud,
            visitedLandmarks: mergedVisited,
            collectedFlowers: mergedFlowers,
            collectedConstellations: mergedConstellations,
            savedPhotos: mergedPhotos,
          });
        } else {
          store.teleportTo(cloud.posX, cloud.posY, cloud.posZ, cloud.yaw);
          store.setSaveStatus('saved', cloud.updatedAt);
        }
      } catch {
        // Silently stay in local mode on network hiccup
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, saveToCloud]);

  // 3. Subscribe to player transform, landmarks, flowers, constellations, and photos changes
  useEffect(() => {
    const unsubscribe = usePlayerStore.subscribe((state, prevState) => {
      const moved =
        Math.hypot(state.x - prevState.x, state.z - prevState.z) > 0.25 ||
        Math.abs(state.yaw - prevState.yaw) > 0.12;
      const visitedChanged =
        state.visitedLandmarks.length !== prevState.visitedLandmarks.length;
      const flowersChanged =
        state.collectedFlowers.length !== prevState.collectedFlowers.length;
      const constellationsChanged =
        state.collectedConstellations.length !==
        prevState.collectedConstellations.length;
      const photosChanged = state.savedPhotos !== prevState.savedPhotos;

      if (
        !moved &&
        !visitedChanged &&
        !flowersChanged &&
        !constellationsChanged &&
        !photosChanged
      )
        return;

      const now = performance.now();
      if (
        now - lastLocalWriteRef.current > 500 ||
        visitedChanged ||
        flowersChanged ||
        constellationsChanged ||
        photosChanged
      ) {
        lastLocalWriteRef.current = now;
        try {
          window.localStorage.setItem(
            GUEST_STORAGE_KEY,
            JSON.stringify(buildPayload())
          );
        } catch {
          // Ignore quota errors
        }
      }

      if (isAuthenticated && !state.cloudConflict) {
        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = setTimeout(() => {
          void saveToCloud();
        }, 2000);
      }
    });

    return () => {
      unsubscribe();
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [isAuthenticated, buildPayload, saveToCloud]);

  // 4. Listen for manual save trigger from TopBarHud
  useEffect(() => {
    const onManualSave = () => {
      void saveToCloud();
    };
    window.addEventListener('moomin:manual-save', onManualSave);
    return () => window.removeEventListener('moomin:manual-save', onManualSave);
  }, [saveToCloud]);

  // 5. Save automatically when leaving or hiding the page
  useEffect(() => {
    const flushBeforeLeave = () => {
      const payload = buildPayload();
      try {
        window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // ignore
      }
      if (isAuthenticated && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([JSON.stringify(payload)], {
          type: 'application/json',
        });
        navigator.sendBeacon('/api/progress', blob);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushBeforeLeave();
      }
    };

    window.addEventListener('pagehide', flushBeforeLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushBeforeLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isAuthenticated, buildPayload]);

  return null;
}
