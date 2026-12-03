'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
        setError(data.error || '登入失敗');
        setLoading(false);
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      setError('網路連線異常，請稍後再試');
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-badge-row">
          <img
            src="/images/moomin-marker.png"
            alt="嚕嚕米"
            width={52}
            height={52}
          />
          <div>
            <span className="admin-eyebrow">
              <ShieldCheck size={14} /> 管理員測試通道
            </span>
            <h1 className="admin-title">Moominvalley Park</h1>
          </div>
        </div>

        <p className="admin-desc">
          登入管理員模式後，首頁上方將解鎖「天色時間測試面板」，可手動拖曳
          00:00～24:00 滑桿或快速預覽日出、上午、下午、日落與夜晚天色。
        </p>

        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-field">
            <span>管理員帳號</span>
            <div className="admin-input-wrap">
              <KeyRound size={15} />
              <input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="請輸入管理員帳號"
                autoComplete="username"
                required
              />
            </div>
          </label>

          <label className="admin-field">
            <span>管理員密碼</span>
            <div className="admin-input-wrap">
              <Lock size={15} />
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="請輸入密碼"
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
            {loading ? '驗證中…' : '進入管理員測試模式'}
          </button>
        </form>

        <Link href="/" className="admin-back-link">
          <ArrowLeft size={14} />
          <span>返回嚕嚕米主題公園</span>
        </Link>
      </div>
    </main>
  );
}
