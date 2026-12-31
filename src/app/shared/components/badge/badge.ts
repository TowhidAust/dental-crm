import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone, TONE_CLASSES } from '../../tone';

/** A small rounded label, e.g. a status. The text goes inside: <app-badge tone="green">Paid</app-badge> */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-badge',
  host: {
    class:
      'inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap',
    '[class]': 'toneClass()',
  },
  template: `<ng-content />`,
})
export class Badge {
  readonly tone = input<Tone>('gray');

  protected readonly toneClass = computed(() => TONE_CLASSES[this.tone()]);
}
