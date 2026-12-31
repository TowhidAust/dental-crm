import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

/** Also used by the inline script in index.html. */
const STORAGE_KEY = 'sidebar-collapsed';
/** Also used by the `collapsed:` variant in styles.css. */
const COLLAPSED_CLASS = 'sidebar-collapsed';
/** Tailwind's `lg` breakpoint: from here the sidebar is part of the page, below it is a drawer. */
const DESKTOP_QUERY = '(min-width: 64rem)';

/**
 * Sidebar state. On wide screens the sidebar can collapse to icons only, and the choice is saved.
 * On narrow screens it is a drawer that slides in over the page.
 *
 * Collapsing sets a class on <html> (and the inline script in index.html sets it before first
 * paint), so the `collapsed:` styles are right before Angular starts.
 */
@Injectable({ providedIn: 'root' })
export class SidebarState {
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly collapsedState = signal(
    this.isBrowser && this.root.classList.contains(COLLAPSED_CLASS),
  );
  private readonly drawerOpenState = signal(false);

  /** Icons-only sidebar on wide screens. */
  readonly collapsed = this.collapsedState.asReadonly();
  /** Drawer shown on narrow screens. */
  readonly drawerOpen = this.drawerOpenState.asReadonly();

  /** Collapse or expand on wide screens; open or close the drawer on narrow ones. */
  toggle(): void {
    if (this.isDesktop()) {
      this.setCollapsed(!this.collapsedState());
    } else {
      this.drawerOpenState.update((open) => !open);
    }
  }

  setCollapsed(collapsed: boolean): void {
    this.collapsedState.set(collapsed);
    this.root.classList.toggle(COLLAPSED_CLASS, collapsed);
    try {
      localStorage.setItem(STORAGE_KEY, String(collapsed));
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded.
    }
  }

  closeDrawer(): void {
    this.drawerOpenState.set(false);
  }

  isDesktop(): boolean {
    return this.isBrowser && window.matchMedia(DESKTOP_QUERY).matches;
  }
}
