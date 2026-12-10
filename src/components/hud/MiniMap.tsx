'use client';

import { Maximize2, Minimize2, Compass, Navigation } from 'lucide-react';
import {
  EYE_HEIGHT,
  LANDMARKS,
  findNearestLandmark,
  worldToMap,
  type Landmark,
} from '@/lib/coordinates';
import { getLocalizedLandmark, getUi } from '@/lib/i18n';
import { usePlayerStore } from '@/store/usePlayerStore';

function MoominMarker({
  u,
  v,
  yaw,
  isMoving,
  large = false,
}: {
  u: number;
  v: number;
  yaw: number;
  isMoving: boolean;
  large?: boolean;
}) {
  // In Three.js yaw=0 faces North (-Z => Up on map, 0deg CSS rotation)
  // Positive yaw turns left (West), so CSS clockwise rotation is -yaw
  const deg = (-yaw * 180) / Math.PI;
  const size = large ? 54 : 42;

  return (
    <div
      className={`moomin-marker-anchor ${isMoving ? 'is-walking' : ''}`}
      style={{
        left: `${u * 100}%`,
        top: `${v * 100}%`,
      }}
    >
      {/* Translucent viewing-direction cone */}
      <div
        className="moomin-fov-cone"
        style={{
          transform: `translate(-50%, -50%) rotate(${deg}deg)`,
          width: large ? '104px' : '78px',
          height: large ? '104px' : '78px',
        }}
      />
      {/* Cutout Moomin character marker */}
      <img
        src="/images/moomin-marker.png"
        alt="Moomin"
        width={size}
        height={size}
        className="moomin-marker-img"
        draggable={false}
      />
    </div>
  );
}

export function MiniMap() {
  const locale = usePlayerStore((s) => s.locale);
  const x = usePlayerStore((s) => s.x);
  const z = usePlayerStore((s) => s.z);
  const yaw = usePlayerStore((s) => s.yaw);
  const isMoving = usePlayerStore((s) => s.isMoving);
  const visitedLandmarks = usePlayerStore((s) => s.visitedLandmarks);
  const isMapExpanded = usePlayerStore((s) => s.isMapExpanded);
  const setMapExpanded = usePlayerStore((s) => s.setMapExpanded);
  const setActiveLandmark = usePlayerStore((s) => s.setActiveLandmark);
  const teleportTo = usePlayerStore((s) => s.teleportTo);

  const ui = getUi(locale);
  const { u, v } = worldToMap(x, z);
  const { landmark: nearest } = findNearestLandmark(x, z);
  const nearestName = getLocalizedLandmark(locale, nearest).name;

  const handleTeleport = (lm: Landmark) => {
    const targetX = lm.x + lm.spawnOffset[0];
    const targetZ = lm.z + lm.spawnOffset[1];
    // Face toward the landmark
    const lookYaw = Math.atan2(-(lm.x - targetX), -(lm.z - targetZ));
    teleportTo(targetX, EYE_HEIGHT, targetZ, lookYaw);
    setMapExpanded(false);
  };

  return (
    <>
      {/* Compact Bottom-Right MiniMap HUD */}
      <aside
        id="minimap-hud"
        className="minimap-card"
        aria-label={ui.minimapAria}
      >
        <div className="minimap-header">
          <div className="minimap-location-label">
            <Compass size={14} className="minimap-compass-icon" />
            <span>{ui.nearLandmark(nearestName)}</span>
          </div>
          <button
            id="expand-map-btn"
            type="button"
            className="minimap-icon-btn"
            onClick={() => setMapExpanded(true)}
            title={ui.expandMapTitle}
          >
            <Maximize2 size={14} />
          </button>
        </div>

        <div
          className="minimap-viewport"
          onClick={() => setMapExpanded(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setMapExpanded(true);
          }}
        >
          <img
            src="/images/park-map.png"
            alt={ui.fullMapTitle}
            className="minimap-image"
            draggable={false}
          />
          {LANDMARKS.map((lm) => {
            const visited = visitedLandmarks.includes(lm.id);
            const loc = getLocalizedLandmark(locale, lm);
            return (
              <span
                key={lm.id}
                className={`minimap-pin ${visited ? 'is-visited' : ''}`}
                style={{
                  left: `${lm.mapU * 100}%`,
                  top: `${lm.mapV * 100}%`,
                }}
                title={loc.name}
              />
            );
          })}
          <MoominMarker u={u} v={v} yaw={yaw} isMoving={isMoving} />
        </div>

        <div className="minimap-footer">
          <span>{ui.clickExpandMap}</span>
          <span>{ui.exploredCount(visitedLandmarks.length, LANDMARKS.length)}</span>
        </div>
      </aside>

      {/* Expanded Full-Screen Parchment Map Modal */}
      {isMapExpanded && (
        <div
          className="modal-backdrop"
          onClick={() => setMapExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label={ui.fullMapAria}
        >
          <div
            className="expanded-map-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 className="modal-title">{ui.fullMapTitle}</h2>
                <p className="modal-subtitle">{ui.fullMapSubtitle}</p>
              </div>
              <button
                id="close-expanded-map-btn"
                type="button"
                className="icon-close-btn"
                onClick={() => setMapExpanded(false)}
                aria-label={ui.closeFullMapAria}
              >
                <Minimize2 size={18} />
              </button>
            </div>

            <div className="expanded-map-stage">
              <img
                src="/images/park-map.png"
                alt={ui.fullMapTitle}
                className="expanded-map-image"
                draggable={false}
              />

              {LANDMARKS.map((lm) => {
                const visited = visitedLandmarks.includes(lm.id);
                const loc = getLocalizedLandmark(locale, lm);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    className={`expanded-pin ${visited ? 'is-visited' : ''}`}
                    style={{
                      left: `${lm.mapU * 100}%`,
                      top: `${lm.mapV * 100}%`,
                    }}
                    onClick={() => {
                      setMapExpanded(false);
                      setActiveLandmark(lm);
                    }}
                    title={`${loc.name} (${loc.subtitle})`}
                  >
                    <span
                      className="expanded-pin-dot"
                      style={{ background: lm.accentColor }}
                    />
                    <span className="expanded-pin-label">{loc.name}</span>
                  </button>
                );
              })}

              <MoominMarker u={u} v={v} yaw={yaw} isMoving={isMoving} large />
            </div>

            <div className="expanded-map-legend">
              <div className="legend-items">
                <span className="legend-item">
                  <img
                    src="/images/moomin-marker.png"
                    alt="Moomin"
                    width={24}
                    height={24}
                  />
                  {ui.currentPosLegend(nearestName)}
                </span>
                <span className="legend-item">
                  <span className="legend-dot visited" /> {ui.visitedLegend}
                </span>
                <span className="legend-item">
                  <span className="legend-dot unvisited" /> {ui.unvisitedLegend}
                </span>
              </div>
              <div className="quick-jump-bar">
                <span className="quick-jump-label">
                  <Navigation size={13} /> {ui.quickJumpLabel}
                </span>
                {LANDMARKS.slice(0, 5).map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    className="quick-jump-chip"
                    onClick={() => handleTeleport(lm)}
                  >
                    {getLocalizedLandmark(locale, lm).name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
