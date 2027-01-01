import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matCheckRound } from '@ng-icons/material-icons/round';

/** Numbered steps of a longer form, showing which are done. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-stepper',
  host: { class: '@container block' },
  template: `
    <ol class="flex items-center gap-3">
      @for (step of steps(); track step; let i = $index, last = $last) {
        <li
          class="flex items-center gap-3"
          [class.flex-1]="!last"
          [attr.aria-current]="i === current() ? 'step' : null"
        >
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold"
            [class]="
              i <= current() ? 'border-blue-600 bg-blue-600 text-white' : 'border-line text-muted'
            "
          >
            @if (i < current()) {
              <ng-icon [svg]="check" size="18" class="block" aria-hidden="true" />
              <span class="sr-only">Done:</span>
            } @else {
              {{ i + 1 }}
            }
          </span>
          <!-- Narrow: only the current step keeps its name on screen -->
          <span
            class="text-sm font-semibold whitespace-nowrap"
            [class]="
              i === current() ? 'text-blue-600 dark:text-blue-400' : 'text-muted @max-xl:sr-only'
            "
          >
            {{ step }}
          </span>
          @if (!last) {
            <span
              class="h-0.5 min-w-3 flex-1 rounded-full"
              [class]="i < current() ? 'bg-blue-600' : 'bg-line'"
              aria-hidden="true"
            ></span>
          }
        </li>
      }
    </ol>
  `,
})
export class Stepper {
  readonly steps = input.required<string[]>();
  /** Index of the current step, from 0. */
  readonly current = input.required<number>();

  protected readonly check = matCheckRound;
}
