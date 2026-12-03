'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flower2,
  MapPin,
  Sparkles,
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
import { usePlayerStore } from '@/store/usePlayerStore';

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
      aria-label={constellation.nameZh}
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

/** Badge 2 (Issue #9): Moomin in the center surrounded by a circular ring of glowing stars */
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
        {/* Outer golden orbit dashed ring */}
        <circle
          cx="130"
          cy="130"
          r="116"
          fill="none"
          stroke="#e3c068"
          strokeWidth="2.2"
          strokeDasharray="5 5"
        />
        {/* Deep Nordic night-sky medallion */}
        <circle
          cx="130"
          cy="130"
          r="104"
          fill="url(#starBadgeSky)"
          stroke="#e8c872"
          strokeWidth="3"
        />
        {/* Inner delicate constellation orbit ring */}
        <circle
          cx="130"
          cy="130"
          r="84"
          fill="none"
          stroke="rgba(214, 236, 255, 0.45)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        {/* Circular ring of 12 glowing 5-point & 4-point stars around Moomin */}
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
              {/* Small twinkling 4-point sparkle between main stars */}
              <path
                d={`M ${mx} ${my - 5.5} L ${mx + 1.6} ${my - 1.6} L ${mx + 5.5} ${my} L ${mx + 1.6} ${my + 1.6} L ${mx} ${my + 5.5} L ${mx - 1.6} ${my + 1.6} L ${mx - 5.5} ${my} L ${mx - 1.6} ${my - 1.6} Z`}
                fill="#dff0ff"
              />
              {/* Main 5-point star on the circular border */}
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
  const isCollectionOpen = usePlayerStore((s) => s.isCollectionOpen);
  const visitedLandmarks = usePlayerStore((s) => s.visitedLandmarks);
  const collectedFlowers = usePlayerStore((s) => s.collectedFlowers);
  const collectedConstellations = usePlayerStore((s) => s.collectedConstellations);
  const setCollectionOpen = usePlayerStore((s) => s.setCollectionOpen);
  const setActiveLandmark = usePlayerStore((s) => s.setActiveLandmark);

  // 0: Landmarks | 1: Pressed Flowers | 2: Seasonal Constellations | 3: Badges (dedicated tab!)
  const [spread, setSpread] = useState<number>(0);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);

  const flowerPreviews = useMemo(() => {
    if (!isCollectionOpen) return {} as Record<FlowerSpeciesId, string>;
    const map = {} as Record<FlowerSpeciesId, string>;
    for (const f of FLOWER_SPECIES) {
      map[f.id] = getFlowerPreviewDataUrl(f.id);
    }
    return map;
  }, [isCollectionOpen]);

  const turnPage = (targetSpread: number) => {
    if (targetSpread < 0 || targetSpread > 3 || targetSpread === spread) return;
    const dir = targetSpread > spread ? 'next' : 'prev';
    parkAudio.playPageTurn();
    setFlipDirection(dir);
    setSpread(targetSpread);
    setTimeout(() => {
      setFlipDirection(null);
    }, 460);
  };

  useEffect(() => {
    if (!isCollectionOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (spread < 3) turnPage(spread + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (spread > 0) turnPage(spread - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCollectionOpen, spread]);

  if (!isCollectionOpen) return null;

  const flowerBadgeUnlocked = collectedFlowers.length >= FLOWER_SPECIES.length;
  const starBadgeUnlocked =
    collectedConstellations.length >= CHARACTER_CONSTELLATIONS.length;
  const earnedBadgesCount =
    (flowerBadgeUnlocked ? 1 : 0) + (starBadgeUnlocked ? 1 : 0);

  const renderSeasonBlock = (seasonId: SeasonId) => {
    const meta = SEASONS.find((s) => s.id === seasonId)!;
    const list = getConstellationsBySeason(seasonId);
    return (
      <div key={seasonId} className="season-constellation-group">
        <div className="season-group-header">
          <span
            className="season-dot"
            style={{ background: meta.color }}
          />
          <strong>
            {meta.labelZh}季星空（{meta.monthsLabel}）
          </strong>
        </div>
        <div className="constellation-cards-row">
          {list.map((c) => {
            const owned = collectedConstellations.includes(c.id);
            return (
              <div
                key={c.id}
                className={`constellation-card ${owned ? 'is-owned' : 'is-locked'}`}
              >
                <ConstellationMiniChart constellation={c} collected={owned} />
                <strong className="constellation-card-name">
                  {owned ? c.nameZh : '？？？'}
                </strong>
                <span className="constellation-card-en">{c.nameEn}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="modal-backdrop"
      onClick={() => setCollectionOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="嚕嚕米谷探索手札"
    >
      <div
        className="journal-book-outer"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bookmark Ribbon Tabs & Close Button */}
        <div className="journal-top-bar">
          <div className="journal-tabs">
            <button
              id="journal-tab-landmarks"
              type="button"
              className={`journal-tab ${spread === 0 ? 'is-active' : ''}`}
              onClick={() => turnPage(0)}
            >
              <MapPin size={14} />
              <span>
                地標印章 ({visitedLandmarks.length}/{LANDMARKS.length})
              </span>
            </button>
            <button
              id="journal-tab-flowers"
              type="button"
              className={`journal-tab ${spread === 1 ? 'is-active' : ''}`}
              onClick={() => turnPage(1)}
            >
              <Flower2 size={14} />
              <span>
                壓花標本 ({collectedFlowers.length}/{FLOWER_SPECIES.length})
              </span>
            </button>
            <button
              id="journal-tab-constellations"
              type="button"
              className={`journal-tab ${spread === 2 ? 'is-active' : ''}`}
              onClick={() => turnPage(2)}
            >
              <Sparkles size={14} />
              <span>
                四季星座 ({collectedConstellations.length}/
                {CHARACTER_CONSTELLATIONS.length})
              </span>
            </button>
            <button
              id="journal-tab-badges"
              type="button"
              className={`journal-tab ${spread === 3 ? 'is-active' : ''}`}
              onClick={() => turnPage(3)}
            >
              <Award size={14} />
              <span>榮譽勳章 ({earnedBadgesCount}/2)</span>
            </button>
          </div>
          <button
            id="close-journal-btn"
            type="button"
            className="icon-close-btn light"
            onClick={() => setCollectionOpen(false)}
            aria-label="闔上探索手札"
          >
            <X size={18} />
          </button>
        </div>

        {/* Hardcover Open Book Spread (Fixed Size) */}
        <div className="journal-hardcover">
          <div className="journal-ribbon-bookmark" aria-hidden="true" />
          <div className="journal-pages-container">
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
                    <h2 className="journal-heading">嚕嚕米谷地標印章</h2>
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
                            <strong>{lm.nameZh}</strong>
                            <span>{lm.nameEn}</span>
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
                    <h2 className="journal-heading">孤獨山與梅薩村</h2>
                  </div>
                  <div className="journal-landmark-list">
                    {LANDMARKS.slice(6).map((lm) => {
                      const visited = visitedLandmarks.includes(lm.id);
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
                            <strong>{lm.nameZh}</strong>
                            <span>{lm.nameEn}</span>
                          </div>
                          {visited && (
                            <CheckCircle2 size={16} className="collection-check" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <p className="journal-footnote">
                    <BookOpen size={13} /> 翻至下一頁可欣賞「壓花標本冊」與「四季星座」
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
                    <h2 className="journal-heading">草地壓花標本冊</h2>
                  </div>
                  <p className="journal-intro">
                    漫步園區草地靠近花叢時，按 <kbd>F</kbd> 或點擊採花提示即可夾入本頁收藏。
                  </p>
                  <div className="herbarium-grid">
                    {FLOWER_SPECIES.slice(0, 4).map((fl) => {
                      const collected = collectedFlowers.includes(fl.id);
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
                                alt={fl.nameZh}
                                className="specimen-img"
                              />
                            )}
                          </div>
                          <strong className="specimen-name">
                            {collected ? fl.nameZh : '？？？'}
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
                    <h2 className="journal-heading">林間珍藏標本</h2>
                  </div>
                  <div className="herbarium-grid">
                    {FLOWER_SPECIES.slice(4).map((fl) => {
                      const collected = collectedFlowers.includes(fl.id);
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
                                alt={fl.nameZh}
                                className="specimen-img"
                              />
                            )}
                          </div>
                          <strong className="specimen-name">
                            {collected ? fl.nameZh : '？？？'}
                          </strong>
                          <span className="specimen-en">{fl.nameEn}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="herbarium-status-note">
                    已收集 <strong>{collectedFlowers.length}</strong> /{' '}
                    {FLOWER_SPECIES.length} 種壓花，集滿可於「榮譽勳章」分頁點亮嚕嚕米花環勳章！
                  </div>
                  <span className="journal-page-num">4</span>
                </section>
              </>
            )}

            {/* SPREAD 2: SEASONAL CONSTELLATIONS (Issue #9) */}
            {spread === 2 && (
              <>
                <section className="journal-page journal-page-left">
                  <div className="journal-page-header">
                    <span className="journal-chapter">
                      Chapter III · Constellations
                    </span>
                    <h2 className="journal-heading">春夏夜空星座圖鑑</h2>
                  </div>
                  <p className="journal-intro">
                    夜晚抬頭仰望星空對準角色星座，按 <kbd>G</kbd> 或點擊收錄（每季出現 3 座不同星座）。
                  </p>
                  {renderSeasonBlock('spring')}
                  {renderSeasonBlock('summer')}
                  <span className="journal-page-num">5</span>
                </section>

                <section className="journal-page journal-page-right">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Autumn & Winter Sky</span>
                    <h2 className="journal-heading">秋冬夜空星座圖鑑</h2>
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

            {/* SPREAD 3: DEDICATED BADGES TAB (Issue #9) */}
            {spread === 3 && (
              <>
                <section className="journal-page journal-page-left journal-badge-page">
                  <div className="journal-page-header center">
                    <span className="journal-chapter">Keepsake I · Herbarium</span>
                    <h2 className="journal-heading">嚕嚕米谷壓花勳章</h2>
                  </div>

                  <MoominFloralBadge unlocked={flowerBadgeUnlocked} />

                  {flowerBadgeUnlocked ? (
                    <div className="badge-earned-banner">
                      <strong>★ 已獲得壓花大師勳章 ★</strong>
                      <p>
                        已收集全部 {FLOWER_SPECIES.length} 種北歐花草壓花，將四季芬芳珍藏於手札中。
                      </p>
                    </div>
                  ) : (
                    <div className="badge-locked-note">
                      <strong>
                        壓花進度：{collectedFlowers.length} / {FLOWER_SPECIES.length}
                      </strong>
                      <p>
                        漫步草地收集全部 {FLOWER_SPECIES.length} 種壓花即可點亮圓形花環勳章！
                      </p>
                    </div>
                  )}
                  <span className="journal-page-num">7</span>
                </section>

                <section className="journal-page journal-page-right journal-badge-page">
                  <div className="journal-page-header center">
                    <span className="journal-chapter">Keepsake II · Starry Sky</span>
                    <h2 className="journal-heading">嚕嚕米谷星空勳章</h2>
                  </div>

                  <MoominStarryBadge unlocked={starBadgeUnlocked} />

                  {starBadgeUnlocked ? (
                    <div className="badge-earned-banner is-starry">
                      <strong>★ 已獲得星空觀測勳章 ★</strong>
                      <p>
                        已集滿春夏秋冬全部 {CHARACTER_CONSTELLATIONS.length} 座角色星座，漫天星斗圍繞著嚕嚕米閃耀！
                      </p>
                    </div>
                  ) : (
                    <div className="badge-locked-note">
                      <strong>
                        星座進度：{collectedConstellations.length} /{' '}
                        {CHARACTER_CONSTELLATIONS.length}
                      </strong>
                      <p>
                        於夜晚仰望四季星空，收錄全部 {CHARACTER_CONSTELLATIONS.length} 座角色星座即可點亮星環勳章！
                      </p>
                    </div>
                  )}
                  <span className="journal-page-num">8</span>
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
              disabled={spread === 0}
              onClick={() => turnPage(spread - 1)}
            >
              <ChevronLeft size={16} />
              <span>翻回上一頁</span>
            </button>
            <span className="journal-spread-indicator">
              第 {spread + 1} / 4 跨頁（可使用鍵盤 ← → 翻頁）
            </span>
            <button
              id="journal-next-page-btn"
              type="button"
              className="journal-turn-btn"
              disabled={spread === 3}
              onClick={() => turnPage(spread + 1)}
            >
              <span>翻至下一頁</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
