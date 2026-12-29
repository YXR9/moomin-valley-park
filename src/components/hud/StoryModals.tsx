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
  Zap,
} from 'lucide-react';
import {
  EYE_HEIGHT,
  findNearestLandmark,
  type Landmark,
} from '@/lib/coordinates';
import { GUEST_STORAGE_KEY, usePlayerStore } from '@/store/usePlayerStore';
import {
  evaluateActiveGreet,
  getDailyGreetSchedule,
  getTodayDateKey,
} from '@/lib/greetSchedule';
import { getBrowserHour } from '@/lib/timeOfDay';
import {
  getCharacterLocalized,
  getConstellationNameLocalized,
  getFlowerNameLocalized,
  getLocalizedLandmark,
  getOfficialLinkLabelLocalized,
  getPhotoCaptionLocalized,
  getSeasonLocalized,
  getUi,
  type Locale,
} from '@/lib/i18n';
import { ExplorationJournalModal } from '@/components/hud/ExplorationJournalModal';

export function StoryModals() {
  const locale = usePlayerStore((s) => s.locale);
  const nearbyLandmark = usePlayerStore((s) => s.nearbyLandmark);
  const nearbyFlower = usePlayerStore((s) => s.nearbyFlower);
  const spottedConstellation = usePlayerStore((s) => s.spottedConstellation);
  const nearbyGreetCharacter = usePlayerStore((s) => s.nearbyGreetCharacter);
  const isNearNoticeBoard = usePlayerStore((s) => s.isNearNoticeBoard);
  const isNoticeBoardOpen = usePlayerStore((s) => s.isNoticeBoardOpen);
  const nearbyBoatDock = usePlayerStore((s) => s.nearbyBoatDock);
  const boatRide = usePlayerStore((s) => s.boatRide);
  const cameraFlash = usePlayerStore((s) => s.cameraFlash);
  const electricShockAt = usePlayerStore((s) => s.electricShockAt);
  const [shockActive, setShockActive] = useState(false);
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
  const isIdleOrbit = usePlayerStore((s) => s.isIdleOrbit);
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

  const ui = getUi(locale);

  const electricShockText: Record<Locale, string> = {
    'zh-TW': '滋滋！被吸收閃電能量的溜溜電到了！',
    en: 'Bzzzt! Zapped by lightning-charged Hattifatteners!',
    es: '¡Bzzzt! ¡Los Hattifatteners cargados de rayos te electrocutaron!',
    de: 'Bzzzt! Von blitzgeladenen Hatifnatten elektrisiert!',
    ja: 'ビリビリ！雷のエネルギーを蓄えたニョロニョロに感電した！',
    ko: '찌릿! 번개 에너지를 머금은 해티패트너에게 감전됐어요!',
  };

  // Trigger visual flash + brief synthesized zap sound when shocked by rainy Hattifatteners
  useEffect(() => {
    if (!electricShockAt) return;
    setShockActive(true);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.12);
        osc.frequency.setValueAtTime(680, ctx.currentTime + 0.12);
        osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.24);
        gain.gain.setValueAtTime(0.11, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.26);
        osc.onended = () => {
          void ctx.close();
        };
      }
    } catch {
      // Ignore audio autoplay restrictions
    }
    const timer = setTimeout(() => setShockActive(false), 1650);
    return () => clearTimeout(timer);
  }, [electricShockAt]);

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
              alt="Moomin"
              width={64}
              height={64}
              className="loading-moomin"
            />
            <h2>{ui.loadingTitle}</h2>
            <p>{ui.loadingSubtitle}</p>
          </div>
        </div>
      )}

      {/* 1b. Idle Showcase / Panoramic Orbit Mode Pill */}
      {isIdleOrbit && noBlockingModal && isSceneReady && (
        <button
          id="idle-orbit-pill"
          type="button"
          className="idle-orbit-pill"
          onClick={() => window.dispatchEvent(new CustomEvent('moomin:exit-idle'))}
        >
          <Compass size={15} className="idle-orbit-spin" />
          <span>{ui.idleOrbitHint}</span>
        </button>
      )}

      {/* 1c. Hattifatteners Rainstorm Electric Shock Overlay & Toast */}
      {shockActive && (
        <>
          <div
            key={`shock-fx-${electricShockAt}`}
            className="electric-shock-overlay"
            aria-hidden="true"
          >
            <svg
              className="electric-shock-bolts"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <polyline
                points="0,12 12,18 6,28 19,33"
                fill="none"
                stroke="#e8fcff"
                strokeWidth="0.7"
              />
              <polyline
                points="100,15 86,22 93,31 79,38"
                fill="none"
                stroke="#e8fcff"
                strokeWidth="0.7"
              />
              <polyline
                points="0,84 14,76 9,68 22,63"
                fill="none"
                stroke="#e8fcff"
                strokeWidth="0.7"
              />
              <polyline
                points="100,82 85,74 91,65 78,60"
                fill="none"
                stroke="#e8fcff"
                strokeWidth="0.7"
              />
            </svg>
          </div>
          <div
            key={`shock-toast-${electricShockAt}`}
            className="electric-shock-toast"
            role="status"
            aria-live="assertive"
          >
            <Zap size={16} />
            <span>{electricShockText[locale]}</span>
          </div>
        </>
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
                  {ui.sailingTo(
                    boatRide.direction === 'to-island'
                      ? ui.sailingDestIsland
                      : ui.sailingDestMainland
                  )}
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
                <Anchor size={16} className="prompt-leading-icon" />
                <span className="prompt-main-text">
                  {nearbyBoatDock === 'mainland'
                    ? ui.boardToIsland
                    : ui.boardToMainland}
                  <span className="prompt-desktop-hint">
                    {' '}
                    · <kbd>B</kbd> {ui.pressKeyOrClickBoard}
                  </span>
                </span>
                <span className="prompt-mobile-cta" aria-hidden="true">
                  <ChevronRight size={15} />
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
                <Camera size={16} className="prompt-leading-icon" />
                <span className="prompt-main-text">
                  {ui.photoWithChar(
                    getCharacterLocalized(
                      locale,
                      nearbyGreetCharacter.id,
                      nearbyGreetCharacter.nameZh
                    ).name
                  )}
                  <span className="prompt-desktop-hint">
                    {' '}
                    · <kbd>P</kbd> {ui.pressKeyOrClickPhoto}
                  </span>
                </span>
                <span className="prompt-mobile-cta is-light" aria-hidden="true">
                  <ChevronRight size={15} />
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
                <CalendarDays size={16} className="prompt-leading-icon" />
                <span className="prompt-main-text">
                  {ui.viewNoticeBoardPrefix} <strong>{ui.noticeBoardName}</strong>
                  <span className="prompt-desktop-hint">
                    {' '}
                    · <kbd>E</kbd> {ui.pressKeyOrClickView}
                  </span>
                </span>
                <span className="prompt-mobile-cta" aria-hidden="true">
                  <ChevronRight size={15} />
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
                <Sparkles size={16} className="prompt-leading-icon" />
                <span className="prompt-main-text">
                  {collectedConstellations.includes(spottedConstellation.id)
                    ? ui.constellationOwned(
                        getSeasonLocalized(locale, spottedConstellation.season).name,
                        getConstellationNameLocalized(
                          locale,
                          spottedConstellation.id,
                          spottedConstellation.nameZh
                        )
                      )
                    : ui.constellationSpotted(
                        getSeasonLocalized(locale, spottedConstellation.season).name,
                        getConstellationNameLocalized(
                          locale,
                          spottedConstellation.id,
                          spottedConstellation.nameZh
                        )
                      )}
                  <span className="prompt-desktop-hint">
                    {' '}
                    · <kbd>G</kbd> {ui.pressKeyOrClickConstellation}
                  </span>
                </span>
                <span className="prompt-mobile-cta" aria-hidden="true">
                  <ChevronRight size={15} />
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
                <Flower2 size={16} className="prompt-leading-icon" />
                <span className="prompt-main-text">
                  {collectedFlowers.includes(nearbyFlower.id)
                    ? ui.flowerOwned(getFlowerNameLocalized(locale, nearbyFlower.id))
                    : ui.flowerSpotted(getFlowerNameLocalized(locale, nearbyFlower.id))}
                  <span className="prompt-desktop-hint">
                    {' '}
                    · <kbd>F</kbd> {ui.pressKeyOrClickFlower}
                  </span>
                </span>
                <span className="prompt-mobile-cta" aria-hidden="true">
                  <ChevronRight size={15} />
                </span>
              </button>
            )}
            {nearbyLandmark && !isNearNoticeBoard && (
              <button
                id="inspect-nearby-landmark-btn"
                type="button"
                className="nearby-prompt-btn is-landmark"
                onClick={() => setActiveLandmark(nearbyLandmark)}
              >
                <Sparkles size={16} className="prompt-leading-icon" />
                <span className="prompt-main-text">
                  {ui.arrivedAtLandmark(
                    getLocalizedLandmark(locale, nearbyLandmark).name
                  )}
                  <span className="prompt-desktop-hint">
                    {' '}
                    · <kbd>E</kbd> {ui.pressKeyOrClickStory}
                  </span>
                </span>
                <span className="prompt-mobile-cta" aria-hidden="true">
                  <ChevronRight size={15} />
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
          aria-label={ui.noticeBoardModalTitle}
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
                <h2 className="modal-title">{ui.noticeBoardModalTitle}</h2>
                <p className="modal-subtitle">{ui.noticeBoardModalSubtitle}</p>
              </div>
              <button
                id="close-notice-board-btn"
                type="button"
                className="icon-close-btn"
                onClick={() => setNoticeBoardOpen(false)}
                aria-label={ui.noticeBoardCloseAria}
              >
                <X size={18} />
              </button>
            </div>

            <div className="notice-schedule-grid">
              {schedule.map((slot) => {
                const isLive = activeGreet?.slot.hour === slot.hour;
                const isMoomin = slot.character.id === 'moomintroll';
                const charLoc = getCharacterLocalized(
                  locale,
                  slot.character.id,
                  slot.character.nameZh
                );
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
                      <strong>{charLoc.name}</strong>
                      <span className="notice-slot-en">{slot.character.nameEn}</span>
                    </div>
                    {isLive && (
                      <span className="notice-live-pill">{ui.noticeLiveNow}</span>
                    )}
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
              <strong>{ui.onboardingTitle}</strong>
            </div>
            <button
              type="button"
              className="icon-close-btn small"
              onClick={() => setControlsHintVisible(false)}
              aria-label={ui.onboardingCloseAria}
            >
              <X size={15} />
            </button>
          </div>
          <ul className="onboarding-list">
            <li>
              <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> {ui.onboardingWalk}{' '}
              <kbd>Shift</kbd> {ui.onboardingSprint}
            </li>
            <li>
              <MousePointerClick
                size={13}
                style={{ display: 'inline', verticalAlign: '-2px' }}
              />{' '}
              <strong>{ui.onboardingLookStrong}</strong> {ui.onboardingLookRest}
            </li>
            <li>
              {ui.onboardingFlowerPrefix} <kbd>F</kbd>{' '}
              <strong>{ui.onboardingFlowerStrong}</strong> {ui.onboardingFlowerSuffix}
            </li>
          </ul>
          <button
            id="start-exploring-btn"
            type="button"
            className="primary-storybook-btn"
            onClick={() => setControlsHintVisible(false)}
          >
            {ui.startExploringBtn}
          </button>
        </div>
      )}

      {/* 4. Landmark Storybook & Travel Guide Modal */}
      {activeLandmark && (
        <LandmarkStoryGuideModal
          locale={locale}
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
              alt="Moomin"
              width={56}
              height={56}
            />
            <h2 className="modal-title">{ui.cloudConflictTitle}</h2>
            <p className="story-paragraph">
              {ui.cloudConflictBodyBefore}
              <strong>
                {ui.nearLandmark(
                  getLocalizedLandmark(
                    locale,
                    findNearestLandmark(cloudConflict.posX, cloudConflict.posZ)
                      .landmark
                  ).name
                )}
              </strong>
              {ui.cloudConflictBodyAfter}
            </p>
            <div className="story-modal-actions">
              <button
                id="overwrite-cloud-btn"
                type="button"
                className="secondary-storybook-btn"
                onClick={handleOverwriteCloud}
              >
                {ui.overwriteCloudBtn}
              </button>
              <button
                id="resume-cloud-btn"
                type="button"
                className="primary-storybook-btn"
                onClick={handleResumeCloud}
              >
                {ui.resumeCloudBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function LandmarkStoryGuideModal({
  locale,
  landmark,
  visited,
  onClose,
  onTeleport,
}: {
  locale: Locale;
  landmark: Landmark;
  visited: boolean;
  onClose: () => void;
  onTeleport: () => void;
}) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const photos = landmark.photos ?? [];
  const guide = landmark.travelGuide;
  const ui = getUi(locale);
  const loc = getLocalizedLandmark(locale, landmark);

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
          <span className="story-area-pill">{loc.area}</span>
          <button
            type="button"
            className="icon-close-btn light"
            onClick={onClose}
            aria-label={ui.closeGuideAria}
          >
            <X size={18} />
          </button>
        </div>

        <div className="story-modal-scroll">
          <div className="story-modal-body">
            <div className="story-heading-row">
              <div>
                <h2 className="modal-title">{loc.name}</h2>
                <p className="modal-subtitle">{loc.subtitle}</p>
              </div>
              {visited && (
                <span className="visited-stamp">
                  <CheckCircle2 size={14} /> {ui.visitedStamp}
                </span>
              )}
            </div>

            {/* Real-World Park Photo Gallery */}
            {currentPhoto && (
              <div className="story-photo-gallery">
                <div className="story-photo-stage">
                  <img
                    src={currentPhoto.src}
                    alt={getPhotoCaptionLocalized(
                      locale,
                      currentPhoto.src,
                      currentPhoto.caption
                    )}
                    className="story-photo-main"
                  />
                  <span className="story-photo-badge">{ui.realPhotoBadge}</span>
                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="story-photo-nav prev"
                        onClick={() =>
                          setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)
                        }
                        aria-label={ui.prevPhotoAria}
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        className="story-photo-nav next"
                        onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                        aria-label={ui.nextPhotoAria}
                      >
                        <ChevronRight size={18} />
                      </button>
                      <span className="story-photo-counter">
                        {photoIdx + 1} / {photos.length}
                      </span>
                    </>
                  )}
                </div>
                <p className="story-photo-caption">
                  {getPhotoCaptionLocalized(
                    locale,
                    currentPhoto.src,
                    currentPhoto.caption
                  )}
                </p>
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
                        aria-label={`${idx + 1} / ${photos.length}`}
                      >
                        <img
                          src={ph.src}
                          alt={getPhotoCaptionLocalized(locale, ph.src, ph.caption)}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <p className="story-lead">{loc.shortDesc}</p>
            <p className="story-paragraph">{loc.story}</p>

            {guide && (
              <div className="story-guide-sections">
                {locale === 'zh-TW' && (
                  <>
                    <section className="story-guide-card">
                      <h3 className="story-guide-heading">
                        <BookOpen size={15} />
                        <span>{ui.guideOriginHeading}</span>
                      </h3>
                      <p className="story-guide-text">{guide.originStory}</p>
                    </section>

                    {guide.highlights.length > 0 && (
                      <section className="story-guide-card">
                        <h3 className="story-guide-heading">
                          <Sparkles size={15} />
                          <span>{ui.guideHighlightsHeading}</span>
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
                          <span>{ui.guideTipsHeading}</span>
                        </h3>
                        <ul className="story-guide-list">
                          {guide.visitorTips.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </section>
                    )}
                  </>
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
                        <span>
                          {getOfficialLinkLabelLocalized(
                            locale,
                            link.url,
                            link.label
                          )}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="story-highlight-box">
              <Compass size={16} />
              <span>{loc.highlight}</span>
            </div>

            <div className="story-modal-actions">
              <button
                type="button"
                className="secondary-storybook-btn"
                onClick={onTeleport}
              >
                <MapPin size={15} />
                <span>{ui.walkToLandmarkBtn}</span>
              </button>
              <button
                type="button"
                className="primary-storybook-btn"
                onClick={onClose}
              >
                {ui.continueWalkingBtn}
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
