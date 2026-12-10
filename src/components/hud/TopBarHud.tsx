'use client';

import { useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import {
  BookOpen,
  CloudCheck,
  CloudUpload,
  HelpCircle,
  LogIn,
  LogOut,
  Save,
  Volume2,
  VolumeX,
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

  return (
    <header className="topbar-hud">
      {/* Left: Park identity & current area */}
      <div className="topbar-group">
        <div className="park-brand-card">
          <h1 className="park-brand-title">Moominvalley Park</h1>
          <span className="park-area-tag">{nearestLoc.area}</span>
        </div>

        <button
          id="open-collection-btn"
          type="button"
          className="hud-pill-btn"
          onClick={() => setCollectionOpen(true)}
        >
          <BookOpen size={15} />
          <span>
            {ui.journalBtn} {visitedLandmarks.length}/{LANDMARKS.length}
          </span>
        </button>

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

      {/* Right: Guest / Google Account & Cloud Save */}
      <div className="topbar-group topbar-right">
        {user ? (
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
              <span className="account-sync-status">
                {saveStatus === 'saving' ? (
                  <>
                    <CloudUpload size={12} /> {ui.syncSaving}
                  </>
                ) : saveStatus === 'error' ? (
                  ui.syncLocal
                ) : (
                  <>
                    <CloudCheck size={12} /> {ui.syncCloud}
                  </>
                )}
              </span>
            </div>
            <button
              id="manual-save-btn"
              type="button"
              className="hud-small-btn"
              onClick={handleManualSave}
              title={ui.manualSaveTitle}
            >
              <Save size={14} />
              <span>{ui.manualSaveBtn}</span>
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
        )}
      </div>
    </header>
  );
}
