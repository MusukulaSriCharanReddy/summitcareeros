// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Header } from '../src/components/Header.tsx';
import { applyTheme, readInitialTheme, THEME_STORAGE_KEY } from '../src/hooks/useTheme.ts';

beforeEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
});
afterEach(() => cleanup());

describe('theme helpers', () => {
  it('defaults to dark when nothing is saved and no system preference exists', () => {
    expect(readInitialTheme()).toBe('dark');
  });

  it('uses a saved theme and ignores invalid values', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    expect(readInitialTheme()).toBe('light');
    window.localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    expect(readInitialTheme()).toBe('dark');
  });

  it('applies the theme to the document root', () => {
    applyTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');
  });
});

describe('Header theme toggle', () => {
  it('switches between dark and light, updates its label and saves the choice', () => {
    render(<Header hasPlan={false} onNewProfile={() => {}} onSavePdf={() => {}} />);
    const toDark = screen.queryByRole('button', { name: 'Switch to dark mode' });
    expect(toDark).toBeNull();
    const toLight = screen.getByRole('button', { name: 'Switch to light mode' });
    expect(document.documentElement.dataset.theme).toBe('dark');

    fireEvent.click(toLight);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
  });
});
