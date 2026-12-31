import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

/** Also used by the inline script in index.html. */
const STORAGE_KEY = 'theme';

/**
 * Light/dark theme. Follows the OS setting until the user picks one.
 * The inline script in index.html sets the initial theme before first paint.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly dark = signal(this.isBrowser && this.root.classList.contains('dark'));
  readonly isDark = this.dark.asReadonly();

  constructor() {
    if (this.isBrowser) {
      window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
        if (!this.savedTheme()) {
          this.apply(event.matches);
        }
      });
    }
  }

  toggle(): void {
    const dark = !this.dark();
    this.apply(dark);
    try {
      localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded.
    }
  }

  private apply(dark: boolean): void {
    this.root.classList.toggle('dark', dark);
    this.dark.set(dark);
  }

  private savedTheme(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }
}
