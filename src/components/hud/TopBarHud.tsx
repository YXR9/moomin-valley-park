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
import { usePlayerStore } from '@/store/usePlayerStore';
import { parkAudio } from '@/lib/audio';
import { TimeOfDayControl } from '@/components/hud/TimeOfDayControl';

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

  const x = usePlayerStore((s) => s.x);
  const z = usePlayerStore((s) => s.z);
  const visitedLandmarks = usePlayerStore((s) => s.visitedLandmarks);
  const soundEnabled = usePlayerStore((s) => s.soundEnabled);
  const saveStatus = usePlayerStore((s) => s.saveStatus);
  const setSoundEnabled = usePlayerStore((s) => s.setSoundEnabled);
  const setCollectionOpen = usePlayerStore((s) => s.setCollectionOpen);
  const setControlsHintVisible = usePlayerStore((s) => s.setControlsHintVisible);

  const { landmark: nearest } = findNearestLandmark(x, z);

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
          <span className="park-area-tag">{nearest.area}</span>
        </div>

        <button
          id="open-collection-btn"
          type="button"
          className="hud-pill-btn"
          onClick={() => setCollectionOpen(true)}
        >
          <BookOpen size={15} />
          <span>
            探索手札 {visitedLandmarks.length}/{LANDMARKS.length}
          </span>
        </button>

        <TimeOfDayControl isAdmin={isAdmin} />

        <button
          id="toggle-sound-btn"
          type="button"
          className={`hud-icon-pill ${soundEnabled ? 'is-active' : ''}`}
          onClick={handleToggleSound}
          title={soundEnabled ? '關閉森林環境音' : '開啟森林環境音與腳步聲'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        <button
          id="toggle-help-btn"
          type="button"
          className="hud-icon-pill"
          onClick={() => setControlsHintVisible(true)}
          title="操作說明"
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
                alt={user.name ?? 'Google 使用者'}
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
                    <CloudUpload size={12} /> 正在同步位置…
                  </>
                ) : saveStatus === 'error' ? (
                  '暫存於本機'
                ) : (
                  <>
                    <CloudCheck size={12} /> 已雲端同步
                  </>
                )}
              </span>
            </div>
            <button
              id="manual-save-btn"
              type="button"
              className="hud-small-btn"
              onClick={handleManualSave}
              title="立即儲存目前位置到雲端"
            >
              <Save size={14} />
              <span>暫存</span>
            </button>
            <button
              id="signout-btn"
              type="button"
              className="hud-small-btn is-subtle"
              onClick={() => void signOut()}
              title="登出 Google 帳號"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <div className="guest-auth-wrapper">
            <span className="guest-badge">訪客探索中</span>
            <button
              id="google-signin-btn"
              type="button"
              className="google-login-btn"
              onClick={handleGoogleLogin}
            >
              <LogIn size={15} />
              <span>登入 Google 紀錄位置</span>
            </button>

            {showOAuthNotice && (
              <div className="oauth-setup-popover">
                <p className="oauth-popover-title">尚未設定 Google OAuth 金鑰</p>
                <p className="oauth-popover-desc">
                  目前您仍可暢遊園區（進度會自動暫存在瀏覽器）。若要啟用跨裝置 Google
                  帳號雲端續玩，請在 Dokploy 環境變數填入{' '}
                  <code>GOOGLE_CLIENT_ID</code> 與{' '}
                  <code>GOOGLE_CLIENT_SECRET</code> 並重新部署。
                </p>
                <button
                  type="button"
                  className="hud-small-btn"
                  onClick={() => setShowOAuthNotice(false)}
                >
                  我知道了
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
