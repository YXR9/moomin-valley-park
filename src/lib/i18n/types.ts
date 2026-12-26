export type Locale = 'zh-TW' | 'en' | 'es' | 'de' | 'ja' | 'ko';

export interface LocaleMeta {
  id: Locale;
  nativeLabel: string;
  shortLabel: string;
  htmlLang: string;
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { id: 'zh-TW', nativeLabel: '繁體中文', shortLabel: '繁中', htmlLang: 'zh-Hant' },
  { id: 'en', nativeLabel: 'English', shortLabel: 'EN', htmlLang: 'en' },
  { id: 'es', nativeLabel: 'Español', shortLabel: 'ES', htmlLang: 'es' },
  { id: 'de', nativeLabel: 'Deutsch', shortLabel: 'DE', htmlLang: 'de' },
  { id: 'ja', nativeLabel: '日本語', shortLabel: '日本語', htmlLang: 'ja' },
  { id: 'ko', nativeLabel: '한국어', shortLabel: '한국어', htmlLang: 'ko' },
];

export const LOCALE_STORAGE_KEY = 'moomin_park_locale_v1';

export interface UiStrings {
  // TopBar
  journalBtn: string;
  soundOffTitle: string;
  soundOnTitle: string;
  helpTitle: string;
  languageTitle: string;
  syncSaving: string;
  syncLocal: string;
  syncCloud: string;
  manualSaveBtn: string;
  manualSaveTitle: string;
  signOutTitle: string;
  guestBadge: string;
  googleLoginBtn: string;
  oauthMissingTitle: string;
  oauthMissingDescPrefix: string;
  oauthMissingDescAnd: string;
  oauthMissingDescSuffix: string;
  gotItBtn: string;

  // TimeOfDay / Season / Weather HUD
  liveWeatherTooltip: (location: string) => string;
  adminTimeTooltip: string;
  testingChip: string;
  adminChip: string;
  adminPanelTitle: string;
  resetLiveBtn: string;
  resetLiveTitle: string;
  adminLogoutTitle: string;
  adjustTimeAria: string;
  weatherSectionLabel: (location: string, condLabel: string) => string;
  seasonSectionLabel: string;
  timelapsePause: string;
  timelapsePlay: string;
  seasonSuffix: string;

  // MiniMap
  minimapAria: string;
  nearLandmark: (name: string) => string;
  expandMapTitle: string;
  collapseMapTitle: string;
  showMapTitle: string;
  mobileMenuAria: string;
  mobileMenuTitle: string;
  clickExpandMap: string;
  exploredCount: (visited: number, total: number) => string;
  fullMapAria: string;
  fullMapTitle: string;
  fullMapSubtitle: string;
  closeFullMapAria: string;
  currentPosLegend: (name: string) => string;
  visitedLegend: string;
  unvisitedLegend: string;
  quickJumpLabel: string;

  // Loading & Prompts
  loadingTitle: string;
  loadingSubtitle: string;
  sailingTo: (dest: string) => string;
  sailingDestIsland: string;
  sailingDestMainland: string;
  boardToIsland: string;
  boardToMainland: string;
  pressKeyOrClickBoard: string;
  photoWithChar: (name: string) => string;
  pressKeyOrClickPhoto: string;
  viewNoticeBoardPrefix: string;
  noticeBoardName: string;
  pressKeyOrClickView: string;
  constellationOwned: (season: string, name: string) => string;
  constellationSpotted: (season: string, name: string) => string;
  pressKeyOrClickConstellation: string;
  flowerOwned: (name: string) => string;
  flowerSpotted: (name: string) => string;
  pressKeyOrClickFlower: string;
  arrivedAtLandmark: (name: string) => string;
  pressKeyOrClickStory: string;
  idleOrbitHint: string;

  // Notice Board Modal
  noticeBoardModalTitle: string;
  noticeBoardModalSubtitle: string;
  noticeBoardCloseAria: string;
  noticeLiveNow: string;
  noticePosterSubtitle: string;

