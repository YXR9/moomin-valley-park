'use client';

import { useRef, useState } from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';

export function MobileControls() {
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lookLastRef = useRef<{ x: number; y: number } | null>(null);

  const setMobileMove = usePlayerStore((s) => s.setMobileMove);
  const addMobileLookDelta = usePlayerStore((s) => s.addMobileLookDelta);

  const MAX_RADIUS = 38;

  const onJoystickStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    joyOriginRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onJoystickMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch || !joyOriginRef.current) return;
    const dx = touch.clientX - joyOriginRef.current.x;
    const dy = touch.clientY - joyOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, MAX_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    setKnobOffset({ x: kx, y: ky });
    // Forward is -ky
    setMobileMove(kx / MAX_RADIUS, -ky / MAX_RADIUS);
  };

  const onJoystickEnd = () => {
    joyOriginRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    setMobileMove(0, 0);
  };

  const onLookStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    lookLastRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onLookMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch || !lookLastRef.current) return;
    const dx = touch.clientX - lookLastRef.current.x;
    const dy = touch.clientY - lookLastRef.current.y;
    lookLastRef.current = { x: touch.clientX, y: touch.clientY };
    addMobileLookDelta(dx, dy);
  };

  const onLookEnd = () => {
    lookLastRef.current = null;
  };

  return (
    <div className="mobile-controls-layer" aria-hidden="true">
      {/* Bottom-left virtual joystick */}
      <div
        className="mobile-joystick-base"
        onTouchStart={onJoystickStart}
        onTouchMove={onJoystickMove}
        onTouchEnd={onJoystickEnd}
      >
        <div
          className="mobile-joystick-knob"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Transparent touch-look pad on center-right */}
      <div
        className="mobile-look-zone"
        onTouchStart={onLookStart}
        onTouchMove={onLookMove}
        onTouchEnd={onLookEnd}
      />
    </div>
  );
}
