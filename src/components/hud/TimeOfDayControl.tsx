'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock,
  LogOut,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import {
  PRESET_TIMES,
  formatHourToClock,
  getBrowserHour,
  getPeriodLabel,
  type DayPeriodId,
} from '@/lib/timeOfDay';
import { usePlayerStore } from '@/store/usePlayerStore';

function PeriodIcon({ period, size = 15 }: { period: DayPeriodId; size?: number }) {
  switch (period) {
    case 'sunrise':
      return <Sunrise size={size} />;
    case 'morning':
    case 'afternoon':
      return <Sun size={size} />;
    case 'sunset':
      return <Sunset size={size} />;
    case 'night':
      return <Moon size={size} />;
  }
}

export function TimeOfDayControl({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const timeMode = usePlayerStore((s) => s.timeMode);
  const manualHour = usePlayerStore((s) => s.manualHour);
  const isTimePanelOpen = usePlayerStore((s) => s.isTimePanelOpen);
  const isTimelapsePlaying = usePlayerStore((s) => s.isTimelapsePlaying);

  const setTimeMode = usePlayerStore((s) => s.setTimeMode);
  const setManualHour = usePlayerStore((s) => s.setManualHour);
  const setTimePanelOpen = usePlayerStore((s) => s.setTimePanelOpen);
  const setTimelapsePlaying = usePlayerStore((s) => s.setTimelapsePlaying);

  const [browserHour, setBrowserHour] = useState<number>(14.5);

  useEffect(() => {
    setBrowserHour(getBrowserHour());
    const id = setInterval(() => {
      setBrowserHour(getBrowserHour());
    }, 10000);
    return () => clearInterval(id);
  }, []);

  // Ensure non-admins always stay in auto browser-time mode
  useEffect(() => {
    if (!isAdmin && timeMode !== 'auto') {
      setTimeMode('auto');
      setTimelapsePlaying(false);
      setTimePanelOpen(false);
    }
  }, [isAdmin, timeMode, setTimeMode, setTimelapsePlaying, setTimePanelOpen]);

  const displayHour = isAdmin && timeMode === 'manual' ? manualHour : browserHour;
  const { period, labelZh } = getPeriodLabel(displayHour);
  const clockStr = formatHourToClock(displayHour);

  // Regular visitors: clean read-only time badge (no manual testing controls)
  if (!isAdmin) {
    return (
      <div
        className="hud-pill-btn time-readonly-pill"
        title="園區天色依瀏覽器當地時間即時變化"
      >
        <PeriodIcon period={period} size={15} />
        <span>
          {labelZh} {clockStr}
        </span>
      </div>
    );
  }

  const handleSelectPreset = (hour: number) => {
    setTimelapsePlaying(false);
    setTimeMode('manual');
    setManualHour(hour);
  };

  const handleSliderChange = (val: number) => {
    setTimelapsePlaying(false);
    setTimeMode('manual');
    setManualHour(val);
  };

  const handleResetToLive = () => {
    setTimelapsePlaying(false);
    setTimeMode('auto');
    setBrowserHour(getBrowserHour());
  };

  const handleToggleTimelapse = () => {
    if (timeMode !== 'manual') {
      setManualHour(browserHour);
      setTimeMode('manual');
    }
    setTimelapsePlaying(!isTimelapsePlaying);
  };

  const handleAdminLogout = async () => {
    setTimelapsePlaying(false);
    setTimeMode('auto');
    setTimePanelOpen(false);
    await fetch('/api/admin/logout', { method: 'POST' });
    router.refresh();
  };

  return (
    <div className="time-control-wrapper">
      <button
        id="toggle-time-panel-btn"
        type="button"
        className={`hud-pill-btn time-pill-btn ${
          timeMode === 'manual' ? 'is-testing' : ''
        }`}
        onClick={() => setTimePanelOpen(!isTimePanelOpen)}
        title="管理員模式：手動測試園區天色時間"
      >
        <PeriodIcon period={period} size={15} />
        <span>
          {labelZh} {clockStr}
        </span>
        <span className="time-mode-chip">
          {timeMode === 'manual' ? '測試中' : '管理員'}
        </span>
      </button>

      {isTimePanelOpen && (
        <div
          id="time-tester-popover"
          className="time-tester-popover"
          role="dialog"
          aria-label="管理員天色時間測試面板"
        >
          <div className="time-popover-header">
            <div className="time-popover-title-row">
              <Clock size={15} />
              <strong>管理員天色測試</strong>
            </div>
            <div className="time-popover-actions">
              <button
                type="button"
                className="hud-small-btn is-subtle"
                onClick={handleResetToLive}
                title="恢復跟隨瀏覽器當地時間"
              >
                <RotateCcw size={12} />
                <span>即時</span>
              </button>
              <button
                id="admin-logout-btn"
                type="button"
                className="hud-small-btn is-subtle"
                onClick={handleAdminLogout}
                title="登出管理員模式"
              >
                <LogOut size={12} />
              </button>
            </div>
          </div>

          <div className="time-readout-row">
            <span className="time-readout-clock">{clockStr}</span>
            <span className="time-readout-period">
              <PeriodIcon period={period} size={14} /> {labelZh}
              {timeMode === 'auto' ? '（瀏覽器時間）' : '（手動測試）'}
            </span>
          </div>

          <div className="time-slider-box">
            <input
              id="time-of-day-slider"
              type="range"
              min={0}
              max={23.98}
              step={0.05}
              value={displayHour}
              onChange={(e) => handleSliderChange(parseFloat(e.target.value))}
              className="time-slider-input"
              aria-label="調整測試時間"
            />
            <div className="time-slider-ticks">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>24:00</span>
            </div>
          </div>

          <div className="time-presets-grid">
            {PRESET_TIMES.map((preset) => {
              const isActive =
                timeMode === 'manual' &&
                Math.abs(manualHour - preset.hour) < 0.2;
              return (
                <button
                  key={preset.period}
                  type="button"
                  className={`time-preset-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleSelectPreset(preset.hour)}
                >
                  <span
                    className="time-preset-swatch"
                    style={{ background: preset.swatch }}
                  />
                  <span>{preset.labelZh}</span>
                </button>
              );
            })}
          </div>

          <button
            id="toggle-timelapse-btn"
            type="button"
            className={`timelapse-btn ${isTimelapsePlaying ? 'is-playing' : ''}`}
            onClick={handleToggleTimelapse}
          >
            {isTimelapsePlaying ? (
              <>
                <Pause size={14} /> 暫停 24 小時快轉預覽
              </>
            ) : (
              <>
                <Play size={14} /> 播放 24 小時天色漸變預覽
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
