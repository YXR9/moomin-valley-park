'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flower2,
  MapPin,
  Palette,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { LANDMARKS } from '@/lib/coordinates';
import { FLOWER_SPECIES, type FlowerSpeciesId } from '@/lib/flowers';
import {
  CHARACTER_CONSTELLATIONS,
  SEASONS,
  getConstellationsBySeason,
  type ConstellationDef,
  type SeasonId,
} from '@/lib/constellations';
import {
  getBlueWhiteBellTexture,
  getCrownTulipTexture,
  getFernGrassTexture,
  getHostaWhiteUmbelTexture,
  getStarLilyTexture,
  getWhiteDaisyTexture,
  getYellowDaisyTexture,
} from '@/lib/plantTextures';
import { parkAudio } from '@/lib/audio';
import {
  getCharacterLocalized,
  getConstellationNameLocalized,
  getFlowerNameLocalized,
  getLocalizedLandmark,
  getSeasonLocalized,
  getUi,
  type Locale,
} from '@/lib/i18n';
import { usePlayerStore, type ParkPhoto } from '@/store/usePlayerStore';

function getFlowerPreviewDataUrl(id: FlowerSpeciesId): string {
  if (typeof document === 'undefined') return '';
  let tex;
  switch (id) {
    case 'yellow-daisy':
      tex = getYellowDaisyTexture();
      break;
    case 'hosta-umbel':
      tex = getHostaWhiteUmbelTexture();
      break;
    case 'white-daisy':
      tex = getWhiteDaisyTexture();
      break;
    case 'star-lily':
      tex = getStarLilyTexture();
      break;
    case 'crown-tulip':
      tex = getCrownTulipTexture();
      break;
    case 'blue-bell':
      tex = getBlueWhiteBellTexture();
      break;
    case 'forest-fern':
      tex = getFernGrassTexture();
      break;
  }
  const img = tex.image as HTMLCanvasElement | undefined;
  return img && typeof img.toDataURL === 'function' ? img.toDataURL() : '';
}

