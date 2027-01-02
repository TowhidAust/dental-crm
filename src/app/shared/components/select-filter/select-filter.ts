import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matExpandMoreRound } from '@ng-icons/material-icons/round';

export interface FilterOption {
  value: string;
  label: string;
}

/**
 * A dropdown to narrow a list, with an icon and an "All …" choice that means no filter.
 * The value is '' for "All".
 *
 *   <app-select-filter label="Dentist" allLabel="All Dentists" [options]="dentists" [(value)]="dentist" />
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-select-filter',
  host: { class: 'block' },
  template: `
    <div class="relative">
      @if (icon(); as icon) {
        <ng-icon
          [svg]="icon"
          size="20"
          color="var(--muted)"
          class="pointer-events-none absolute top-1/2 left-3.5 block -translate-y-1/2"
          aria-hidden="true"
        />
      }
      <select
        [value]="value()"
        (change)="value.set($any($event.target).value)"
        [attr.aria-label]="label()"
        class="h-11 w-full cursor-pointer appearance-none truncate rounded-xl border bg-surface pr-10 text-base focus:border-blue-500 focus:outline-none sm:text-sm"
        [class]="stateClass()"
      >
        <option value="" class="font-normal text-content">{{ allLabel() }}</option>
        @for (option of options(); track option.value) {
          <option [value]="option.value" class="font-normal text-content">
            {{ option.label }}
          </option>
        }
      </select>
      <ng-icon
        [svg]="expand"
        size="20"
        color="var(--muted)"
        class="pointer-events-none absolute top-1/2 right-3 block -translate-y-1/2"
        aria-hidden="true"
      />
    </div>
  `,
})
export class SelectFilter {
  /** The chosen option's value; '' for all. */
  readonly value = model('');
  readonly options = input.required<FilterOption[]>();
  /** Name of the filter, for screen readers, e.g. "Dentist". */
  readonly label = input.required<string>();
  /** The no-filter choice, e.g. "All Dentists". */
  readonly allLabel = input('All');
  /** SVG of an icon shown at the start. */
  readonly icon = input<string>();

  protected readonly expand = matExpandMoreRound;
  /** Room for the icon, and blue once a filter is chosen so it is easy to see what is applied. */
  protected readonly stateClass = computed(() => {
    const padding = this.icon() ? 'pl-11' : 'pl-3.5';
    const colours = this.value()
      ? 'border-blue-500 font-semibold text-blue-700 dark:text-blue-300'
      : 'border-line text-content';
    return `${padding} ${colours}`;
  });
}