  // Onboarding Card
  onboardingTitle: string;
  onboardingCloseAria: string;
  onboardingWalk: string;
  onboardingSprint: string;
  onboardingLookStrong: string;
  onboardingLookRest: string;
  onboardingFlowerPrefix: string;
  onboardingFlowerStrong: string;
  onboardingFlowerSuffix: string;
  startExploringBtn: string;

  // Cloud Conflict Modal
  cloudConflictTitle: string;
  cloudConflictBodyBefore: string;
  cloudConflictBodyAfter: string;
  overwriteCloudBtn: string;
  resumeCloudBtn: string;

  // Landmark Story Modal
  closeGuideAria: string;
  visitedStamp: string;
  realPhotoBadge: string;
  prevPhotoAria: string;
  nextPhotoAria: string;
  guideOriginHeading: string;
  guideHighlightsHeading: string;
  guideTipsHeading: string;
  walkToLandmarkBtn: string;
  continueWalkingBtn: string;

  // Exploration Journal Modal
  journalAria: string;
  tabLandmarks: string;
  tabFlowers: string;
  tabConstellations: string;
  tabBadges: string;
  tabPhotos: string;
  closeJournalAria: string;
  journalLandmarksLeftHeading: string;
  journalLandmarksRightHeading: string;
  journalLandmarksFootnote: string;
  journalFlowersLeftHeading: string;
  journalFlowersIntroPrefix: string;
  journalFlowersIntroSuffix: string;
  journalFlowersRightHeading: string;
  journalFlowersStatus: (count: number, total: number) => string;
  journalConstellationsLeftHeading: string;
  journalConstellationsIntroPrefix: string;
  journalConstellationsIntroSuffix: string;
  journalConstellationsRightHeading: string;
  seasonSkyHeader: (season: string, months: string) => string;
  badgeFlowerHeading: string;
  badgeFlowerEarnedTitle: string;
  badgeFlowerEarnedDesc: (total: number) => string;
  badgeFlowerProgress: (count: number, total: number) => string;
  badgeFlowerLockedDesc: (total: number) => string;
  badgeStarHeading: string;
  badgeStarEarnedTitle: string;
  badgeStarEarnedDesc: (total: number) => string;
  badgeStarProgress: (count: number, total: number) => string;
  badgeStarLockedDesc: (total: number) => string;
  albumLeftHeading: string;
  albumEmptyTitle: string;
  albumEmptyDescPrefix: string;
  albumEmptyDescSuffix: string;
  albumRightHeading: string;
  albumBlankTitle: string;
  albumBlankDesc: string;
  photoWithCaption: (name: string) => string;
  editFrameBtn: string;
  editFrameTitle: string;
  deletePhotoTitle: string;
  prevSpreadBtn: string;
  nextSpreadBtn: string;
  spreadIndicator: (current: number, total: number) => string;
  photoEditorTitle: string;
  photoEditorSubtitle: (name: string) => string;
  photoEditorCloseAria: string;
  noBorderBtn: string;
  applyBorderTitle: (flower: string) => string;
  uncollectedFlowerTitle: string;
  uncollectedFlowerLabel: string;
  doneApplyBtn: string;

  // Toasts
  toastFlowerAlreadyTitle: (name: string) => string;
  toastFlowerAlreadySub: string;
  toastFlowerBadgeTitle: string;
  toastFlowerBadgeSub: (total: number) => string;
  toastFlowerNewTitle: (name: string) => string;
  toastFlowerNewSub: (count: number, total: number) => string;
  toastConstellationAlreadyTitle: (name: string) => string;
  toastConstellationAlreadySub: (season: string) => string;
  toastConstellationBadgeTitle: string;
  toastConstellationBadgeSub: (total: number) => string;
  toastConstellationNewTitle: (season: string, name: string) => string;
  toastConstellationNewSub: (count: number, total: number) => string;
  toastPhotoTitle: (name: string) => string;
  toastPhotoSub: string;

  // Admin Login (/ru)
  adminEyebrow: string;
  adminDesc: string;
  adminUsernameLabel: string;
  adminUsernamePlaceholder: string;
  adminPasswordLabel: string;
  adminPasswordPlaceholder: string;
  adminLoginFailed: string;
  adminNetworkError: string;
  adminSubmitting: string;
  adminSubmitBtn: string;
  adminBackLink: string;
}
