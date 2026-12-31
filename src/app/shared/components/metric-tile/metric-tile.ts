import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { Tone, TONE_CLASSES } from '../../tone';

/** A small count with an icon and a label, for groups of figures inside a panel. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-metric-tile',
  host: { class: '@container block' },
  template: `
    <!-- Narrow tile: icon above the number. Wider: icon beside it. -->
    <div
      class="flex h-full flex-col items-start gap-2 rounded-xl border border-line p-3 @[11rem]:flex-row @[11rem]:items-center @[11rem]:gap-3 sm:p-4"
    >
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-lg"
        [class]="toneClass()"
        aria-hidden="true"
      >
        <ng-icon [svg]="icon()" size="22" class="block" />
      </span>
      <div class="min-w-0">
        <p class="text-2xl leading-tight font-bold text-content">{{ value() }}</p>
        <p class="truncate text-sm text-muted">{{ label() }}</p>
      </div>
    </div>
  `,
})
export class MetricTile {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  /** SVG of the icon, e.g. an @ng-icons icon. */
  readonly icon = input.required<string>();
  readonly tone = input<Tone>('blue');

  protected readonly toneClass = computed(() => TONE_CLASSES[this.tone()]);
}
