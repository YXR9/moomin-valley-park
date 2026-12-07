'use client';

import { useEffect, useState } from 'react';
import {
  Anchor,
  Award,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Flower2,
  Footprints,
  Info,
  MapPin,
  MousePointerClick,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EYE_HEIGHT,
  findNearestLandmark,
  type Landmark,
} from '@/lib/coordinates';
import { GUEST_STORAGE_KEY, usePlayerStore } from '@/store/usePlayerStore';
import { getSeasonLabelZh } from '@/lib/constellations';
import {
  evaluateActiveGreet,
  getDailyGreetSchedule,
  getTodayDateKey,
} from '@/lib/greetSchedule';
import { getBrowserHour } from '@/lib/timeOfDay';
import { ExplorationJournalModal } from '@/components/hud/ExplorationJournalModal';

export function StoryModals() {
  const nearbyLandmark = usePlayerStore((s) => s.nearbyLandmark);
  const nearbyFlower = usePlayerStore((s) => s.nearbyFlower);
  const spottedConstellation = usePlayerStore((s) => s.spottedConstellation);
  const nearbyGreetCharacter = usePlayerStore((s) => s.nearbyGreetCharacter);
  const isNearNoticeBoard = usePlayerStore((s) => s.isNearNoticeBoard);
  const isNoticeBoardOpen = usePlayerStore((s) => s.isNoticeBoardOpen);
  const nearbyBoatDock = usePlayerStore((s) => s.nearbyBoatDock);
  const boatRide = usePlayerStore((s) => s.boatRide);
  const cameraFlash = usePlayerStore((s) => s.cameraFlash);
  const timeMode = usePlayerStore((s) => s.timeMode);
  const manualHour = usePlayerStore((s) => s.manualHour);
  const collectedFlowers = usePlayerStore((s) => s.collectedFlowers);
  const collectedConstellations = usePlayerStore((s) => s.collectedConstellations);
  const flowerToast = usePlayerStore((s) => s.flowerToast);
  const activeLandmark = usePlayerStore((s) => s.activeLandmark);
  const visitedLandmarks = usePlayerStore((s) => s.visitedLandmarks);
  const isCollectionOpen = usePlayerStore((s) => s.isCollectionOpen);
  const isControlsHintVisible = usePlayerStore((s) => s.isControlsHintVisible);
  const isSceneReady = usePlayerStore((s) => s.isSceneReady);
  const cloudConflict = usePlayerStore((s) => s.cloudConflict);

  const setActiveLandmark = usePlayerStore((s) => s.setActiveLandmark);
  const setNoticeBoardOpen = usePlayerStore((s) => s.setNoticeBoardOpen);
  const setCollectionOpen = usePlayerStore((s) => s.setCollectionOpen);
  const setControlsHintVisible = usePlayerStore((s) => s.setControlsHintVisible);
  const setCloudConflict = usePlayerStore((s) => s.setCloudConflict);
  const collectFlower = usePlayerStore((s) => s.collectFlower);
  const collectConstellation = usePlayerStore((s) => s.collectConstellation);
  const clearFlowerToast = usePlayerStore((s) => s.clearFlowerToast);
  const teleportTo = usePlayerStore((s) => s.teleportTo);

  // Auto-dismiss flower/constellation/photo toast after 4.2s
  useEffect(() => {
    if (!flowerToast) return;
    const timer = setTimeout(() => {
      clearFlowerToast();
    }, 4200);
    return () => clearTimeout(timer);
  }, [flowerToast, clearFlowerToast]);

  const handleTeleportToLandmark = (lm: Landmark) => {
    const targetX = lm.x + lm.spawnOffset[0];
    const targetZ = lm.z + lm.spawnOffset[1];
    const lookYaw = Math.atan2(-(lm.x - targetX), -(lm.z - targetZ));
    teleportTo(targetX, EYE_HEIGHT, targetZ, lookYaw);
    setActiveLandmark(null);
    setCollectionOpen(false);
  };

  const handleResumeCloud = () => {
    if (!cloudConflict) return;
    teleportTo(
      cloudConflict.posX,
      cloudConflict.posY || EYE_HEIGHT,
      cloudConflict.posZ,
      cloudConflict.yaw
    );
    try {
      window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(cloudConflict));
    } catch {
      // ignore
    }
    setCloudConflict(null);
  };

  const handleOverwriteCloud = () => {
    setCloudConflict(null);
    window.dispatchEvent(new CustomEvent('moomin:manual-save'));
  };

  const noBlockingModal =
    !activeLandmark &&
    !isCollectionOpen &&
    !isNoticeBoardOpen &&
    !cloudConflict;

  const schedule = getDailyGreetSchedule();
  const currentHour = timeMode === 'manual' ? manualHour : getBrowserHour();
  const activeGreet = evaluateActiveGreet(currentHour, schedule);

  return (
    <>
      {/* Camera Shutter White Flash Overlay */}
      {cameraFlash && <div className="camera-flash-overlay" aria-hidden="true" />}

      {/* 1. Initial Storybook Loading Curtain */}
      {!isSceneReady && (
        <div className="loading-curtain">
          <div className="loading-card">
            <img
              src="/images/moomin-marker.png"
              alt="嚕嚕米"
              width={64}
              height={64}
              className="loading-moomin"
            />
            <h2>正在翻開嚕嚕米谷繪本…</h2>
            <p>準備北歐松林、宮澤湖波光與園區步道</p>
          </div>
        </div>
      )}

      {/* 2. Floating Action Prompts */}
      {noBlockingModal &&
        (nearbyLandmark ||
          nearbyFlower ||
          spottedConstellation ||
          nearbyGreetCharacter ||
          isNearNoticeBoard ||
          nearbyBoatDock ||
          boatRide?.active) && (
          <div className="nearby-prompts-stack">
            {boatRide?.active && (
              <div className="nearby-prompt-btn is-boat is-sailing" role="status">
                <Anchor size={15} />
                <span>
                  正在乘船航向{' '}
                  <strong>
                    {boatRide.direction === 'to-island' ? '溜溜們的島' : '本島海岸碼頭'}
                  </strong>
                  …（可拖曳滑鼠環顧海景）
                </span>
              </div>
            )}
            {nearbyBoatDock && !boatRide?.active && (
              <button
                id="board-boat-btn"
                type="button"
                className="nearby-prompt-btn is-boat"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent('moomin:board-boat'))
                }
              >
                <Anchor size={15} />
                <span>
                  {nearbyBoatDock === 'mainland'
                    ? '搭乘木船前往 溜溜們的島'
                    : '搭乘木船返回 本島海岸碼頭'}{' '}
                  · 按 <kbd>B</kbd> 或點擊登船
                </span>
              </button>
            )}
            {nearbyGreetCharacter && (
              <button
                id="take-greet-photo-btn"
                type="button"
                className="nearby-prompt-btn is-photo"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent('moomin:capture-photo'))
                }
              >
                <Camera size={15} />
                <span>
                  與 <strong>{nearbyGreetCharacter.nameZh}</strong> 合照（橫式）· 按{' '}
                  <kbd>P</kbd> 或點擊拍照
                </span>
              </button>
            )}
            {isNearNoticeBoard && (
              <button
                id="open-notice-board-btn"
                type="button"
                className="nearby-prompt-btn is-board"
                onClick={() => setNoticeBoardOpen(true)}
              >
                <CalendarDays size={15} />
                <span>
                  查看 <strong>嚕嚕米之家每日角色見面會班表</strong> · 按{' '}
                  <kbd>E</kbd> 或點擊查看
                </span>
              </button>
            )}
            {spottedConstellation && (
              <button
                id="collect-constellation-btn"
                type="button"
                className={`nearby-prompt-btn is-constellation ${
                  collectedConstellations.includes(spottedConstellation.id)
                    ? 'is-owned'
                    : ''
                }`}
                onClick={() => collectConstellation(spottedConstellation)}
              >
                <Sparkles size={15} />
                <span>
                  {collectedConstellations.includes(spottedConstellation.id)
                    ? `已收錄「${getSeasonLabelZh(spottedConstellation.season)}季・${spottedConstellation.nameZh}」· 按 `
                    : `觀測到「${getSeasonLabelZh(spottedConstellation.season)}季・${spottedConstellation.nameZh}」· 按 `}
                  <kbd>G</kbd> 或點擊收錄星座
                </span>
              </button>
            )}
            {nearbyFlower && (
              <button
                id="pick-nearby-flower-btn"
                type="button"
                className={`nearby-prompt-btn is-flower ${
                  collectedFlowers.includes(nearbyFlower.id) ? 'is-owned' : ''
                }`}
                onClick={() => collectFlower(nearbyFlower)}
              >
                <Flower2 size={15} />
                <span>
                  {collectedFlowers.includes(nearbyFlower.id)
                    ? `已收藏「${nearbyFlower.nameZh}」· 按 `
                    : `發現「${nearbyFlower.nameZh}」· 按 `}
                  <kbd>F</kbd> 或點擊採摘壓花
                </span>
              </button>
            )}
            {nearbyLandmark && !isNearNoticeBoard && (
              <button
                id="inspect-nearby-landmark-btn"
                type="button"
                className="nearby-prompt-btn"
                onClick={() => setActiveLandmark(nearbyLandmark)}
              >
                <Sparkles size={15} />
                <span>
                  抵達 <strong>{nearbyLandmark.nameZh}</strong> · 按 <kbd>E</kbd>{' '}
                  或點擊查看故事
                </span>
              </button>
            )}
          </div>
        )}

      {/* 2c. Wooden Notice Board Daily Meet-and-Greet Schedule Modal */}
      {isNoticeBoardOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setNoticeBoardOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="嚕嚕米之家每日角色見面會班表"
        >
          <div
            className="notice-board-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="notice-board-header">
              <div>
                <span className="notice-board-eyebrow">
                  Moominhouse Meet & Greet · {getTodayDateKey()}
                </span>
                <h2 className="modal-title">嚕嚕米之家・今日角色見面會班表</h2>
                <p className="modal-subtitle">
                  09:00～17:00 每小時整點於屋前登場 10 分鐘（每日順序皆會變換，嚕嚕米共登場 3 場）
                </p>
              </div>
              <button
                id="close-notice-board-btn"
                type="button"
                className="icon-close-btn"
                onClick={() => setNoticeBoardOpen(false)}
                aria-label="關閉公告欄"
              >
                <X size={18} />
              </button>
            </div>

            <div className="notice-schedule-grid">
              {schedule.map((slot) => {
                const isLive = activeGreet?.slot.hour === slot.hour;
                const isMoomin = slot.character.id === 'moomintroll';
                return (
                  <div
                    key={slot.hour}
                    className={`notice-slot-card ${isLive ? 'is-live' : ''} ${
                      isMoomin ? 'is-moomin' : ''
                    }`}
                  >
                    <span className="notice-slot-time">{slot.timeLabel}</span>
                    <div className="notice-slot-char">
                      <span
                        className="collection-color-dot"
                        style={{ background: slot.character.accentColor }}
                      />
                      <strong>{slot.character.nameZh}</strong>
                      <span className="notice-slot-en">{slot.character.nameEn}</span>
                    </div>
                    {isLive && <span className="notice-live-pill">現在登場中！</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2b. Flower Picked / Badge Earned Toast */}
      {flowerToast && (
        <button
          type="button"
          className={`flower-toast ${flowerToast.isBadge ? 'is-badge' : ''}`}
          onClick={() => {
            clearFlowerToast();
            setCollectionOpen(true);
          }}
        >
          {flowerToast.isBadge ? <Award size={20} /> : <Flower2 size={18} />}
          <div className="flower-toast-text">
            <strong>{flowerToast.title}</strong>
            <span>{flowerToast.subtitle}</span>
          </div>
        </button>
      )}

      {/* 3. First-time Onboarding Controls Card */}
      {isControlsHintVisible && isSceneReady && !cloudConflict && (
        <div className="onboarding-card">
          <div className="onboarding-header">
            <div className="onboarding-title-row">
              <Footprints size={16} />
              <strong>歡迎以第一人稱漫步嚕嚕米主題公園</strong>
            </div>
            <button
              type="button"
              className="icon-close-btn small"
              onClick={() => setControlsHintVisible(false)}
              aria-label="關閉操作提示"
            >
              <X size={15} />
            </button>
          </div>
          <ul className="onboarding-list">
            <li>
              <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 或方向鍵步行探索（按住{' '}
              <kbd>Shift</kbd> 快步）
            </li>
            <li>
              <MousePointerClick
                size={13}
                style={{ display: 'inline', verticalAlign: '-2px' }}
              />{' '}
              <strong>按住滑鼠拖曳</strong>旋轉視角（雙擊畫面可鎖定滑鼠，<kbd>ESC</kbd> 解除）
            </li>
            <li>
              靠近草地花朵按 <kbd>F</kbd> 可<strong>採摘壓花</strong>夾入探索手札，集滿可獲得嚕嚕米花環勳章！
            </li>
          </ul>
          <button
            id="start-exploring-btn"
            type="button"
            className="primary-storybook-btn"
            onClick={() => setControlsHintVisible(false)}
          >
            開始散步探索
          </button>
        </div>
      )}

      {/* 4. Landmark Storybook & Travel Guide Modal */}
      {activeLandmark && (
        <LandmarkStoryGuideModal
          landmark={activeLandmark}
          visited={visitedLandmarks.includes(activeLandmark.id)}
          onClose={() => setActiveLandmark(null)}
          onTeleport={() => handleTeleportToLandmark(activeLandmark)}
        />
      )}

      {/* 5. Hardcover Book Exploration Journal Modal (Landmarks + Pressed Flowers + Badge) */}
      <ExplorationJournalModal />

      {/* 6. Cloud Progress Conflict Modal (after Google login) */}
      {cloudConflict && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="conflict-modal">
            <img
              src="/images/moomin-marker.png"
              alt="嚕嚕米"
              width={56}
              height={56}
            />
            <h2 className="modal-title">發現先前的雲端探索紀錄</h2>
            <p className="story-paragraph">
              您的 Google 帳號上次停留在{' '}
              <strong>
                {
                  findNearestLandmark(cloudConflict.posX, cloudConflict.posZ)
                    .landmark.nameZh
                }
                附近
              </strong>
              。您希望回到上次儲存的位置繼續探索，還是以目前所在位置覆蓋雲端紀錄？
            </p>
            <div className="story-modal-actions">
              <button
                id="overwrite-cloud-btn"
                type="button"
                className="secondary-storybook-btn"
                onClick={handleOverwriteCloud}
              >
                保留目前位置並覆蓋
              </button>
              <button
                id="resume-cloud-btn"
                type="button"
                className="primary-storybook-btn"
                onClick={handleResumeCloud}
              >
                回到上次停留位置
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function LandmarkStoryGuideModal({
  landmark,
  visited,
  onClose,
  onTeleport,
}: {
  landmark: Landmark;
  visited: boolean;
  onClose: () => void;
  onTeleport: () => void;
}) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const photos = landmark.photos ?? [];
  const guide = landmark.travelGuide;

  useEffect(() => {
    setPhotoIdx(0);
  }, [landmark.id]);

  const currentPhoto = photos[photoIdx] ?? null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <article
        className="story-modal story-modal-rich"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="story-modal-banner"
          style={{ background: landmark.accentColor }}
        >
          <span className="story-area-pill">{landmark.area}</span>
          <button
            type="button"
            className="icon-close-btn light"
            onClick={onClose}
            aria-label="關閉景點導覽"
          >
            <X size={18} />
          </button>
        </div>

        <div className="story-modal-scroll">
          <div className="story-modal-body">
            <div className="story-heading-row">
              <div>
                <h2 className="modal-title">{landmark.nameZh}</h2>
                <p className="modal-subtitle">{landmark.nameEn}</p>
              </div>
              {visited && (
                <span className="visited-stamp">
                  <CheckCircle2 size={14} /> 已造訪
                </span>
              )}
            </div>

            {/* Real-World Park Photo Gallery */}
            {currentPhoto && (
              <div className="story-photo-gallery">
                <div className="story-photo-stage">
                  <img
                    src={currentPhoto.src}
                    alt={currentPhoto.caption}
                    className="story-photo-main"
                  />
                  <span className="story-photo-badge">園區實景照片</span>
                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="story-photo-nav prev"
                        onClick={() =>
                          setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)
                        }
                        aria-label="上一張照片"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        className="story-photo-nav next"
                        onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                        aria-label="下一張照片"
                      >
                        <ChevronRight size={18} />
                      </button>
                      <span className="story-photo-counter">
                        {photoIdx + 1} / {photos.length}
                      </span>
                    </>
                  )}
                </div>
                <p className="story-photo-caption">{currentPhoto.caption}</p>
                {photos.length > 1 && (
                  <div className="story-photo-thumbs">
                    {photos.map((ph, idx) => (
                      <button
                        key={ph.src}
                        type="button"
                        className={`story-photo-thumb ${
                          idx === photoIdx ? 'is-active' : ''
                        }`}
                        onClick={() => setPhotoIdx(idx)}
                        aria-label={`查看第 ${idx + 1} 張照片`}
                      >
                        <img src={ph.src} alt={ph.caption} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <p className="story-lead">{landmark.shortDesc}</p>
            <p className="story-paragraph">{landmark.story}</p>

            {guide && (
              <div className="story-guide-sections">
                <section className="story-guide-card">
                  <h3 className="story-guide-heading">
                    <BookOpen size={15} />
                    <span>原著故事與建築背景</span>
                  </h3>
                  <p className="story-guide-text">{guide.originStory}</p>
                </section>

                {guide.highlights.length > 0 && (
                  <section className="story-guide-card">
                    <h3 className="story-guide-heading">
                      <Sparkles size={15} />
                      <span>必看亮點與設施導覽</span>
                    </h3>
                    <ul className="story-guide-list">
                      {guide.highlights.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {guide.visitorTips.length > 0 && (
                  <section className="story-guide-card is-tips">
                    <h3 className="story-guide-heading">
                      <Info size={15} />
                      <span>旅遊實用資訊（行前／園內攻略）</span>
                    </h3>
                    <ul className="story-guide-list">
                      {guide.visitorTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {guide.officialLinks && guide.officialLinks.length > 0 && (
                  <div className="story-official-links">
                    {guide.officialLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="story-official-link"
                      >
                        <ExternalLink size={13} />
                        <span>{link.label}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="story-highlight-box">
              <Compass size={16} />
              <span>{landmark.highlight}</span>
            </div>

            <div className="story-modal-actions">
              <button
                type="button"
                className="secondary-storybook-btn"
                onClick={onTeleport}
              >
                <MapPin size={15} />
                <span>走到此景點前方</span>
              </button>
              <button
                type="button"
                className="primary-storybook-btn"
                onClick={onClose}
              >
                繼續漫步
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
