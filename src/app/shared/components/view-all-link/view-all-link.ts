import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { matArrowForwardRound } from '@ng-icons/material-icons/round';

/** "View All →" link, e.g. in a panel's top-right corner: <app-view-all-link panelAction link="/billing" /> */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, RouterLink],
  selector: 'app-view-all-link',
  host: { class: 'shrink-0' },
  template: `
    <a
      [routerLink]="link()"
      class="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
    >
      {{ label() }}
      <ng-icon [svg]="arrow" size="18" class="block" aria-hidden="true" />
    </a>
  `,
})
export class ViewAllLink {
  readonly link = input.required<string>();
  readonly label = input('View All');

  protected readonly arrow = matArrowForwardRound;
}
