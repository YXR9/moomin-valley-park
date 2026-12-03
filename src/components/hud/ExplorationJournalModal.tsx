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
  X,
} from 'lucide-react';
import { LANDMARKS } from '@/lib/coordinates';
import { FLOWER_SPECIES, type FlowerSpeciesId } from '@/lib/flowers';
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

/** Circular Floral Wreath + Moomin Pressed-Flower Badge */
function MoominFloralBadge({ unlocked }: { unlocked: boolean }) {
  const ringFlowers = [
    { angle: 0, color: '#f7dd5e', petal: '#fff9d6' },
    { angle: 30, color: '#e85947', petal: '#fad2cc' },
    { angle: 60, color: '#7db7e8', petal: '#dceefa' },
    { angle: 90, color: '#ffffff', petal: '#e8f0e6' },
    { angle: 120, color: '#f29a44', petal: '#fce2c2' },
    { angle: 150, color: '#f0a6ba', petal: '#fce1e8' },
    { angle: 180, color: '#f7dd5e', petal: '#fff9d6' },
    { angle: 210, color: '#e85947', petal: '#fad2cc' },
    { angle: 240, color: '#7db7e8', petal: '#dceefa' },
    { angle: 270, color: '#ffffff', petal: '#e8f0e6' },
    { angle: 300, color: '#f29a44', petal: '#fce2c2' },
    { angle: 330, color: '#f0a6ba', petal: '#fce1e8' },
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

        {/* Outer scalloped floral lace ring */}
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

        {/* Wreath leaves & blossoms around the circular border */}
        {ringFlowers.map((fl, idx) => {
          const rad = (fl.angle * Math.PI) / 180;
          const fx = 130 + Math.cos(rad) * 102;
          const fy = 130 + Math.sin(rad) * 102;
          const leafRad = ((fl.angle + 15) * Math.PI) / 180;
          const lx = 130 + Math.cos(leafRad) * 102;
          const ly = 130 + Math.sin(leafRad) * 102;

          return (
            <g key={idx}>
              {/* Small Nordic sage leaf between blossoms */}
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
              {/* 6-petal flower on circular lace border */}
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

      {/* Center Moomin Cutout Illustration */}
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
  const setCollectionOpen = usePlayerStore((s) => s.setCollectionOpen);
  const setActiveLandmark = usePlayerStore((s) => s.setActiveLandmark);

  // 0: Landmarks Spread | 1: Pressed Flowers Spread | 2: Floral Badge Spread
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
    if (targetSpread < 0 || targetSpread > 2 || targetSpread === spread) return;
    const dir = targetSpread > spread ? 'next' : 'prev';
    parkAudio.playPageTurn();
    setFlipDirection(dir);
    setSpread(targetSpread);
    setTimeout(() => {
      setFlipDirection(null);
    }, 460);
  };

  // Support left/right arrow keys for flipping pages while journal is open
  useEffect(() => {
    if (!isCollectionOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (spread < 2) turnPage(spread + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (spread > 0) turnPage(spread - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCollectionOpen, spread]);

  if (!isCollectionOpen) return null;

  const badgeUnlocked = collectedFlowers.length >= FLOWER_SPECIES.length;
  const remainingFlowers = Math.max(0, FLOWER_SPECIES.length - collectedFlowers.length);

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
              <span>地標印章 ({visitedLandmarks.length}/{LANDMARKS.length})</span>
            </button>
            <button
              id="journal-tab-flowers"
              type="button"
              className={`journal-tab ${spread === 1 ? 'is-active' : ''}`}
              onClick={() => turnPage(1)}
            >
              <Flower2 size={14} />
              <span>壓花標本 ({collectedFlowers.length}/{FLOWER_SPECIES.length})</span>
            </button>
            <button
              id="journal-tab-badge"
              type="button"
              className={`journal-tab ${spread === 2 ? 'is-active' : ''}`}
              onClick={() => turnPage(2)}
            >
              <Award size={14} />
              <span>{badgeUnlocked ? '壓花勳章 ★' : '榮譽勳章'}</span>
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

        {/* Hardcover Open Book Spread */}
        <div className="journal-hardcover">
          <div className="journal-ribbon-bookmark" aria-hidden="true" />
          <div className="journal-pages-container">
            {/* Animated 3D Turning Page Overlay */}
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
                    <BookOpen size={13} /> 點擊右側翻頁可查看「壓花標本頁」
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
                    漫步園區草地時靠近花叢，按 <kbd>F</kbd> 或點擊採花提示即可夾入本頁收藏。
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
                    目前已夾入 <strong>{collectedFlowers.length}</strong> /{' '}
                    {FLOWER_SPECIES.length} 種壓花標本，集滿全部即可在下一頁領取嚕嚕米壓花勳章！
                  </div>
                  <span className="journal-page-num">4</span>
                </section>
              </>
            )}

            {/* SPREAD 2: FLORAL MOOMIN BADGE PAGE */}
            {spread === 2 && (
              <>
                <section className="journal-page journal-page-left">
                  <div className="journal-page-header">
                    <span className="journal-chapter">Chapter III · Award</span>
                    <h2 className="journal-heading">壓花收藏清單</h2>
                  </div>
                  <div className="collection-progress-track">
                    <div
                      className="collection-progress-fill"
                      style={{
                        width: `${Math.round(
                          (collectedFlowers.length / FLOWER_SPECIES.length) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <ul className="badge-checklist">
                    {FLOWER_SPECIES.map((fl) => {
                      const done = collectedFlowers.includes(fl.id);
                      return (
                        <li
                          key={fl.id}
                          className={`badge-check-item ${done ? 'is-done' : ''}`}
                        >
                          <span
                            className="collection-color-dot"
                            style={{ background: fl.accentColor }}
                          />
                          <div className="badge-check-text">
                            <strong>{fl.nameZh}</strong>
                            <span>{done ? fl.note : '尚未於園區草地採集'}</span>
                          </div>
                          {done && (
                            <CheckCircle2 size={16} className="collection-check" />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <span className="journal-page-num">5</span>
                </section>

                <section className="journal-page journal-page-right journal-badge-page">
                  <div className="journal-page-header center">
                    <span className="journal-chapter">Moominvalley Keepsake</span>
                    <h2 className="journal-heading">嚕嚕米谷壓花勳章</h2>
                  </div>

                  <MoominFloralBadge unlocked={badgeUnlocked} />

                  {badgeUnlocked ? (
                    <div className="badge-earned-banner">
                      <strong>★ 已解鎖壓花大師勳章 ★</strong>
                      <p>
                        你已細心走遍嚕嚕米谷的每一片花草地，將北歐四季的芬芳永久珍藏於手札中。
                      </p>
                    </div>
                  ) : (
                    <div className="badge-locked-note">
                      <strong>還差 {remainingFlowers} 種壓花即可點亮勳章</strong>
                      <p>
                        繼續在公園草地與步道旁尋找尚未採集的花朵，集滿 {FLOWER_SPECIES.length}{' '}
                        種後即可點亮這枚嚕嚕米花環勳章！
                      </p>
                    </div>
                  )}
                  <span className="journal-page-num">6</span>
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
              第 {spread + 1} / 3 跨頁（可使用鍵盤 ← → 翻頁）
            </span>
            <button
              id="journal-next-page-btn"
              type="button"
              className="journal-turn-btn"
              disabled={spread === 2}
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
