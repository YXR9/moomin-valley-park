'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DEFAULT_SPAWN,
  EYE_HEIGHT,
  LANDMARKS,
  WALKABLE_PIERS,
  resolveCollision,
} from '@/lib/coordinates';
import { usePlayerStore } from '@/store/usePlayerStore';
import { parkAudio } from '@/lib/audio';
import { findNearestFlower } from '@/lib/flowers';

const WALK_SPEED = 11.5;
const RUN_MULTIPLIER = 1.65;
const LOOK_SENSITIVITY = 0.0022;
const KEY_TURN_SPEED = 1.8;
const IDLE_TIMEOUT_MS = 15000;

export function FirstPersonController() {
  const { camera, gl } = useThree();

  const keysRef = useRef<Record<string, boolean>>({});
  const yawRef = useRef<number>(DEFAULT_SPAWN.yaw);
  const pitchRef = useRef<number>(0);
  const posRef = useRef<THREE.Vector3>(
    new THREE.Vector3(DEFAULT_SPAWN.x, EYE_HEIGHT, DEFAULT_SPAWN.z)
  );
  const bobPhaseRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const lastMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastSyncRef = useRef<number>(0);
  const lastNearbyIdRef = useRef<string | null>(null);
  const lastNearbyFlowerIdRef = useRef<string | null>(null);

  // Idle showcase / panoramic orbit camera state (Issue #17)
  const lastActivityRef = useRef<number>(performance.now());
  const idleActiveRef = useRef<boolean>(false);
  const idleBlendRef = useRef<number>(0);
  const idleAngleRef = useRef<number>(0);
  const idleCenterRef = useRef(new THREE.Vector3());
  const fpCamPosRef = useRef(new THREE.Vector3());
  const fpTargetRef = useRef(new THREE.Vector3());
  const orbitCamPosRef = useRef(new THREE.Vector3());
  const blendedTargetRef = useRef(new THREE.Vector3());

  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  // Initialize camera at spawn
  useEffect(() => {
    camera.position.copy(posRef.current);
    euler.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler.current);
    usePlayerStore.getState().setSceneReady(true);
  }, [camera]);

  // Keyboard, Pointer Lock, Touch, and Mouse-Drag Look listeners
  useEffect(() => {
    const domElement = gl.domElement;

    const markActivity = () => {
      lastActivityRef.current = performance.now();
      if (idleActiveRef.current) {
        idleActiveRef.current = false;
        usePlayerStore.getState().setIdleOrbit(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore keyboard shortcuts if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      markActivity();
      keysRef.current[e.code] = true;

      if (e.code === 'KeyP') {
        const state = usePlayerStore.getState();
        if (
          state.nearbyGreetCharacter &&
          !state.activeLandmark &&
          !state.isMapExpanded &&
          !state.isCollectionOpen &&
          !state.isNoticeBoardOpen
        ) {
          window.dispatchEvent(new CustomEvent('moomin:capture-photo'));
        }
      } else if (e.code === 'KeyG') {
        const state = usePlayerStore.getState();
        if (
          state.spottedConstellation &&
          !state.activeLandmark &&
          !state.isMapExpanded &&
          !state.isCollectionOpen &&
          !state.isNoticeBoardOpen
        ) {
          state.collectConstellation(state.spottedConstellation);
        }
      } else if (e.code === 'KeyF') {
        const state = usePlayerStore.getState();
        if (
          state.nearbyFlower &&
          !state.activeLandmark &&
          !state.isMapExpanded &&
          !state.isCollectionOpen &&
          !state.isNoticeBoardOpen
        ) {
          state.collectFlower(state.nearbyFlower);
        }
      } else if (e.code === 'KeyE') {
        const state = usePlayerStore.getState();
        if (state.isNoticeBoardOpen) {
          state.setNoticeBoardOpen(false);
        } else if (state.activeLandmark) {
          state.setActiveLandmark(null);
        } else if (state.isNearNoticeBoard) {
          if (document.pointerLockElement === domElement) {
            document.exitPointerLock();
          }
          state.setNoticeBoardOpen(true);
        } else if (state.nearbyLandmark) {
          if (document.pointerLockElement === domElement) {
            document.exitPointerLock();
          }
          state.setActiveLandmark(state.nearbyLandmark);
        }
      } else if (e.code === 'KeyB') {
        const state = usePlayerStore.getState();
        if (
          state.nearbyBoatDock &&
          !state.boatRide?.active &&
          !state.activeLandmark &&
          !state.isMapExpanded &&
          !state.isCollectionOpen &&
          !state.isNoticeBoardOpen
        ) {
          window.dispatchEvent(new CustomEvent('moomin:board-boat'));
        }
      } else if (e.code === 'KeyM') {
        const state = usePlayerStore.getState();
        if (!state.isMapExpanded && document.pointerLockElement === domElement) {
          document.exitPointerLock();
        }
        state.setMapExpanded(!state.isMapExpanded);
      } else if (e.code === 'Escape') {
        const state = usePlayerStore.getState();
        if (state.activeLandmark) state.setActiveLandmark(null);
        if (state.isNoticeBoardOpen) state.setNoticeBoardOpen(false);
        if (state.isMapExpanded) state.setMapExpanded(false);
        if (state.isCollectionOpen) state.setCollectionOpen(false);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === domElement;
      usePlayerStore.getState().setPointerLocked(locked);
      if (locked) {
        markActivity();
        usePlayerStore.getState().setControlsHintVisible(false);
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const state = usePlayerStore.getState();
      if (
        state.activeLandmark ||
        state.isMapExpanded ||
        state.isCollectionOpen ||
        state.cloudConflict
      ) {
        return;
      }
      markActivity();
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
      state.setControlsHintVisible(false);
    };

    const onDoubleClick = () => {
      const state = usePlayerStore.getState();
      if (
        state.activeLandmark ||
        state.isMapExpanded ||
        state.isCollectionOpen ||
        state.cloudConflict
      ) {
        return;
      }
      markActivity();
      if (
        document.pointerLockElement !== domElement &&
        typeof domElement.requestPointerLock === 'function'
      ) {
        domElement.requestPointerLock();
      }
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === domElement) {
        markActivity();
        yawRef.current -= e.movementX * LOOK_SENSITIVITY;
        pitchRef.current = Math.max(
          -0.65,
          Math.min(1.15, pitchRef.current - e.movementY * LOOK_SENSITIVITY)
        );
      } else if (isDraggingRef.current) {
        markActivity();
        const dx = e.clientX - lastMouseRef.current.x;
        const dy = e.clientY - lastMouseRef.current.y;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
        yawRef.current -= dx * LOOK_SENSITIVITY * 1.4;
        pitchRef.current = Math.max(
          -0.65,
          Math.min(1.15, pitchRef.current - dy * LOOK_SENSITIVITY * 1.4)
        );
      }
    };

    const onTouchActivity = () => markActivity();
    const onExitIdleEvent = () => markActivity();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    domElement.addEventListener('mousedown', onMouseDown);
    domElement.addEventListener('dblclick', onDoubleClick);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchstart', onTouchActivity, { passive: true });
    window.addEventListener('touchmove', onTouchActivity, { passive: true });
    window.addEventListener('wheel', onTouchActivity, { passive: true });
    window.addEventListener('moomin:exit-idle', onExitIdleEvent);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      domElement.removeEventListener('mousedown', onMouseDown);
      domElement.removeEventListener('dblclick', onDoubleClick);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchstart', onTouchActivity);
      window.removeEventListener('touchmove', onTouchActivity);
      window.removeEventListener('wheel', onTouchActivity);
      window.removeEventListener('moomin:exit-idle', onExitIdleEvent);
    };
  }, [gl]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const state = usePlayerStore.getState();

    // Handle external teleport requests (e.g. cloud resume or map teleport)
    if (state.teleportTarget) {
      const { x, y, z, yaw } = state.teleportTarget;
      posRef.current.set(x, y || EYE_HEIGHT, z);
      yawRef.current = yaw;
      pitchRef.current = 0;
      camera.position.copy(posRef.current);
      euler.current.set(0, yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);
      state.clearTeleport();
      return;
    }

    // Pause movement while a modal is open
    const isModalOpen = Boolean(
      state.activeLandmark ||
        state.isMapExpanded ||
        state.isCollectionOpen ||
        state.cloudConflict
    );

    // Apply mobile look delta
    const mobileLook = state.consumeMobileLookDelta();
    if (!isModalOpen && (mobileLook.dx !== 0 || mobileLook.dy !== 0)) {
      yawRef.current -= mobileLook.dx * 0.0045;
      pitchRef.current = Math.max(
        -0.65,
        Math.min(1.15, pitchRef.current - mobileLook.dy * 0.0038)
      );
    }

    // If riding the wooden sailboat across the Western Sea, lock position to boat deck while keeping look-around!
    if (state.boatRide?.active) {
      posRef.current.set(state.boatRide.x, EYE_HEIGHT + 0.72, state.boatRide.z);
      camera.position.set(state.boatRide.x, EYE_HEIGHT + 0.72, state.boatRide.z);
      euler.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);
      return;
    }

    const keys = keysRef.current;
    let moveForward = 0;
    let moveRight = 0;

    if (!isModalOpen) {
      if (keys['KeyW'] || keys['ArrowUp']) moveForward += 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveForward -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveRight += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveRight -= 1;
      if (keys['KeyQ']) yawRef.current += KEY_TURN_SPEED * delta;

      // Mobile virtual joystick input
      if (Math.abs(state.mobileMove.x) > 0.05 || Math.abs(state.mobileMove.y) > 0.05) {
        moveRight += state.mobileMove.x;
        moveForward += state.mobileMove.y;
      }
    }

    const isMoving = Math.abs(moveForward) > 0.01 || Math.abs(moveRight) > 0.01;

    if (isMoving) {
      const length = Math.hypot(moveForward, moveRight);
      const normF = moveForward / Math.max(1, length);
      const normR = moveRight / Math.max(1, length);

      const speed =
        WALK_SPEED *
        (keys['ShiftLeft'] || keys['ShiftRight'] ? RUN_MULTIPLIER : 1);

      const sinY = Math.sin(yawRef.current);
      const cosY = Math.cos(yawRef.current);

      // Forward vector in Three.js camera space is (-sin(yaw), 0, -cos(yaw))
      // Right vector is (cos(yaw), 0, -sin(yaw))
      const dx = (-sinY * normF + cosY * normR) * speed * delta;
      const dz = (-cosY * normF - sinY * normR) * speed * delta;

      const resolved = resolveCollision(
        posRef.current.x + dx,
        posRef.current.z + dz,
        posRef.current.x,
        posRef.current.z
      );

      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;

      // Subtle storybook walking head-bob
      bobPhaseRef.current += delta * (keys['ShiftLeft'] ? 11.5 : 8.2);
      const onPier = WALKABLE_PIERS.some(
        (p) =>
          resolved.x >= p.minX &&
          resolved.x <= p.maxX &&
          resolved.z >= p.minZ &&
          resolved.z <= p.maxZ
      );
      parkAudio.playFootstep(onPier);
    } else {
      // Gently settle bob phase
      bobPhaseRef.current = THREE.MathUtils.lerp(bobPhaseRef.current, 0, delta * 6);
    }

    const bobOffset = isMoving ? Math.sin(bobPhaseRef.current) * 0.065 : 0;
    const now = performance.now();

    // Update Idle Showcase / Panoramic Orbit Camera state
    if (!state.isSceneReady || isModalOpen || isMoving || state.boatRide?.active) {
      lastActivityRef.current = now;
      if (idleActiveRef.current) {
        idleActiveRef.current = false;
        state.setIdleOrbit(false);
      }
    } else if (!idleActiveRef.current && now - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
      idleActiveRef.current = true;
      state.setIdleOrbit(true);

      const focal = state.nearbyLandmark;
      const cx = focal
        ? THREE.MathUtils.lerp(posRef.current.x, focal.x, 0.72)
        : posRef.current.x;
      const cz = focal
        ? THREE.MathUtils.lerp(posRef.current.z, focal.z, 0.72)
        : posRef.current.z;
      idleCenterRef.current.set(cx, 2.5, cz);
      idleAngleRef.current = yawRef.current;
    }

    if (idleActiveRef.current) {
      idleBlendRef.current = Math.min(1, idleBlendRef.current + delta * 0.65);
      idleAngleRef.current += delta * 0.14;
    } else {
      idleBlendRef.current = Math.max(0, idleBlendRef.current - delta * 2.8);
    }

    if (idleBlendRef.current > 0.001) {
      const t = idleBlendRef.current;
      const ease = t * t * (3 - 2 * t);

      fpCamPosRef.current.set(
        posRef.current.x,
        EYE_HEIGHT + bobOffset,
        posRef.current.z
      );
      const cosP = Math.cos(pitchRef.current);
      fpTargetRef.current.set(
        posRef.current.x - Math.sin(yawRef.current) * cosP * 12,
        EYE_HEIGHT + bobOffset + Math.sin(pitchRef.current) * 12,
        posRef.current.z - Math.cos(yawRef.current) * cosP * 12
      );

      const orbitRadius = 15.5;
      const orbitHeight = 7.4 + Math.sin(idleAngleRef.current * 1.4) * 1.1;
      orbitCamPosRef.current.set(
        idleCenterRef.current.x + Math.sin(idleAngleRef.current) * orbitRadius,
        orbitHeight,
        idleCenterRef.current.z + Math.cos(idleAngleRef.current) * orbitRadius
      );

      camera.position.lerpVectors(fpCamPosRef.current, orbitCamPosRef.current, ease);
      blendedTargetRef.current.lerpVectors(
        fpTargetRef.current,
        idleCenterRef.current,
        ease
      );
      camera.lookAt(blendedTargetRef.current);
    } else {
      camera.position.set(
        posRef.current.x,
        EYE_HEIGHT + bobOffset,
        posRef.current.z
      );
      euler.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler.current);
    }

    // Sync to Zustand store at ~25Hz for smooth MiniMap updates without thrashing React
    if (now - lastSyncRef.current > 40) {
      lastSyncRef.current = now;
      state.setTransform(
        posRef.current.x,
        EYE_HEIGHT,
        posRef.current.z,
        yawRef.current,
        isMoving
      );

      // Check landmark proximity — pick the closest landmark within triggerRadius
      let foundNearby: (typeof LANDMARKS)[number] | null = null;
      let bestScore = Infinity;
      for (const lm of LANDMARKS) {
        const dist = Math.hypot(posRef.current.x - lm.x, posRef.current.z - lm.z);
        if (dist <= lm.triggerRadius) {
          const edgeDist = Math.max(0, dist - lm.collisionRadius);
          if (edgeDist < bestScore) {
            bestScore = edgeDist;
            foundNearby = lm;
          }
        }
      }

      const foundId = foundNearby?.id ?? null;
      if (foundId !== lastNearbyIdRef.current) {
        lastNearbyIdRef.current = foundId;
        state.setNearbyLandmark(foundNearby);
        if (foundNearby) {
          state.markLandmarkVisited(foundNearby.id);
        }
      }

      // Check collectible flower proximity
      const flowerMatch = findNearestFlower(
        posRef.current.x,
        posRef.current.z,
        4.6
      );
      const foundFlowerId = flowerMatch?.species.id ?? null;
      if (foundFlowerId !== lastNearbyFlowerIdRef.current) {
        lastNearbyFlowerIdRef.current = foundFlowerId;
        state.setNearbyFlower(flowerMatch?.species ?? null);
      }
    }
  });

  return null;
}
