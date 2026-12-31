import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme';

describe('ThemeService', () => {
  const root = document.documentElement;

  const reset = () => {
    localStorage.removeItem('theme');
    root.classList.remove('dark');
  };
  beforeEach(reset);
  afterEach(reset);

  it('should start with the theme already set on the page', () => {
    root.classList.add('dark');
    expect(TestBed.inject(ThemeService).isDark()).toBe(true);
  });

  it('should switch the theme and remember the choice', () => {
    const theme = TestBed.inject(ThemeService);

    theme.toggle();
    expect(theme.isDark()).toBe(true);
    expect(root.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');

    theme.toggle();
    expect(theme.isDark()).toBe(false);
    expect(root.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });
});
