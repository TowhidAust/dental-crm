import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matMoreHorizRound } from '@ng-icons/material-icons/round';

export interface MenuItem {
  id: string;
  label: string;
  /** SVG of an icon, e.g. an @ng-icons icon. */
  icon: string;
  /** Shown in red, for actions such as cancelling. */
  danger?: boolean;
  /** Makes it a link that opens in a new tab, e.g. tel: or https://wa.me/… */
  href?: string;
}

let nextId = 0;

/** Space between the button and the menu, and between the menu and the window edge, in px. */
const GAP = 4;
const EDGE = 8;

/**
 * A button that opens a list of actions. Groups are separated by a line.
 *
 *   <app-menu label="More actions" [groups]="[[edit, copy], [remove]]" (selected)="run($event)" />
 *
 * The list is a popover, so it shows above everything, including scrolling tables. It closes
 * on a choice, a click outside, Esc, Tab or scrolling. Arrow keys move between the items.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-menu',
  host: { class: 'block' },
  template: `
    <button
      #trigger
      type="button"
      [attr.popovertarget]="menuId"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [attr.aria-label]="label()"
      [title]="label()"
      [class]="triggerClass()"
    >
      <ng-icon [svg]="icon()" size="18" class="block" aria-hidden="true" />
    </button>

    <div
      #menu
      popover
      [id]="menuId"
      role="menu"
      [attr.aria-label]="label()"
      (beforetoggle)="beforeToggle($event)"
      (toggle)="toggled($event)"
      (keydown)="keydown($event)"
      class="m-0 min-w-52 rounded-xl border border-line bg-surface p-1.5 text-sm text-content shadow-xl"
    >
      @for (group of groups(); track $index) {
        @if (!$first) {
          <div role="separator" class="my-1.5 border-t border-line"></div>
        }
        @for (item of group; track item.id) {
          @if (item.href) {
            <a
              role="menuitem"
              [href]="item.href"
              target="_blank"
              rel="noopener"
              (click)="choose(item)"
              [class]="itemClass(item)"
            >
              <ng-icon [svg]="item.icon" size="20" class="block shrink-0" aria-hidden="true" />
              {{ item.label }}
            </a>
          } @else {
            <button type="button" role="menuitem" (click)="choose(item)" [class]="itemClass(item)">
              <ng-icon [svg]="item.icon" size="20" class="block shrink-0" aria-hidden="true" />
              {{ item.label }}
            </button>
          }
        }
      }
    </div>
  `,
})
export class Menu {
  /** Name of the button, e.g. "More actions: Sadia Rahman". */
  readonly label = input.required<string>();
  readonly groups = input.required<MenuItem[][]>();
  /** SVG of the button's icon. */
  readonly icon = input(matMoreHorizRound);
  readonly triggerClass = input(
    'flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line text-content hover:bg-hover',
  );
  /** The id of the chosen item. Links report it too. */
  readonly selected = output<string>();

  protected readonly menuId = `menu-${nextId++}`;
  protected readonly open = signal(false);

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  private removeListeners?: () => void;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.removeListeners?.());
  }

  protected itemClass(item: MenuItem): string {
    const colour = item.danger
      ? 'text-red-600 hover:bg-red-50 focus-visible:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10 dark:focus-visible:bg-red-500/10'
      : 'hover:bg-hover focus-visible:bg-hover';
    return `flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left whitespace-nowrap outline-none ${colour}`;
  }

  protected choose(item: MenuItem): void {
    this.selected.emit(item.id);
    this.menu().nativeElement.hidePopover?.();
  }

  /** Places the menu under the button, lined up with its right edge. */
  protected beforeToggle(event: Event): void {
    if ((event as ToggleEvent).newState !== 'open') {
      return;
    }
    const button = this.trigger().nativeElement.getBoundingClientRect();
    const style = this.menu().nativeElement.style;
    style.top = `${button.bottom + GAP}px`;
    style.right = `${Math.max(EDGE, window.innerWidth - button.right)}px`;
    style.left = 'auto';
    style.bottom = 'auto';
  }

  protected toggled(event: Event): void {
    const open = (event as ToggleEvent).newState === 'open';
    this.open.set(open);
    this.removeListeners?.();
    this.removeListeners = undefined;
    if (!open) {
      return;
    }
    const menu = this.menu().nativeElement;
    // Not enough room below: open upwards instead.
    const rect = menu.getBoundingClientRect();
    if (rect.bottom > window.innerHeight - EDGE) {
      const button = this.trigger().nativeElement.getBoundingClientRect();
      menu.style.top = `${Math.max(EDGE, button.top - GAP - rect.height)}px`;
    }
    this.items()[0]?.focus();

    // A fixed menu would drift away from its button, so close it instead.
    const close = (e: Event) => {
      if (!(e.target instanceof Node && menu.contains(e.target))) {
        menu.hidePopover();
      }
    };
    window.addEventListener('scroll', close, { capture: true, passive: true });
    window.addEventListener('resize', close);
    this.removeListeners = () => {
      window.removeEventListener('scroll', close, { capture: true });
      window.removeEventListener('resize', close);
    };
  }

  protected keydown(event: KeyboardEvent): void {
    const items = this.items();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      items[moves[event.key]]?.focus();
    } else if (event.key === 'Tab') {
      this.menu().nativeElement.hidePopover();
    }
  }

  private items(): HTMLElement[] {
    return [...this.menu().nativeElement.querySelectorAll<HTMLElement>('[role="menuitem"]')];
  }
}
