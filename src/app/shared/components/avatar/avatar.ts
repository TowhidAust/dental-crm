import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone, TONE_CLASSES } from '../../tone';

/** Titles left out of the initials, so "Dr. Towhidul Islam" gives "TI". */
const TITLES = new Set(['dr', 'prof', 'mr', 'mrs', 'ms', 'miss']);

const AUTO_TONES: Tone[] = ['blue', 'purple', 'green', 'orange'];

/** A round avatar with a person's initials. The colour comes from the name unless a tone is given. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-avatar',
  host: {
    class: 'flex size-12 shrink-0 items-center justify-center rounded-full font-semibold',
    '[class]': 'toneClass()',
    'aria-hidden': 'true',
  },
  template: `{{ initials() }}`,
})
export class Avatar {
  readonly name = input.required<string>();
  readonly tone = input<Tone>();

  protected readonly initials = computed(() => {
    const words = this.name()
      .trim()
      .split(/\s+/)
      .filter((word) => word && !TITLES.has(word.replace(/\.$/, '').toLowerCase()));
    const first = words[0]?.[0] ?? '';
    const last = words.length > 1 ? words[words.length - 1][0] : '';
    return (first + last).toUpperCase();
  });

  protected readonly toneClass = computed(() => {
    let tone = this.tone();
    if (!tone) {
      let hash = 0;
      for (const char of this.name()) {
        hash = (hash * 31 + char.charCodeAt(0)) | 0;
      }
      tone = AUTO_TONES[Math.abs(hash) % AUTO_TONES.length];
    }
    return TONE_CLASSES[tone];
  });
}
