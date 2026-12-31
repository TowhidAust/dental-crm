import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone, TONE_FILL } from '../../tone';

/** A horizontal bar filled to value / max. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-progress-bar',
  host: {
    class: 'block h-2.5 overflow-hidden rounded-full bg-field',
    role: 'progressbar',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-label]': 'label()',
  },
  template: `<div
    class="h-full rounded-full transition-[width] duration-500"
    [class]="fillClass()"
    [style.width.%]="percent()"
  ></div>`,
})
export class ProgressBar {
  readonly value = input.required<number>();
  readonly max = input(100);
  readonly tone = input<Tone>('blue');
  /** What the bar measures, for screen readers. */
  readonly label = input('');

  protected readonly fillClass = computed(() => TONE_FILL[this.tone()]);
  protected readonly percent = computed(() =>
    this.max() > 0 ? Math.min(100, Math.max(0, (this.value() / this.max()) * 100)) : 0,
  );
}
