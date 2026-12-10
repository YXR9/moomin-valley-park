'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { getUi } from '@/lib/i18n';
import { usePlayerStore } from '@/store/usePlayerStore';
import { LanguageSwitcher } from '@/components/hud/LanguageSwitcher';

export function AdminLoginForm() {
  const router = useRouter();
  const locale = usePlayerStore((s) => s.locale);
  const hydrateLocale = usePlayerStore((s) => s.hydrateLocale);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    hydrateLocale();
  }, [hydrateLocale]);

  const ui = getUi(locale);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || ui.adminLoginFailed);
        setLoading(false);
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError(ui.adminNetworkError);
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <div
          className="admin-badge-row"
          style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src="/images/moomin-marker.png"
              alt="Moomin"
              width={52}
              height={52}
            />
            <div>
              <span className="admin-eyebrow">
                <ShieldCheck size={14} /> {ui.adminEyebrow}
              </span>
              <h1 className="admin-title">Moominvalley Park</h1>
            </div>
          </div>
          <LanguageSwitcher align="right" />
        </div>

        <p className="admin-desc">{ui.adminDesc}</p>

        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-field">
            <span>{ui.adminUsernameLabel}</span>
            <div className="admin-input-wrap">
              <KeyRound size={15} />
              <input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={ui.adminUsernamePlaceholder}
                autoComplete="username"
                required
              />
            </div>
          </label>

          <label className="admin-field">
            <span>{ui.adminPasswordLabel}</span>
            <div className="admin-input-wrap">
              <Lock size={15} />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={ui.adminPasswordPlaceholder}
                autoComplete="current-password"
                required
              />
            </div>
          </label>

          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}

          <button
            id="admin-submit-btn"
            type="submit"
            className="primary-storybook-btn admin-submit-btn"
            disabled={loading}
          >
            {loading ? ui.adminSubmitting : ui.adminSubmitBtn}
          </button>
        </form>

        <Link href="/" className="admin-back-link">
          <ArrowLeft size={14} />
          <span>{ui.adminBackLink}</span>
        </Link>
      </div>
    </main>
  );
}
