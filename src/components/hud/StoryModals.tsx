'use client';

import { useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Flower2,
  Footprints,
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
import { ExplorationJournalModal } from '@/components/hud/ExplorationJournalModal';

export function StoryModals() {
  const nearbyLandmark = usePlayerStore((s) => s.nearbyLandmark);
  const nearbyFlower = usePlayerStore((s) => s.nearbyFlower);
  const spottedConstellation = usePlayerStore((s) => s.spottedConstellation);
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
  const setCollectionOpen = usePlayerStore((s) => s.setCollectionOpen);
  const setControlsHintVisible = usePlayerStore((s) => s.setControlsHintVisible);
  const setCloudConflict = usePlayerStore((s) => s.setCloudConflict);
  const collectFlower = usePlayerStore((s) => s.collectFlower);
  const collectConstellation = usePlayerStore((s) => s.collectConstellation);
  const clearFlowerToast = usePlayerStore((s) => s.clearFlowerToast);
  const teleportTo = usePlayerStore((s) => s.teleportTo);

  // Auto-dismiss flower/constellation toast after 4.2s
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
    !activeLandmark && !isCollectionOpen && !cloudConflict;

  return (
    <>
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

      {/* 2. Floating Action Prompts (Landmark, Collectible Flower & Night Constellation) */}
      {noBlockingModal &&
        (nearbyLandmark || nearbyFlower || spottedConstellation) && (
          <div className="nearby-prompts-stack">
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
            {nearbyLandmark && (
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

      {/* 4. Landmark Storybook Detail Modal */}
      {activeLandmark && (
        <div
          className="modal-backdrop"
          onClick={() => setActiveLandmark(null)}
          role="dialog"
          aria-modal="true"
        >
          <article className="story-modal" onClick={(e) => e.stopPropagation()}>
            <div
              className="story-modal-banner"
              style={{ background: activeLandmark.accentColor }}
            >
              <span className="story-area-pill">{activeLandmark.area}</span>
              <button
                type="button"
                className="icon-close-btn light"
                onClick={() => setActiveLandmark(null)}
                aria-label="關閉景點卡片"
              >
                <X size={18} />
              </button>
            </div>
            <div className="story-modal-body">
              <div className="story-heading-row">
                <div>
                  <h2 className="modal-title">{activeLandmark.nameZh}</h2>
                  <p className="modal-subtitle">{activeLandmark.nameEn}</p>
                </div>
                {visitedLandmarks.includes(activeLandmark.id) && (
                  <span className="visited-stamp">
                    <CheckCircle2 size={14} /> 已造訪
                  </span>
                )}
              </div>

              <p className="story-lead">{activeLandmark.shortDesc}</p>
              <p className="story-paragraph">{activeLandmark.story}</p>

              <div className="story-highlight-box">
                <Compass size={16} />
                <span>{activeLandmark.highlight}</span>
              </div>

              <div className="story-modal-actions">
                <button
                  type="button"
                  className="secondary-storybook-btn"
                  onClick={() => handleTeleportToLandmark(activeLandmark)}
                >
                  <MapPin size={15} />
                  <span>走到此景點前方</span>
                </button>
                <button
                  type="button"
                  className="primary-storybook-btn"
                  onClick={() => setActiveLandmark(null)}
                >
                  繼續漫步
                </button>
              </div>
            </div>
          </article>
        </div>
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
