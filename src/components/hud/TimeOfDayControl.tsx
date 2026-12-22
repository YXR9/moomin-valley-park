'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock,
  Cloud,
  CloudRain,
  ExternalLink,
  LogOut,
  Moon,
  PartyPopper,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import {
  PRESET_TIMES,
  formatHourToClock,
  getBrowserHour,
  getPeriodLabel,
  type DayPeriodId,
} from '@/lib/timeOfDay';
import {
  SEASONS,
  getBrowserSeason,
  type SeasonId,
} from '@/lib/constellations';
import {
  WEATHER_PRESETS,
  type WeatherCondition,
  type WeatherInfo,
} from '@/lib/weather';
import {
  ADMIN_EVENT_PRESETS,
  PARK_EVENTS,
  getBrowserParkEvent,
  type ParkEventId,
} from '@/lib/events';
import {
  getPeriodLabelLocalized,
  getSeasonLocalized,
  getUi,
  getWeatherLocalized,
} from '@/lib/i18n';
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

function WeatherIcon({
  condition,
  size = 14,
}: {
  condition: WeatherCondition;
  size?: number;
}) {
  switch (condition) {
    case 'rainy':
      return <CloudRain size={size} />;
    case 'cloudy':
      return <Cloud size={size} />;
    case 'windy':
      return <Wind size={size} />;
    default:
      return <Sun size={size} />;
  }
}