/** Mini SVG Star Chart Preview for each character constellation */
function ConstellationMiniChart({
  constellation,
  collected,
}: {
  constellation: ConstellationDef;
  collected: boolean;
}) {
  const toSvg = (u: number, v: number): [number, number] => [
    50 + u * 36,
    52 - v * 36,
  ];

  return (
    <svg
      viewBox="0 0 100 100"
      className="constellation-mini-svg"
      aria-label={constellation.nameEn}
    >
      {constellation.strokes.map((stroke, sIdx) => {
        const points = stroke
          .map(([u, v]) => toSvg(u, v).join(','))
          .join(' ');
        return (
          <g key={sIdx}>
            <polyline
              points={points}
              fill="none"
              stroke={collected ? '#cfe8ff' : '#8a99ad'}
              strokeWidth={collected ? '1.6' : '1.1'}
              strokeDasharray={collected ? undefined : '2.5 2.5'}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={collected ? 0.85 : 0.45}
            />
            {stroke.map(([u, v], pIdx) => {
              const [cx, cy] = toSvg(u, v);
              return (
                <circle
                  key={pIdx}
                  cx={cx}
                  cy={cy}
                  r={collected ? 2.1 : 1.3}
                  fill={collected ? '#fff3a8' : '#9aa8ba'}
                  opacity={collected ? 0.95 : 0.4}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/** Landscape Photo Card with Optional Pressed-Flower Decorative Border */
function LandscapePhotoFrame({
  locale,
  photo,
  flowerPreviews,
  onEdit,
  onDelete,
  large = false,
}: {
  locale: Locale;
  photo: ParkPhoto;
  flowerPreviews: Record<FlowerSpeciesId, string>;
  onEdit?: () => void;
  onDelete?: () => void;
  large?: boolean;
}) {
  const ui = getUi(locale);
  const charName = getCharacterLocalized(
    locale,
    photo.characterId,
    photo.characterNameZh
  ).name;
  const borderSrc = photo.borderFlowerId
    ? flowerPreviews[photo.borderFlowerId]
    : null;
  const dateLabel = (() => {
    try {
      const d = new Date(photo.takenAt);
      return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    } catch {
      return '';
    }
  })();

  return (
    <div
      className={`album-photo-card ${borderSrc ? 'has-flower-border' : ''} ${
        large ? 'is-large' : ''
      }`}
    >
      <div className="album-photo-stage">
        <img
          src={photo.imageDataUrl}
          alt={ui.photoWithCaption(charName)}
          className="album-photo-img"
        />
        {/* Decorative Pressed-Flower Border around the 4 corners & top/bottom edges */}
        {borderSrc && (
          <div className="photo-flower-border-layer" aria-hidden="true">
            <img src={borderSrc} alt="" className="pf-sticker pf-tl" />
            <img src={borderSrc} alt="" className="pf-sticker pf-tr" />
            <img src={borderSrc} alt="" className="pf-sticker pf-bl" />
            <img src={borderSrc} alt="" className="pf-sticker pf-br" />
            <img src={borderSrc} alt="" className="pf-sticker pf-tm" />
            <img src={borderSrc} alt="" className="pf-sticker pf-bm" />
          </div>
        )}
      </div>
      <div className="album-photo-meta">
        <div className="album-photo-caption">
          <strong>{ui.photoWithCaption(charName)}</strong>
          <span>{dateLabel}</span>
        </div>
        {onEdit && (
          <div className="album-photo-actions">
            <button
              type="button"
              className="album-action-btn"
              onClick={onEdit}
              title={ui.editFrameTitle}
            >
              <Palette size={12} />
              <span>{ui.editFrameBtn}</span>
            </button>
            {onDelete && (
              <button
                type="button"
                className="album-action-btn is-danger"
                onClick={onDelete}
                title={ui.deletePhotoTitle}
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** Badge 1: Circular Floral Wreath + Moomin Pressed-Flower Badge */
function MoominFloralBadge({ unlocked }: { unlocked: boolean }) {
  const ringFlowers = [
    { angle: 0, color: '#f7dd5e' },
    { angle: 30, color: '#e85947' },
    { angle: 60, color: '#7db7e8' },
    { angle: 90, color: '#ffffff' },
    { angle: 120, color: '#f29a44' },
    { angle: 150, color: '#f0a6ba' },
    { angle: 180, color: '#f7dd5e' },
    { angle: 210, color: '#e85947' },
    { angle: 240, color: '#7db7e8' },
    { angle: 270, color: '#ffffff' },
    { angle: 300, color: '#f29a44' },
    { angle: 330, color: '#f0a6ba' },
  ];

  return (
    <div className={`floral-badge-frame ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
      <svg
        viewBox="0 0 260 260"
        className="floral-badge-svg"
        aria-label="嚕嚕米谷壓花圓形花邊勳章"
      >
        <defs>
          <radialGradient id="badgeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffdf5" />
            <stop offset="72%" stopColor="#f7eed2" />
            <stop offset="100%" stopColor="#ebd8a7" />
          </radialGradient>
        </defs>
        <circle
          cx="130"
          cy="130"
          r="116"
          fill="none"
          stroke="#c9a155"
          strokeWidth="2.5"
          strokeDasharray="6 5"
        />
        <circle
          cx="130"
          cy="130"
          r="102"
          fill="url(#badgeGlow)"
          stroke="#4c7a5e"
          strokeWidth="3"
        />
        <circle
          cx="130"
          cy="130"
          r="84"
          fill="#fffef9"
          stroke="#d9b772"
          strokeWidth="2"
        />
        {ringFlowers.map((fl, idx) => {
          const rad = (fl.angle * Math.PI) / 180;
          const fx = 130 + Math.cos(rad) * 102;
          const fy = 130 + Math.sin(rad) * 102;
          const leafRad = ((fl.angle + 15) * Math.PI) / 180;
          const lx = 130 + Math.cos(leafRad) * 102;
          const ly = 130 + Math.sin(leafRad) * 102;

          return (
            <g key={idx}>
              <ellipse
                cx={lx}
                cy={ly}
                rx="9"
                ry="4.5"
                fill="#6ca169"
                stroke="#2d5a47"
                strokeWidth="1.2"
                transform={`rotate(${fl.angle + 105} ${lx} ${ly})`}
              />
              <g transform={`translate(${fx}, ${fy})`}>
                {[0, 60, 120, 180, 240, 300].map((pAng) => (
                  <ellipse
                    key={pAng}
                    cx={Math.cos((pAng * Math.PI) / 180) * 6.5}
                    cy={Math.sin((pAng * Math.PI) / 180) * 6.5}
                    rx="4.8"
                    ry="3.1"
                    fill={fl.color}
                    stroke="#2d4f3c"
                    strokeWidth="0.9"
                    transform={`rotate(${pAng} ${Math.cos((pAng * Math.PI) / 180) * 6.5} ${Math.sin((pAng * Math.PI) / 180) * 6.5})`}
                  />
                ))}
                <circle cx="0" cy="0" r="3.4" fill="#2b5748" />
              </g>
            </g>
          );
        })}
      </svg>
      <img
        src="/images/moomin-marker.png"
        alt="嚕嚕米"
        className="floral-badge-moomin"
        draggable={false}
      />
    </div>
  );
}

/** Badge 2: Moomin in the center surrounded by a circular ring of glowing stars */
function MoominStarryBadge({ unlocked }: { unlocked: boolean }) {
  const starAngles = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div className={`floral-badge-frame ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
      <svg
        viewBox="0 0 260 260"
        className="floral-badge-svg"
        aria-label="嚕嚕米谷星空圓環勳章"
      >
        <defs>
          <radialGradient id="starBadgeSky" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1b5ea3" />
            <stop offset="68%" stopColor="#0e4582" />
            <stop offset="100%" stopColor="#092d59" />
          </radialGradient>
        </defs>
        <circle
          cx="130"
          cy="130"
          r="116"
          fill="none"
          stroke="#e3c068"
          strokeWidth="2.2"
          strokeDasharray="5 5"
        />
        <circle
          cx="130"
          cy="130"
          r="104"
          fill="url(#starBadgeSky)"
          stroke="#e8c872"
          strokeWidth="3"
        />
        <circle
          cx="130"
          cy="130"
          r="84"
          fill="none"
          stroke="rgba(214, 236, 255, 0.45)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        {starAngles.map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const sx = 130 + Math.cos(rad) * 102;
          const sy = 130 + Math.sin(rad) * 102;
          const midRad = ((deg + 15) * Math.PI) / 180;
          const mx = 130 + Math.cos(midRad) * 95;
          const my = 130 + Math.sin(midRad) * 95;
          const isGold = idx % 2 === 0;

          return (
            <g key={idx}>
              <path
                d={`M ${mx} ${my - 5.5} L ${mx + 1.6} ${my - 1.6} L ${mx + 5.5} ${my} L ${mx + 1.6} ${my + 1.6} L ${mx} ${my + 5.5} L ${mx - 1.6} ${my + 1.6} L ${mx - 5.5} ${my} L ${mx - 1.6} ${my - 1.6} Z`}
                fill="#dff0ff"
              />
              <polygon
                points="0,-10 2.9,-3.2 10,-3.2 4.2,1.2 6.4,8.2 0,4.1 -6.4,8.2 -4.2,1.2 -10,-3.2 -2.9,-3.2"
                transform={`translate(${sx}, ${sy}) scale(${isGold ? 1.05 : 0.88})`}
                fill={isGold ? '#fae062' : '#fffdf0'}
                stroke="#0c3463"
                strokeWidth="0.9"
              />
            </g>
          );
        })}
      </svg>
      <img
        src="/images/moomin-marker.png"
        alt="嚕嚕米"
        className="floral-badge-moomin"
        draggable={false}
      />
    </div>
  );
}

export function ExplorationJournalModal() {
  const locale = usePlayerStore((s) => s.locale);
  const isCollectionOpen = usePlayerStore((s) => s.isCollectionOpen);
  const visitedLandmarks = usePlayerStore((s) => s.visitedLandmarks);
  const collectedFlowers = usePlayerStore((s) => s.collectedFlowers);
  const collectedConstellations = usePlayerStore((s) => s.collectedConstellations);
  const savedPhotos = usePlayerStore((s) => s.savedPhotos);
  const setCollectionOpen = usePlayerStore((s) => s.setCollectionOpen);
  const setActiveLandmark = usePlayerStore((s) => s.setActiveLandmark);
  const updatePhotoBorder = usePlayerStore((s) => s.updatePhotoBorder);
  const deletePhoto = usePlayerStore((s) => s.deletePhoto);

  const ui = getUi(locale);

  // Spreads:
  // 0: Landmarks | 1: Pressed Flowers | 2: Constellations | 3: Badges | 4+: Photo Album (2 per page = 4 per spread)
  const albumSpreadCount = Math.max(1, Math.ceil(savedPhotos.length / 4));
  const totalSpreads = 4 + albumSpreadCount;
  const maxSpread = totalSpreads - 1;

  const [spread, setSpread] = useState<number>(0);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('left');
  const [isMobileSinglePage, setIsMobileSinglePage] = useState<boolean>(false);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobileSinglePage(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Auto-scroll active chapter tab into view when flipping across chapters
  const activeTabKey = spread >= 4 ? 4 : spread;
  useEffect(() => {
    if (!isCollectionOpen || !tabsRef.current) return;
    const activeEl = tabsRef.current.querySelector<HTMLElement>('.journal-tab.is-active');
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeTabKey, isCollectionOpen]);

  // Clamp spread if photos were deleted
  useEffect(() => {
    if (spread > maxSpread) {
      setSpread(maxSpread);
      setMobileSide('left');
    }
  }, [spread, maxSpread]);

  const flowerPreviews = useMemo(() => {
    if (!isCollectionOpen) return {} as Record<FlowerSpeciesId, string>;
    const map = {} as Record<FlowerSpeciesId, string>;
    for (const f of FLOWER_SPECIES) {
      map[f.id] = getFlowerPreviewDataUrl(f.id);
    }
    return map;
  }, [isCollectionOpen]);

  const turnPage = (targetSpread: number, targetSide: 'left' | 'right' = 'left') => {
    if (targetSpread < 0 || targetSpread > maxSpread) return;
    if (targetSpread === spread && (!isMobileSinglePage || targetSide === mobileSide)) {
      return;
    }
    const currentIdx = spread * 2 + (mobileSide === 'right' ? 1 : 0);
    const nextIdx = targetSpread * 2 + (targetSide === 'right' ? 1 : 0);
    const dir = nextIdx >= currentIdx ? 'next' : 'prev';
    parkAudio.playPageTurn();
    setFlipDirection(dir);
    setSpread(targetSpread);
    setMobileSide(targetSide);
    setTimeout(() => {
      setFlipDirection(null);
    }, 460);
  };

  const stepPage = (delta: 1 | -1) => {
    if (!isMobileSinglePage) {
      turnPage(spread + delta, 'left');
      return;
    }
    if (delta === 1) {
      if (mobileSide === 'left') {
        turnPage(spread, 'right');
      } else if (spread < maxSpread) {
        turnPage(spread + 1, 'left');
      }
    } else {
      if (mobileSide === 'right') {
        turnPage(spread, 'left');
      } else if (spread > 0) {
        turnPage(spread - 1, 'right');
      }
    }
  };

  useEffect(() => {
    if (!isCollectionOpen || editingPhotoId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepPage(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPage(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCollectionOpen, spread, maxSpread, editingPhotoId, isMobileSinglePage, mobileSide]);

  if (!isCollectionOpen) return null;

  const flowerBadgeUnlocked = collectedFlowers.length >= FLOWER_SPECIES.length;
  const starBadgeUnlocked =
    collectedConstellations.length >= CHARACTER_CONSTELLATIONS.length;
  const earnedBadgesCount =
    (flowerBadgeUnlocked ? 1 : 0) + (starBadgeUnlocked ? 1 : 0);

  const editingPhoto = editingPhotoId
    ? savedPhotos.find((p) => p.id === editingPhotoId) ?? null
    : null;

  const renderSeasonBlock = (seasonId: SeasonId) => {
    const meta = SEASONS.find((s) => s.id === seasonId)!;
    const sLoc = getSeasonLocalized(locale, seasonId);
    const list = getConstellationsBySeason(seasonId);
    return (
      <div key={seasonId} className="season-constellation-group">
        <div className="season-group-header">
          <span className="season-dot" style={{ background: meta.color }} />
          <strong>{ui.seasonSkyHeader(sLoc.name, sLoc.months)}</strong>
        </div>
        <div className="constellation-cards-row">
          {list.map((c) => {
            const owned = collectedConstellations.includes(c.id);
            const cName = getConstellationNameLocalized(locale, c.id, c.nameZh);
            return (
              <div
                key={c.id}
                className={`constellation-card ${owned ? 'is-owned' : 'is-locked'}`}
              >
                <ConstellationMiniChart constellation={c} collected={owned} />
                <strong className="constellation-card-name">
                  {owned ? cName : '？？？'}
                </strong>
                <span className="constellation-card-en">{c.nameEn}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Current Photo Album Spread slicing (2 photos on Left Page, 2 photos on Right Page)
  const albumSpreadIndex = Math.max(0, spread - 4);
  const leftPhotos = savedPhotos.slice(
    albumSpreadIndex * 4,
    albumSpreadIndex * 4 + 2
  );
  const rightPhotos = savedPhotos.slice(
    albumSpreadIndex * 4 + 2,
    albumSpreadIndex * 4 + 4
  );

  return (
    <div
      className="modal-backdrop journal-backdrop"
      onClick={() => setCollectionOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={ui.journalAria}
    >
      <div
        className="journal-book-outer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bookmark Ribbon Tabs & Close Button */}
        <div className="journal-top-bar">
          <div ref={tabsRef} className="journal-tabs">
            <button
              id="journal-tab-landmarks"
              type="button"
              className={`journal-tab tab-blue ${spread === 0 ? 'is-active' : ''}`}
              onClick={() => turnPage(0)}
              title={`${ui.tabLandmarks} (${visitedLandmarks.length}/${LANDMARKS.length})`}
              aria-label={`${ui.tabLandmarks} (${visitedLandmarks.length}/${LANDMARKS.length})`}
            >
              <MapPin size={14} className="journal-tab-icon" />
              {spread === 0 && (
                <span className="journal-tab-label">
                  {ui.tabLandmarks} ({visitedLandmarks.length}/{LANDMARKS.length})
                </span>
              )}
            </button>
            <button
              id="journal-tab-flowers"
              type="button"
              className={`journal-tab tab-rose ${spread === 1 ? 'is-active' : ''}`}
              onClick={() => turnPage(1)}
              title={`${ui.tabFlowers} (${collectedFlowers.length}/${FLOWER_SPECIES.length})`}
              aria-label={`${ui.tabFlowers} (${collectedFlowers.length}/${FLOWER_SPECIES.length})`}
            >
              <Flower2 size={14} className="journal-tab-icon" />
              {spread === 1 && (
                <span className="journal-tab-label">
                  {ui.tabFlowers} ({collectedFlowers.length}/{FLOWER_SPECIES.length})
                </span>
              )}
            </button>
            <button
              id="journal-tab-constellations"
              type="button"
              className={`journal-tab tab-yellow ${spread === 2 ? 'is-active' : ''}`}
              onClick={() => turnPage(2)}
              title={`${ui.tabConstellations} (${collectedConstellations.length}/${CHARACTER_CONSTELLATIONS.length})`}
              aria-label={`${ui.tabConstellations} (${collectedConstellations.length}/${CHARACTER_CONSTELLATIONS.length})`}
            >
              <Sparkles size={14} className="journal-tab-icon" />
              {spread === 2 && (
                <span className="journal-tab-label">
                  {ui.tabConstellations} ({collectedConstellations.length}/
                  {CHARACTER_CONSTELLATIONS.length})
                </span>
              )}
            </button>
            <button
              id="journal-tab-badges"
              type="button"
              className={`journal-tab tab-mint ${spread === 3 ? 'is-active' : ''}`}
              onClick={() => turnPage(3)}
              title={`${ui.tabBadges} (${earnedBadgesCount}/2)`}
              aria-label={`${ui.tabBadges} (${earnedBadgesCount}/2)`}
            >
              <Award size={14} className="journal-tab-icon" />
              {spread === 3 && (
                <span className="journal-tab-label">
                  {ui.tabBadges} ({earnedBadgesCount}/2)
                </span>
              )}
            </button>
            <button
              id="journal-tab-photos"
              type="button"
              className={`journal-tab tab-terracotta ${spread >= 4 ? 'is-active' : ''}`}
              onClick={() => turnPage(4)}
              title={`${ui.tabPhotos} (${savedPhotos.length})`}
              aria-label={`${ui.tabPhotos} (${savedPhotos.length})`}
            >
              <Camera size={14} className="journal-tab-icon" />
              {spread >= 4 && (
                <span className="journal-tab-label">
                  {ui.tabPhotos} ({savedPhotos.length})
                </span>
              )}
            </button>
          </div>
          <button
            id="close-journal-btn"
            type="button"
            className="icon-close-btn light"
            onClick={() => setCollectionOpen(false)}
            aria-label={ui.closeJournalAria}
          >
            <X size={18} />
          </button>
        </div>

        {/* Hardcover Open Book Spread (Desktop: 2 pages, Mobile: 1 page at a time) */}
        <div className="journal-hardcover">
          <div className="journal-ribbon-bookmark" aria-hidden="true" />
          <div
            className={`journal-pages-container ${
              isMobileSinglePage ? `mobile-single-page mobile-show-${mobileSide}` : ''
            }`}
            onTouchStart={(e) => {
              if (!isMobileSinglePage) return;
              const t = e.touches[0];
              if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              if (!isMobileSinglePage || !touchStartRef.current) return;
              const t = e.changedTouches[0];
              if (!t) return;
              const dx = t.clientX - touchStartRef.current.x;
              const dy = t.clientY - touchStartRef.current.y;
              touchStartRef.current = null;
              if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                if (dx < 0) stepPage(1);
                else stepPage(-1);
              }
            }}
          >
            {isMobileSinglePage && (
              <div className="journal-mobile-left-peek" aria-hidden="true" />
            )}
            {flipDirection && (
              <div
                className={`journal-turning-leaf ${
                  flipDirection === 'next' ? 'flip-next' : 'flip-prev'
                }`}
                aria-hidden="true"
              />
            )}

            {/* SPREAD 0: LANDMARKS */}
            {spread === 0 && (
              <>
                <section className="journal-page journal-page-left">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Chapter I · Landmarks</span>
                    <h2 className="journal-heading">
                      {ui.journalLandmarksLeftHeading}
                    </h2>
                  </div>
                  <div className="collection-progress-track">
                    <div
                      className="collection-progress-fill"
                      style={{
                        width: `${Math.round(
                          (visitedLandmarks.length / LANDMARKS.length) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="journal-landmark-list">
                    {LANDMARKS.slice(0, 6).map((lm) => {
                      const visited = visitedLandmarks.includes(lm.id);
                      const loc = getLocalizedLandmark(locale, lm);
                      return (
                        <button
                          key={lm.id}
                          type="button"
                          className={`journal-stamp-card ${visited ? 'is-visited' : ''}`}
                          onClick={() => {
                            setCollectionOpen(false);
                            setActiveLandmark(lm);
                          }}
                        >
                          <span
                            className="collection-color-dot"
                            style={{ background: lm.accentColor }}
                          />
                          <div className="journal-stamp-info">
                            <strong>{loc.name}</strong>
                            <span>{loc.subtitle}</span>
                          </div>
                          {visited && (
                            <CheckCircle2 size={16} className="collection-check" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <span className="journal-page-num">1</span>
                </section>

                <section className="journal-page journal-page-right">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Moominvalley & Metsä</span>
                    <h2 className="journal-heading">
                      {ui.journalLandmarksRightHeading}
                    </h2>
                  </div>
                  <div className="journal-landmark-list">
                    {LANDMARKS.slice(6).map((lm) => {
                      const visited = visitedLandmarks.includes(lm.id);
                      const loc = getLocalizedLandmark(locale, lm);
                      return (
                        <button
                          key={lm.id}
                          type="button"
                          className={`journal-stamp-card ${visited ? 'is-visited' : ''}`}
                          onClick={() => {
                            setCollectionOpen(false);
                            setActiveLandmark(lm);
                          }}
                        >
                          <span
                            className="collection-color-dot"
                            style={{ background: lm.accentColor }}
                          />
                          <div className="journal-stamp-info">
                            <strong>{loc.name}</strong>
                            <span>{loc.subtitle}</span>
                          </div>
                          {visited && (
                            <CheckCircle2 size={16} className="collection-check" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="journal-footnote">
                    <BookOpen size={13} /> {ui.journalLandmarksFootnote}
                  </p>
                  <span className="journal-page-num">2</span>
                </section>
              </>
            )}

            {/* SPREAD 1: PRESSED FLOWERS HERBARIUM */}
            {spread === 1 && (
              <>
                <section className="journal-page journal-page-left">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Chapter II · Herbarium</span>
                    <h2 className="journal-heading">
                      {ui.journalFlowersLeftHeading}
                    </h2>
                  </div>
                  <p className="journal-intro">
                    {ui.journalFlowersIntroPrefix} <kbd>F</kbd>{' '}
                    {ui.journalFlowersIntroSuffix}
                  </p>
                  <div className="herbarium-grid">
                    {FLOWER_SPECIES.slice(0, 4).map((fl) => {
                      const collected = collectedFlowers.includes(fl.id);
                      const fName = getFlowerNameLocalized(locale, fl.id);
                      return (
                        <div
                          key={fl.id}
                          className={`herbarium-specimen ${
                            collected ? 'is-collected' : 'is-missing'
                          }`}
                        >
                          <span
                            className="washi-tape"
                            style={{ background: fl.tapeColor }}
                          />
                          <div className="specimen-art-box">
                            {flowerPreviews[fl.id] && (
                              <img
                                src={flowerPreviews[fl.id]}
                                alt={fName}
                                className="specimen-img"
                              />
                            )}
                          </div>
                          <strong className="specimen-name">
                            {collected ? fName : '？？？'}
                          </strong>
                          <span className="specimen-en">{fl.nameEn}</span>
                        </div>
                      );
                    })}
                  </div>
                  <span className="journal-page-num">3</span>
                </section>

                <section className="journal-page journal-page-right">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Pressed Flowers</span>
                    <h2 className="journal-heading">
                      {ui.journalFlowersRightHeading}
                    </h2>
                  </div>
                  <div className="herbarium-grid">
                    {FLOWER_SPECIES.slice(4).map((fl) => {
                      const collected = collectedFlowers.includes(fl.id);
                      const fName = getFlowerNameLocalized(locale, fl.id);
                      return (
                        <div
                          key={fl.id}
                          className={`herbarium-specimen ${
                            collected ? 'is-collected' : 'is-missing'
                          }`}
                        >
                          <span
                            className="washi-tape"
                            style={{ background: fl.tapeColor }}
                          />
                          <div className="specimen-art-box">
                            {flowerPreviews[fl.id] && (
                              <img
                                src={flowerPreviews[fl.id]}
                                alt={fName}
                                className="specimen-img"
                              />
                            )}
                          </div>
                          <strong className="specimen-name">
                            {collected ? fName : '？？？'}
                          </strong>
                          <span className="specimen-en">{fl.nameEn}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="herbarium-status-note">
                    {ui.journalFlowersStatus(
                      collectedFlowers.length,
                      FLOWER_SPECIES.length
                    )}
                  </div>
                  <span className="journal-page-num">4</span>
                </section>
              </>
            )}

            {/* SPREAD 2: SEASONAL CONSTELLATIONS */}
            {spread === 2 && (
              <>
                <section className="journal-page journal-page-left">
                  <div className="journal-page-header">
                    <span className="journal-chapter">
                      Chapter III · Constellations
                    </span>
                    <h2 className="journal-heading">
                      {ui.journalConstellationsLeftHeading}
                    </h2>
                  </div>
                  <p className="journal-intro">
                    {ui.journalConstellationsIntroPrefix} <kbd>G</kbd>{' '}
                    {ui.journalConstellationsIntroSuffix}
                  </p>
                  {renderSeasonBlock('spring')}
                  {renderSeasonBlock('summer')}
                  <span className="journal-page-num">5</span>
                </section>

                <section className="journal-page journal-page-right">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Autumn & Winter Sky</span>
                    <h2 className="journal-heading">
                      {ui.journalConstellationsRightHeading}
                    </h2>
                  </div>
                  <div className="collection-progress-track">
                    <div
                      className="collection-progress-fill"
                      style={{
                        width: `${Math.round(
                          (collectedConstellations.length /
                            CHARACTER_CONSTELLATIONS.length) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                  {renderSeasonBlock('autumn')}
                  {renderSeasonBlock('winter')}
                  <span className="journal-page-num">6</span>
                </section>
              </>
            )}

            {/* SPREAD 3: DEDICATED BADGES TAB */}
            {spread === 3 && (
              <>
                <section className="journal-page journal-page-left journal-badge-page">
                  <div className="journal-page-header center">
                    <span className="journal-chapter">Keepsake I · Herbarium</span>
                    <h2 className="journal-heading">{ui.badgeFlowerHeading}</h2>
                  </div>

                  <MoominFloralBadge unlocked={flowerBadgeUnlocked} />

                  {flowerBadgeUnlocked ? (
                    <div className="badge-earned-banner">
                      <strong>{ui.badgeFlowerEarnedTitle}</strong>
                      <p>{ui.badgeFlowerEarnedDesc(FLOWER_SPECIES.length)}</p>
                    </div>
                  ) : (
                    <div className="badge-locked-note">
                      <strong>
                        {ui.badgeFlowerProgress(
                          collectedFlowers.length,
                          FLOWER_SPECIES.length
                        )}
                      </strong>
                      <p>{ui.badgeFlowerLockedDesc(FLOWER_SPECIES.length)}</p>
                    </div>
                  )}
                  <span className="journal-page-num">7</span>
                </section>

                <section className="journal-page journal-page-right journal-badge-page">
                  <div className="journal-page-header center">
                    <span className="journal-chapter">Keepsake II · Starry Sky</span>
                    <h2 className="journal-heading">{ui.badgeStarHeading}</h2>
                  </div>

                  <MoominStarryBadge unlocked={starBadgeUnlocked} />

                  {starBadgeUnlocked ? (
                    <div className="badge-earned-banner is-starry">
                      <strong>{ui.badgeStarEarnedTitle}</strong>
                      <p>
                        {ui.badgeStarEarnedDesc(CHARACTER_CONSTELLATIONS.length)}
                      </p>
                    </div>
                  ) : (
                    <div className="badge-locked-note">
                      <strong>
                        {ui.badgeStarProgress(
                          collectedConstellations.length,
                          CHARACTER_CONSTELLATIONS.length
                        )}
                      </strong>
                      <p>
                        {ui.badgeStarLockedDesc(CHARACTER_CONSTELLATIONS.length)}
                      </p>
                    </div>
                  )}
                  <span className="journal-page-num">8</span>
                </section>
              </>
            )}

            {/* SPREAD 4+: MULTI-PAGE PHOTO ALBUM (2 photos per page = 4 per spread) */}
            {spread >= 4 && (
              <>
                <section className="journal-page journal-page-left">
                  <div className="journal-page-header">
                    <span className="journal-chapter">
                      Chapter IV · Photo Album ({albumSpreadIndex + 1}/
                      {albumSpreadCount})
                    </span>
                    <h2 className="journal-heading">{ui.albumLeftHeading}</h2>
                  </div>

                  {savedPhotos.length === 0 ? (
                    <div className="album-empty-state">
                      <Camera size={34} />
                      <strong>{ui.albumEmptyTitle}</strong>
                      <p>
                        {ui.albumEmptyDescPrefix} <kbd>P</kbd>{' '}
                        {ui.albumEmptyDescSuffix}
                      </p>
                    </div>
                  ) : (
                    <div className="album-page-stack">
                      {leftPhotos.map((photo) => (
                        <LandscapePhotoFrame
                          key={photo.id}
                          locale={locale}
                          photo={photo}
                          flowerPreviews={flowerPreviews}
                          onEdit={() => setEditingPhotoId(photo.id)}
                          onDelete={() => deletePhoto(photo.id)}
                        />
                      ))}
                    </div>
                  )}
                  <span className="journal-page-num">
                    {9 + albumSpreadIndex * 2}
                  </span>
                </section>

                <section className="journal-page journal-page-right">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Memories & Pressed Frames</span>
                    <h2 className="journal-heading">{ui.albumRightHeading}</h2>
                  </div>

                  {rightPhotos.length > 0 ? (
                    <div className="album-page-stack">
                      {rightPhotos.map((photo) => (
                        <LandscapePhotoFrame
                          key={photo.id}
                          locale={locale}
                          photo={photo}
                          flowerPreviews={flowerPreviews}
                          onEdit={() => setEditingPhotoId(photo.id)}
                          onDelete={() => deletePhoto(photo.id)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="album-empty-state subtle">
                      <Flower2 size={28} />
                      <strong>{ui.albumBlankTitle}</strong>
                      <p>{ui.albumBlankDesc}</p>
                    </div>
                  )}
                  <span className="journal-page-num">
                    {10 + albumSpreadIndex * 2}
                  </span>
                </section>
              </>
            )}
          </div>

          {/* Page Navigation Controls */}
          <div className="journal-nav-footer">
            <button
              id="journal-prev-page-btn"
              type="button"
              className="journal-turn-btn"
              disabled={
                isMobileSinglePage
                  ? spread === 0 && mobileSide === 'left'
                  : spread === 0
              }
              onClick={() => stepPage(-1)}
            >
              <ChevronLeft size={16} />
              <span>{ui.prevSpreadBtn}</span>
            </button>
            <span className="journal-spread-indicator">
              {isMobileSinglePage
                ? `${spread * 2 + (mobileSide === 'left' ? 1 : 2)} / ${totalSpreads * 2}`
                : ui.spreadIndicator(spread + 1, totalSpreads)}
            </span>
            <button
              id="journal-next-page-btn"
              type="button"
              className="journal-turn-btn"
              disabled={
                isMobileSinglePage
                  ? spread === maxSpread && mobileSide === 'right'
                  : spread === maxSpread
              }
              onClick={() => stepPage(1)}
            >
              <span>{ui.nextSpreadBtn}</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Pressed-Flower Photo Border Editor Overlay */}
      {editingPhoto && (
        <div
          className="photo-editor-backdrop"
          onClick={() => setEditingPhotoId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={ui.photoEditorTitle}
        >
          <div
            className="photo-editor-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3 className="modal-title">{ui.photoEditorTitle}</h3>
                <p className="modal-subtitle">
                  {ui.photoEditorSubtitle(
                    getCharacterLocalized(
                      locale,
                      editingPhoto.characterId,
                      editingPhoto.characterNameZh
                    ).name
                  )}
                </p>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setEditingPhotoId(null)}
                aria-label={ui.photoEditorCloseAria}
              >
                <X size={18} />
              </button>
            </div>

            <LandscapePhotoFrame
              locale={locale}
              photo={editingPhoto}
              flowerPreviews={flowerPreviews}
              large
            />

            <div className="editor-flower-picker">
              <button
                type="button"
                className={`editor-flower-chip ${
                  editingPhoto.borderFlowerId === null ? 'is-active' : ''
                }`}
                onClick={() => updatePhotoBorder(editingPhoto.id, null)}
              >
                <span>{ui.noBorderBtn}</span>
              </button>

              {FLOWER_SPECIES.map((fl) => {
                const isCollected = collectedFlowers.includes(fl.id);
                const isSelected = editingPhoto.borderFlowerId === fl.id;
                const fName = getFlowerNameLocalized(locale, fl.id);
                return (
                  <button
                    key={fl.id}
                    type="button"
                    disabled={!isCollected}
                    className={`editor-flower-chip ${
                      isSelected ? 'is-active' : ''
                    } ${!isCollected ? 'is-locked' : ''}`}
                    onClick={() => updatePhotoBorder(editingPhoto.id, fl.id)}
                    title={
                      isCollected
                        ? ui.applyBorderTitle(fName)
                        : ui.uncollectedFlowerTitle
                    }
                  >
                    {flowerPreviews[fl.id] && (
                      <img
                        src={flowerPreviews[fl.id]}
                        alt={fName}
                        width={26}
                        height={26}
                      />
                    )}
                    <span>{isCollected ? fName : ui.uncollectedFlowerLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="story-modal-actions">
              <button
                type="button"
                className="primary-storybook-btn"
                onClick={() => setEditingPhotoId(null)}
              >
                {ui.doneApplyBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
