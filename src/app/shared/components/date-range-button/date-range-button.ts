import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matDateRangeRound, matExpandMoreRound } from '@ng-icons/material-icons/round';

/** Shows the selected date range. Opens a picker once filtering exists. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-date-range-button',
  host: { class: 'block shrink-0' },
  template: `
    <button
      type="button"
      aria-label="Date range"
      class="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-medium text-content shadow-sm hover:bg-hover sm:px-4 sm:py-3"
    >
      <ng-icon [svg]="calendar" size="22" class="block" color="var(--muted)" aria-hidden="true" />
      {{ range() }}
      <ng-icon [svg]="expand" size="22" class="block" color="var(--muted)" aria-hidden="true" />
    </button>
  `,
})
export class DateRangeButton {
  /** Text for the range, e.g. "Dec 1 – Dec 31, 2026". */
  readonly range = input.required<string>();

  protected readonly calendar = matDateRangeRound;
  protected readonly expand = matExpandMoreRound;
}
