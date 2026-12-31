import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { Tone, TONE_CLASSES } from '../../tone';
import { Avatar } from '../avatar/avatar';

/**
 * A list row: avatar (or an icon), heading and detail, and whatever is placed inside on the right
 * (a time, an amount, a badge...). Put it on an <li> in a list marked @container:
 *
 *   <ul class="@container divide-y divide-line">
 *     <li appListItem heading="Sadia Rahman" detail="General Checkup">...</li>
 *   </ul>
 *
 * Narrow list: the right-hand part drops to its own line under the detail.
 * Medium: beside the heading, stacked. Wide: all in one row.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, NgIcon],
  selector: 'li[appListItem]',
  host: { class: 'flex items-center gap-3 py-3 sm:gap-4' },
  template: `
    @if (icon(); as icon) {
      <span
        class="flex size-12 shrink-0 items-center justify-center rounded-xl"
        [class]="iconClass()"
        aria-hidden="true"
      >
        <ng-icon [svg]="icon" size="24" class="block" />
      </span>
    } @else {
      <app-avatar [name]="avatarName() || heading()" [tone]="tone()" />
    }

    <div class="flex min-w-0 flex-1 flex-col gap-1.5 @sm:flex-row @sm:items-center @sm:gap-4">
      <div class="min-w-0 flex-1">
        <p class="truncate font-semibold text-content">{{ heading() }}</p>
        <p class="truncate text-sm text-muted">{{ detail() }}</p>
      </div>

      <div
        class="flex shrink-0 items-center gap-3 @sm:flex-col @sm:items-end @sm:gap-1.5 @lg:flex-row @lg:items-center @lg:gap-4"
      >
        <ng-content />
      </div>
    </div>
  `,
})
export class ListItem {
  readonly heading = input.required<string>();
  readonly detail = input('');
  /** Name for the avatar's initials. Defaults to the heading. */
  readonly avatarName = input('');
  /** SVG of an icon to show instead of the avatar, e.g. for things rather than people. */
  readonly icon = input<string>();
  /** Colour of the avatar or icon. */
  readonly tone = input<Tone>();

  protected readonly iconClass = computed(() => TONE_CLASSES[this.tone() ?? 'gray']);
}