export function TimeOfDayControl({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const locale = usePlayerStore((s) => s.locale);
  const timeMode = usePlayerStore((s) => s.timeMode);
  const manualHour = usePlayerStore((s) => s.manualHour);
  const seasonMode = usePlayerStore((s) => s.seasonMode);
  const manualSeason = usePlayerStore((s) => s.manualSeason);
  const eventMode = usePlayerStore((s) => s.eventMode);
  const manualEvent = usePlayerStore((s) => s.manualEvent);
  const weatherMode = usePlayerStore((s) => s.weatherMode);
  const autoWeather = usePlayerStore((s) => s.autoWeather);
  const manualWeather = usePlayerStore((s) => s.manualWeather);
  const isTimePanelOpen = usePlayerStore((s) => s.isTimePanelOpen);
  const isTimelapsePlaying = usePlayerStore((s) => s.isTimelapsePlaying);

  const setTimeMode = usePlayerStore((s) => s.setTimeMode);
  const setManualHour = usePlayerStore((s) => s.setManualHour);
  const setSeasonMode = usePlayerStore((s) => s.setSeasonMode);
  const setManualSeason = usePlayerStore((s) => s.setManualSeason);
  const setEventMode = usePlayerStore((s) => s.setEventMode);
  const setManualEvent = usePlayerStore((s) => s.setManualEvent);
  const setWeatherMode = usePlayerStore((s) => s.setWeatherMode);
  const setAutoWeather = usePlayerStore((s) => s.setAutoWeather);
  const setManualWeather = usePlayerStore((s) => s.setManualWeather);
  const setTimePanelOpen = usePlayerStore((s) => s.setTimePanelOpen);
  const setTimelapsePlaying = usePlayerStore((s) => s.setTimelapsePlaying);

  const [browserHour, setBrowserHour] = useState<number>(14.5);
  const [browserSeason, setBrowserSeason] = useState<SeasonId>('spring');
  const [browserEvent, setBrowserEvent] = useState<ParkEventId>('none');
  const [eventCardOpen, setEventCardOpen] = useState(false);

  useEffect(() => {
    setBrowserHour(getBrowserHour());
    setBrowserSeason(getBrowserSeason());
    setBrowserEvent(getBrowserParkEvent());
    const id = setInterval(() => {
      setBrowserHour(getBrowserHour());
    }, 10000);
    return () => clearInterval(id);
  }, []);

  // Fetch user's live location weather via browser geolocation (with IP & park fallback)
  useEffect(() => {
    let cancelled = false;

    const fetchWeather = async (lat?: number, lon?: number) => {
      try {
        const qs =
          typeof lat === 'number' && typeof lon === 'number'
            ? `?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`
            : '';
        const res = await fetch(`/api/weather${qs}`);
        if (!res.ok) return;
        const data = (await res.json()) as WeatherInfo;
        if (!cancelled && data?.condition) {
          setAutoWeather(data);
        }
      } catch {
        // Keep default sunny weather silently
      }
    };

    const detectAndFetch = () => {
      if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            fetchWeather(pos.coords.latitude, pos.coords.longitude);
          },
          () => {
            fetchWeather();
          },
          { timeout: 5500, maximumAge: 600000 }
        );
      } else {
        fetchWeather();
      }
    };

    detectAndFetch();
    const timer = setInterval(detectAndFetch, 15 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [setAutoWeather]);

  // Ensure non-admins always stay in auto browser time, season, event & live weather
  useEffect(() => {
    if (
      !isAdmin &&
      (timeMode !== 'auto' ||
        seasonMode !== 'auto' ||
        eventMode !== 'auto' ||
        weatherMode !== 'auto')
    ) {
      setTimeMode('auto');
      setSeasonMode('auto');
      setEventMode('auto');
      setWeatherMode('auto');
      setTimelapsePlaying(false);
      setTimePanelOpen(false);
    }
  }, [
    isAdmin,
    timeMode,
    seasonMode,
    eventMode,
    weatherMode,
    setTimeMode,
    setSeasonMode,
    setEventMode,
    setWeatherMode,
    setTimelapsePlaying,
    setTimePanelOpen,
  ]);

  const ui = getUi(locale);

  const displayHour = isAdmin && timeMode === 'manual' ? manualHour : browserHour;
  const displaySeason =
    isAdmin && seasonMode === 'manual' ? manualSeason : browserSeason;
  const displayEvent: ParkEventId =
    isAdmin && eventMode === 'manual' ? manualEvent : browserEvent;
  const displayWeather: WeatherCondition =
    isAdmin && weatherMode === 'manual' ? manualWeather : autoWeather.condition;

  const { period } = getPeriodLabel(displayHour);
  const periodLabel = getPeriodLabelLocalized(locale, period);
  const clockStr = formatHourToClock(displayHour);
  const seasonLabel = getSeasonLocalized(locale, displaySeason).name;
  const weatherLabel = getWeatherLocalized(locale, displayWeather).label;
  const autoWeatherLabel = getWeatherLocalized(locale, autoWeather.condition).label;
  const tempSuffix =
    weatherMode === 'auto' && autoWeather.temperatureC !== null
      ? ` ${autoWeather.temperatureC}°C`
      : '';
  const activeEventMeta = displayEvent !== 'none' ? PARK_EVENTS[displayEvent] : null;

  // Regular visitors: clean read-only live time, season, local weather & active event info badge
  if (!isAdmin) {
    return (
      <div className="time-control-wrapper">
        <button
          type="button"
          className="hud-pill-btn time-readonly-pill"
          onClick={() => {
            if (activeEventMeta) setEventCardOpen((v) => !v);
          }}
          title={
            activeEventMeta
              ? `${activeEventMeta.title[locale]} (${activeEventMeta.periodLabel[locale]})`
              : ui.liveWeatherTooltip(autoWeather.locationLabel)
          }
        >
          <PeriodIcon period={period} size={15} />
          <span>
            {seasonLabel}・{periodLabel} {clockStr}
          </span>
          <span className="weather-pill-divider" aria-hidden="true">
            |
          </span>
          <WeatherIcon condition={displayWeather} size={14} />
          <span>
            {weatherLabel}
            {tempSuffix}
          </span>
          {activeEventMeta && (
            <>
              <span className="weather-pill-divider" aria-hidden="true">
                |
              </span>
              <span
                className="event-live-dot"
                style={{ background: activeEventMeta.color }}
                aria-hidden="true"
              />
              <span>{activeEventMeta.shortLabel[locale]}</span>
            </>
          )}
        </button>

        {eventCardOpen && activeEventMeta && (
          <div className="event-info-popover" role="dialog" aria-label={activeEventMeta.title[locale]}>
            <div className="event-info-header">
              <span
                className="event-info-period"
                style={{ background: activeEventMeta.color }}
              >
                <PartyPopper size={12} /> {activeEventMeta.periodLabel[locale]}
              </span>
            </div>
            <strong className="event-info-title">{activeEventMeta.title[locale]}</strong>
            <p className="event-info-desc">{activeEventMeta.description[locale]}</p>
            <div className="event-info-actions">
              <a
                href={activeEventMeta.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hud-small-btn"
              >
                <ExternalLink size={12} />
                <span>metsä Official</span>
              </a>
              <button
                type="button"
                className="hud-small-btn is-subtle"
                onClick={() => setEventCardOpen(false)}
              >
                {ui.gotItBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const isManualActive =
    timeMode === 'manual' ||
    seasonMode === 'manual' ||
    eventMode === 'manual' ||
    weatherMode === 'manual';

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

  const handleSelectSeason = (season: SeasonId) => {
    setSeasonMode('manual');
    setManualSeason(season);
  };

  const handleSelectEvent = (ev: ParkEventId) => {
    setEventMode('manual');
    setManualEvent(ev);
  };

  const handleSelectWeather = (cond: WeatherCondition) => {
    setWeatherMode('manual');
    setManualWeather(cond);
  };

  const handleResetToLive = () => {
    setTimelapsePlaying(false);
    setTimeMode('auto');
    setSeasonMode('auto');
    setEventMode('auto');
    setWeatherMode('auto');
    setBrowserHour(getBrowserHour());
    setBrowserSeason(getBrowserSeason());
    setBrowserEvent(getBrowserParkEvent());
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
    setSeasonMode('auto');
    setEventMode('auto');
    setWeatherMode('auto');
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
          isManualActive ? 'is-testing' : ''
        }`}
        onClick={() => setTimePanelOpen(!isTimePanelOpen)}
        title={ui.adminTimeTooltip}
      >
        <PeriodIcon period={period} size={15} />
        <span>
          {seasonLabel}・{periodLabel} {clockStr}
        </span>
        <span className="weather-pill-divider" aria-hidden="true">
          |
        </span>
        <WeatherIcon condition={displayWeather} size={14} />
        <span>
          {weatherLabel}
          {tempSuffix}
        </span>
        {activeEventMeta && (
          <>
            <span className="weather-pill-divider" aria-hidden="true">
              |
            </span>
            <span
              className="event-live-dot"
              style={{ background: activeEventMeta.color }}
              aria-hidden="true"
            />
            <span>{activeEventMeta.shortLabel[locale]}</span>
          </>
        )}
        <span className="time-mode-chip">
          {isManualActive ? ui.testingChip : ui.adminChip}
        </span>
      </button>

      {isTimePanelOpen && (
        <div
          id="time-tester-popover"
          className="time-tester-popover"
          role="dialog"
          aria-label={ui.adminPanelTitle}
        >
          <div className="time-popover-header">
            <div className="time-popover-title-row">
              <Clock size={15} />
              <strong>{ui.adminPanelTitle}</strong>
            </div>
            <div className="time-popover-actions">
              <button
                type="button"
                className="hud-small-btn is-subtle"
                onClick={handleResetToLive}
                title={ui.resetLiveTitle}
              >
                <RotateCcw size={12} />
                <span>{ui.resetLiveBtn}</span>
              </button>
              <button
                id="admin-logout-btn"
                type="button"
                className="hud-small-btn is-subtle"
                onClick={handleAdminLogout}
                title={ui.adminLogoutTitle}
              >
                <LogOut size={12} />
              </button>
            </div>
          </div>

          <div className="time-readout-row">
            <span className="time-readout-clock">{clockStr}</span>
            <span className="time-readout-period">
              <PeriodIcon period={period} size={14} /> {seasonLabel}・{periodLabel}・{weatherLabel}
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
              aria-label={ui.adjustTimeAria}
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
                  <span>{getPeriodLabelLocalized(locale, preset.period)}</span>
                </button>
              );
            })}
          </div>

          {/* Admin Weather Switcher */}
          <div className="season-tester-section">
            <div className="season-tester-label">
              <CloudRain size={13} />
              <span>
                {ui.weatherSectionLabel(autoWeather.locationLabel, autoWeatherLabel)}
              </span>
            </div>
            <div className="weather-presets-grid">
              {WEATHER_PRESETS.map((w) => {
                const isActive = displayWeather === w.id;
                const wLoc = getWeatherLocalized(locale, w.id);
                return (
                  <button
                    key={w.id}
                    id={`weather-preset-${w.id}`}
                    type="button"
                    className={`weather-preset-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectWeather(w.id)}
                    title={wLoc.desc}
                  >
                    <WeatherIcon condition={w.id} size={14} />
                    <strong>{wLoc.label}</strong>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Admin Seasonal Landscape & Constellation Switcher */}
          <div className="season-tester-section">
            <div className="season-tester-label">
              <Sparkles size={13} />
              <span>{ui.seasonSectionLabel}</span>
            </div>
            <div className="season-presets-grid">
              {SEASONS.map((s) => {
                const isActive = displaySeason === s.id;
                const sLoc = getSeasonLocalized(locale, s.id);
                return (
                  <button
                    key={s.id}
                    id={`season-preset-${s.id}`}
                    type="button"
                    className={`season-preset-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectSeason(s.id)}
                  >
                    <span
                      className="season-dot"
                      style={{ background: s.color }}
                    />
                    <strong>{sLoc.name}</strong>
                    <span>{sLoc.months}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Admin Seasonal Promenade Events Switcher (Issue #13) */}
          <div className="season-tester-section">
            <div className="season-tester-label">
              <PartyPopper size={13} />
              <span>季節限定活動裝置切換（林中通道）</span>
            </div>
            <div className="event-presets-grid">
              {ADMIN_EVENT_PRESETS.map((ev) => {
                const isActive = displayEvent === ev.id;
                const meta = ev.id !== 'none' ? PARK_EVENTS[ev.id] : null;
                return (
                  <button
                    key={ev.id}
                    id={`event-preset-${ev.id}`}
                    type="button"
                    className={`season-preset-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectEvent(ev.id)}
                    title={meta ? `${meta.title[locale]} (${meta.periodLabel[locale]})` : '無限定活動'}
                  >
                    <span className="season-dot" style={{ background: ev.color }} />
                    <strong>{meta ? meta.shortLabel[locale] : '無活動'}</strong>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            id="toggle-timelapse-btn"
            type="button"
            className={`timelapse-btn ${isTimelapsePlaying ? 'is-playing' : ''}`}
            onClick={handleToggleTimelapse}
          >
            {isTimelapsePlaying ? (
              <>
                <Pause size={14} /> {ui.timelapsePause}
              </>
            ) : (
              <>
                <Play size={14} /> {ui.timelapsePlay}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
