import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

let nextId = 0;

/**
 * A card with a heading. Put a link or button in the top-right corner with the
 * panelAction attribute; everything else becomes the body.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-panel',
  host: { class: 'block' },
  template: `
    <section
      [attr.aria-labelledby]="titleId"
      class="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <header class="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2
          [id]="titleId"
          class="flex min-w-0 items-center gap-3 text-base font-semibold text-content sm:text-lg"
        >
          @if (icon(); as icon) {
            <ng-icon
              [svg]="icon"
              size="26"
              class="block text-blue-600! dark:text-blue-400!"
              aria-hidden="true"
            />
          }
          {{ title() }}
        </h2>
        <ng-content select="[panelAction]" />
      </header>
      <ng-content />
    </section>
  `,
})
export class Panel {
  readonly title = input.required<string>();
  /** SVG of an icon shown before the title, e.g. an @ng-icons icon. */
  readonly icon = input<string>();

  protected readonly titleId = `panel-title-${nextId++}`;
}
