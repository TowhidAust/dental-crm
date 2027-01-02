import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matCloseRound, matSearchRound } from '@ng-icons/material-icons/round';

/**
 * A search box with a clear button once something is typed.
 *
 *   <app-search-input [(value)]="query" label="Search patients" placeholder="Name or phone" />
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-search-input',
  host: { class: 'block', role: 'search' },
  template: `
    <div class="relative">
      <ng-icon
        [svg]="icons.search"
        size="22"
        color="var(--muted)"
        class="pointer-events-none absolute top-1/2 left-3.5 block -translate-y-1/2"
        aria-hidden="true"
      />
      <input
        type="search"
        [value]="value()"
        (input)="value.set($any($event.target).value)"
        [attr.aria-label]="label()"
        [placeholder]="placeholder()"
        autocomplete="off"
        class="h-11 w-full rounded-xl border border-line bg-field pr-10 pl-11 text-base text-content placeholder:text-muted focus:border-blue-500 focus:bg-surface focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
      />
      @if (value()) {
        <button
          type="button"
          (click)="value.set('')"
          aria-label="Clear search"
          class="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-muted hover:bg-hover hover:text-content"
        >
          <ng-icon [svg]="icons.clear" size="18" class="block" aria-hidden="true" />
        </button>
      }
    </div>
  `,
})
export class SearchInput {
  /** What is typed. */
  readonly value = model('');
  /** Name of the box, for screen readers. */
  readonly label = input.required<string>();
  readonly placeholder = input('Search…');

  protected readonly icons = { search: matSearchRound, clear: matCloseRound };
}
