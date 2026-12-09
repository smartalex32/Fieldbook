import React from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeButton({ theme, setThemePreference }) {
  const dark = theme === 'dark';
  return (
    <button type="button" className="button button-large theme-button" role="switch" aria-label="Dark mode"
      aria-checked={dark} onClick={() => setThemePreference(dark ? 'light' : 'dark')}>
      {dark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
      <span className="theme-button-label" aria-hidden="true">
        <span className={dark ? 'theme-label-inactive' : undefined}>Field Paper</span>
        <span className={dark ? undefined : 'theme-label-inactive'}>Blueprint Dark</span>
      </span>
    </button>
  );
}
