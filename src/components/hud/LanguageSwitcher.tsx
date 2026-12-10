'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import {
  SUPPORTED_LOCALES,
  getLocaleMeta,
  getUi,
  type Locale,
} from '@/lib/i18n';
import { usePlayerStore } from '@/store/usePlayerStore';

export function LanguageSwitcher({ align = 'left' }: { align?: 'left' | 'right' }) {
  const locale = usePlayerStore((s) => s.locale);
  const setLocale = usePlayerStore((s) => s.setLocale);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const meta = getLocaleMeta(locale);
  const ui = getUi(locale);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleSelect = (next: Locale) => {
    setLocale(next);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="lang-switcher-wrapper">
      <button
        id="language-switcher-btn"
        type="button"
        className={`hud-pill-btn lang-switcher-btn ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        title={ui.languageTitle}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Globe size={15} />
        <span>{meta.shortLabel}</span>
      </button>

      {open && (
        <div
          id="language-switcher-menu"
          className={`lang-switcher-popover ${align === 'right' ? 'align-right' : ''}`}
          role="menu"
          aria-label={ui.languageTitle}
        >
          {SUPPORTED_LOCALES.map((item) => {
            const isActive = item.id === locale;
            return (
              <button
                key={item.id}
                id={`lang-option-${item.id}`}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                className={`lang-option-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span className="lang-option-native">{item.nativeLabel}</span>
                {isActive && <Check size={14} className="lang-option-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
