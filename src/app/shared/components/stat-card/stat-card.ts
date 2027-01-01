import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matArrowDownwardRound, matArrowUpwardRound } from '@ng-icons/material-icons/round';

export type StatCardTone = 'blue' | 'green' | 'purple' | 'orange';

/** The values for one card, for pages that list several. */
export interface StatCardData {
  label: string;
  value: number;
  icon: string;
  tone: StatCardTone;
  /** Percent change from the previous period. */
  change: number;
  prefix?: string;
}

/** Tailwind classes are written out in full so Tailwind can find them. */
const TONES: Record<StatCardTone, string> = {
  blue: 'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300',
  green: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  purple: 'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  orange: 'bg-orange-100 text-orange-500 dark:bg-orange-500/15 dark:text-orange-300',
};

/** A summary number with an icon, and its change from the previous period. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, NgIcon],
  selector: 'app-stat-card',
  templateUrl: './stat-card.html',
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  /** SVG of the icon, e.g. an @ng-icons icon. */
  readonly icon = input.required<string>();
  /** Change from the previous period, in percent. Negative means a fall. */
  readonly change = input<number>();
  /** Shown before the value, e.g. a currency sign. */
  readonly prefix = input('');
  readonly tone = input<StatCardTone>('blue');

  protected readonly toneClass = computed(() => TONES[this.tone()]);
  protected readonly isUp = computed(() => (this.change() ?? 0) >= 0);
  protected readonly absChange = computed(() => Math.abs(this.change() ?? 0));

  protected readonly arrowUp = matArrowUpwardRound;
  protected readonly arrowDown = matArrowDownwardRound;
}
