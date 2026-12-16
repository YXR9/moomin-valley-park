'use client';

import { useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import {
  BookOpen,
  CloudCheck,
  CloudOff,
  CloudUpload,
  HelpCircle,
  LogIn,
  LogOut,
  Menu,
  Save,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LANDMARKS, findNearestLandmark } from '@/lib/coordinates';
import { getLocalizedLandmark, getUi } from '@/lib/i18n';
import { usePlayerStore } from '@/store/usePlayerStore';
import { parkAudio } from '@/lib/audio';
import { TimeOfDayControl } from '@/components/hud/TimeOfDayControl';
import { LanguageSwitcher } from '@/components/hud/LanguageSwitcher';

interface TopBarHudProps {
  user: {
    id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
  googleAuthConfigured: boolean;
  isAdmin: boolean;
}

export function TopBarHud({
  user,
  googleAuthConfigured,
  isAdmin,
}: TopBarHudProps) {
  const [showOAuthNotice, setShowOAuthNotice] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const locale = usePlayerStore((s) => s.locale);
  const x = usePlayerStore((s) => s.x);
  const z = usePlayerStore((s) => s.z);
  const visitedLandmarks = usePlayerStore((s) => s.visitedLandmarks);
  const soundEnabled = usePlayerStore((s) => s.soundEnabled);
  const saveStatus = usePlayerStore((s) => s.saveStatus);
  const setSoundEnabled = usePlayerStore((s) => s.setSoundEnabled);
  const setCollectionOpen = usePlayerStore((s) => s.setCollectionOpen);
  const setControlsHintVisible = usePlayerStore((s) => s.setControlsHintVisible);

  const ui = getUi(locale);
  const { landmark: nearest } = findNearestLandmark(x, z);
  const nearestLoc = getLocalizedLandmark(locale, nearest);

  const handleToggleSound = () => {
    const next = parkAudio.toggle();
    setSoundEnabled(next);
  };

  const handleGoogleLogin = () => {
    if (!googleAuthConfigured) {
      setShowOAuthNotice((v) => !v);
      return;
    }
    void signIn('google');
  };

  const handleManualSave = () => {
    window.dispatchEvent(new CustomEvent('moomin:manual-save'));
  };

  const renderAccountControls = () =>
    user ? (
      <div className="account-card">
        {user.image ? (
          <img
            src={user.image}
            alt={user.name ?? 'Google'}
            className="account-avatar"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="account-avatar-fallback">
            {(user.name ?? 'M').slice(0, 1)}
          </div>
        )}
        <div className="account-meta">
          <span className="account-name">{user.name ?? user.email}</span>
          <span
            className="account-sync-status"
            title={
              saveStatus === 'saving'
                ? ui.syncSaving
                : saveStatus === 'error'
                  ? ui.syncLocal
                  : ui.syncCloud
            }
          >
            {saveStatus === 'saving' ? (
              <>
                <CloudUpload size={13} className="account-sync-icon" />
                <span className="account-sync-text">{ui.syncSaving}</span>
              </>
            ) : saveStatus === 'error' ? (
              <>
                <CloudOff size={13} className="account-sync-icon" />
                <span className="account-sync-text">{ui.syncLocal}</span>
              </>
            ) : (
              <>
                <CloudCheck size={13} className="account-sync-icon" />
                <span className="account-sync-text">{ui.syncCloud}</span>
              </>
            )}
          </span>
        </div>
        <button
          id="manual-save-btn"
          type="button"
          className="hud-small-btn account-save-btn"
          onClick={handleManualSave}
          title={ui.manualSaveTitle}
        >
          <Save size={14} />
          <span className="account-save-text">{ui.manualSaveBtn}</span>
        </button>
        <button
          id="signout-btn"
          type="button"
          className="hud-small-btn is-subtle"
          onClick={() => void signOut()}
          title={ui.signOutTitle}
        >
          <LogOut size={14} />
        </button>
      </div>
    ) : (
      <div className="guest-auth-wrapper">
        <span className="guest-badge">{ui.guestBadge}</span>
        <button
          id="google-signin-btn"
          type="button"
          className="google-login-btn"
          onClick={handleGoogleLogin}
        >
          <LogIn size={15} />
          <span>{ui.googleLoginBtn}</span>
        </button>

        {showOAuthNotice && (
          <div className="oauth-setup-popover">
            <p className="oauth-popover-title">{ui.oauthMissingTitle}</p>
            <p className="oauth-popover-desc">
              {ui.oauthMissingDescPrefix}
              <code>GOOGLE_CLIENT_ID</code>
              {ui.oauthMissingDescAnd}
              <code>GOOGLE_CLIENT_SECRET</code>
              {ui.oauthMissingDescSuffix}
            </p>
            <button
              type="button"
              className="hud-small-btn"
              onClick={() => setShowOAuthNotice(false)}
            >
              {ui.gotItBtn}
            </button>
          </div>
        )}
      </div>
    );

  return (
    <header className="topbar-hud">
      {/* Left: Park identity & Desktop HUD controls */}
      <div className="topbar-group">
        <div className="park-brand-card">
          <span className="park-brand-dot" aria-hidden="true" />
          <h1 className="park-brand-title">Moominvalley Park</h1>
          <span className="park-area-tag">{nearestLoc.area}</span>
        </div>

        <button
          id="open-collection-btn"
          type="button"
          className="hud-pill-btn desktop-hud-only"
          onClick={() => setCollectionOpen(true)}
        >
          <BookOpen size={15} />
          <span>
            {ui.journalBtn} {visitedLandmarks.length}/{LANDMARKS.length}
          </span>
        </button>

        <div className="desktop-hud-only desktop-hud-inline">
          <TimeOfDayControl isAdmin={isAdmin} />
          <LanguageSwitcher />
          <button
            id="toggle-sound-btn"
            type="button"
            className={`hud-icon-pill ${soundEnabled ? 'is-active' : ''}`}
            onClick={handleToggleSound}
            title={soundEnabled ? ui.soundOffTitle : ui.soundOnTitle}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            id="toggle-help-btn"
            type="button"
            className="hud-icon-pill"
            onClick={() => setControlsHintVisible(true)}
            title={ui.helpTitle}
          >
            <HelpCircle size={16} />
          </button>
        </div>
      </div>

      {/* Right: Desktop Account Bar & Mobile Compact Actions */}
      <div className="topbar-group topbar-right">
        <div className="desktop-hud-only">{renderAccountControls()}</div>

        {/* Mobile Scene-First Compact Bar (Journal shortcut + Menu toggle) */}
        <div className="mobile-hud-only mobile-topbar-actions">
          <button
            type="button"
            className="hud-pill-btn mobile-compact-pill"
            onClick={() => {
              setMobileMenuOpen(false);
              setCollectionOpen(true);
            }}
            aria-label={ui.journalBtn}
          >
            <BookOpen size={15} />
            <span>
              {visitedLandmarks.length}/{LANDMARKS.length}
            </span>
          </button>

          <button
            id="mobile-menu-toggle-btn"
            type="button"
            className={`hud-icon-pill mobile-compact-icon ${mobileMenuOpen ? 'is-active' : ''}`}
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={ui.mobileMenuAria}
            aria-expanded={mobileMenuOpen}
            title={ui.mobileMenuTitle}
          >
            {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Drawer (keeps 3D scene unobstructed by default) */}
      {mobileMenuOpen && (
        <div className="mobile-hud-drawer mobile-hud-only" role="region" aria-label={ui.mobileMenuTitle}>
          <div className="mobile-drawer-header">
            <span className="mobile-drawer-area">{nearestLoc.area}</span>
            <div className="mobile-drawer-quick-icons">
              <button
                type="button"
                className={`hud-icon-pill mobile-compact-icon ${soundEnabled ? 'is-active' : ''}`}
                onClick={handleToggleSound}
                title={soundEnabled ? ui.soundOffTitle : ui.soundOnTitle}
              >
                {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
              <button
                type="button"
                className="hud-icon-pill mobile-compact-icon"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setControlsHintVisible(true);
                }}
                title={ui.helpTitle}
              >
                <HelpCircle size={15} />
              </button>
            </div>
          </div>

          <div className="mobile-drawer-row">
            <TimeOfDayControl isAdmin={isAdmin} />
            <LanguageSwitcher />
          </div>

          <div className="mobile-drawer-account">{renderAccountControls()}</div>
        </div>
      )}
    </header>
  );
}
