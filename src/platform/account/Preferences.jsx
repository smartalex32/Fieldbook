import React, { useEffect, useLayoutEffect, useState } from 'react';
import { difficulty } from '../../../shared/contracts/common.ts';
import { preferences, writePreferences } from '../../../shared/contracts/learning.ts';
import { Banner } from './feedback.jsx';
import { accountError } from './session.js';

const themeKey = 'radar-fieldbook-theme';
const themeEvent = 'fieldbook:theme-change';
const themeQuery = '(prefers-color-scheme: dark)';
const preferenceKey = 'fieldbook-guest-preferences-v1';
const defaults = { interests: [], experienceLevel: null, goals: [], version: 0, updatedAt: null };
const levelDescriptions = {
  Foundations: 'New to most topics',
  Applied: 'Comfortable with fundamentals',
  Advanced: 'Looking for depth',
};

function readThemePreference() {
  try {
    const value = localStorage.getItem(themeKey);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    // Follow the system setting when browser storage is unavailable.
  }
  return 'system';
}

export function useFieldbookTheme() {
  const [themePreference, setPreference] = useState(readThemePreference);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(themeQuery).matches);
  const theme = themePreference === 'system' ? (systemDark ? 'dark' : 'light') : themePreference;

  useEffect(() => {
    const media = window.matchMedia(themeQuery);
    const changeSystem = () => setSystemDark(media.matches);
    const changeTheme = event => setPreference(event.detail);
    const changeStorage = event => {
      if (event.key === themeKey || event.key === null) setPreference(readThemePreference());
    };
    media.addEventListener('change', changeSystem);
    window.addEventListener(themeEvent, changeTheme);
    window.addEventListener('storage', changeStorage);
    return () => {
      media.removeEventListener('change', changeSystem);
      window.removeEventListener(themeEvent, changeTheme);
      window.removeEventListener('storage', changeStorage);
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    const color = getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [theme]);

  function setThemePreference(value) {
    setPreference(value);
    try {
      if (value === 'system') localStorage.removeItem(themeKey);
      else localStorage.setItem(themeKey, value);
    } catch {
      // The theme still applies for the current page.
    }
    window.dispatchEvent(new CustomEvent(themeEvent, { detail: value }));
  }

  return { theme, themePreference, setThemePreference };
}

export function ThemeSettings() {
  const { themePreference, setThemePreference } = useFieldbookTheme();
  return (
    <fieldset className="field">
      <legend>Theme</legend>
      <div className="choice-grid">
        {[['system', 'Match system'], ['light', 'Light'], ['dark', 'Dark']].map(([value, label]) => (
          <label className="choice" key={value}>
            <input type="radio" name="theme" value={value} checked={themePreference === value}
              onChange={() => setThemePreference(value)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
      <p className="field-hint">Saved on this device. The toolbar switch changes it too.</p>
    </fieldset>
  );
}

export function readGuestPreferences() {
  try {
    return preferences.safeParse(JSON.parse(localStorage.getItem(preferenceKey))).data ?? defaults;
  } catch {
    return defaults;
  }
}

export function LearningInterests({ platform, catalog }) {
  const { accountId, api } = platform;
  const [draft, setDraft] = useState(() => accountId ? null : readGuestPreferences());
  const [saved, setSaved] = useState(() => !accountId && draft);
  const [conflict, setConflict] = useState(false);
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!accountId) return;
    const abort = new AbortController();
    async function load() {
      setError('');
      setPending(true);
      try {
        const data = preferences.parse(await api.request('/api/me/preferences', { accountId, signal: abort.signal }));
        if (!abort.signal.aborted) {
          setConflict(false);
          setDraft(data);
          setSaved(data);
        }
      } catch (failure) {
        if (!abort.signal.aborted) setError(accountError(failure, 'Fieldbook couldn’t load your preferences.'));
      } finally {
        if (!abort.signal.aborted) setPending(false);
      }
    }
    void load();
    return () => abort.abort();
  }, [accountId, api, revision]);

  function toggle(field, id) {
    setDraft(value => {
      const selected = value[field];
      return { ...value, [field]: selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id] };
    });
  }

  async function save(event) {
    event.preventDefault();
    if (pending || conflict || draft === saved) return;
    setPending(true);
    setError('');
    try {
      const { updatedAt: _updatedAt, ...values } = draft;
      const body = writePreferences.parse(values);
      let data;
      if (accountId) {
        data = preferences.parse(await api.request('/api/me/preferences', { method: 'PUT', accountId, body }));
      } else {
        data = { ...draft, updatedAt: new Date().toISOString() };
        localStorage.setItem(preferenceKey, JSON.stringify(data));
      }
      setDraft(data);
      setSaved(data);
    } catch (failure) {
      if (failure.code === 'version_conflict') setConflict(true);
      else setError(accountError(failure, 'Fieldbook couldn’t save your preferences. Try again.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <p className="overview-audience">Optional. Used to suggest courses and paths that match your interests.</p>
      {error && (
        <Banner tone="error" action={!draft && (
          <button type="button" className="button" onClick={() => setRevision(value => value + 1)}>Retry</button>
        )}>
          {error}
        </Banner>
      )}
      {conflict && (
        <Banner tone="warning">
          <strong>Your preferences changed on another device.</strong>
          <p>Load the latest version to discard these unsaved edits and review the current preferences.</p>
          <button type="button" className="button" disabled={pending}
            onClick={() => setRevision(value => value + 1)}>Load latest version</button>
        </Banner>
      )}
      {draft ? (
        <form className="form-stack" onSubmit={save}>
          <fieldset className="field" disabled={pending}>
            <legend>Domains you want to explore</legend>
            <ChoiceList choices={catalog.domains} selected={draft.interests} onChange={id => toggle('interests', id)} />
          </fieldset>
          <fieldset className="field" disabled={pending}>
            <legend>Starting level</legend>
            <div className="choice-grid">
              {[null, ...difficulty.options].map(level => (
                <label className="choice" key={level ?? 'none'}>
                  <input type="radio" name="experience-level" checked={draft.experienceLevel === level}
                    onChange={() => setDraft(value => ({ ...value, experienceLevel: level }))} />
                  <span>{level ?? 'No preference'}{level && <small>{levelDescriptions[level]}</small>}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="field" disabled={pending}>
            <legend>Courses you want to take</legend>
            <details className="lesson-disclosure import-detail">
              <summary>Choose goal courses ({draft.goals.length} selected)</summary>
              <ChoiceList choices={catalog.courses} selected={draft.goals} onChange={id => toggle('goals', id)} />
            </details>
            <p className="field-hint">Choose up to 20 courses.</p>
          </fieldset>
          <div className="button-row">
            <button type="submit" className="button button-primary" disabled={pending || draft === saved || conflict}>
              Save interests
            </button>
            <span className="save-state" role="status">{pending ? 'Working…' :
              draft !== saved ? 'Unsaved changes' : saved?.updatedAt ? 'Saved' : ''}</span>
          </div>
        </form>
      ) : pending && <p role="status">Loading preferences…</p>}
    </>
  );
}

function ChoiceList({ choices, selected, onChange }) {
  const unavailable = selected.filter(id => !choices.some(choice => choice.id === id));
  return (
    <div className="choice-grid">
      {[...choices, ...unavailable.map(id => ({ id, title: 'Unavailable: ' + id }))].map(({ id, title }) => {
        const checked = selected.includes(id);
        return (
          <label className="choice" key={id}>
            <input type="checkbox" checked={checked} disabled={!checked && selected.length >= 20}
              onChange={() => onChange(id)} />
            <span>{title}</span>
          </label>
        );
      })}
    </div>
  );
}
