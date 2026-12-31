import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { matTrendingUpRound } from '@ng-icons/material-icons/round';
import { LineChart, LineSeries } from '../../../shared/components/line-chart/line-chart';
import { Panel } from '../../../shared/components/panel/panel';

export interface RevenueTrendData {
  /** One label per point, e.g. "Jan". */
  labels: string[];
  /** Money received, in taka. */
  collected: number[];
  /** Money invoiced, in taka. */
  billed: number[];
}

const COLLECTED_COLOR = '#8b5cf6';
const BILLED_COLOR = '#94a3b8';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, LineChart, Panel],
  selector: 'app-revenue-trend',
  host: { class: 'block' },
  templateUrl: './revenue-trend.html',
})
export class RevenueTrend {
  readonly data = input.required<RevenueTrendData>();
  /** The period shown, e.g. "2026". */
  readonly period = input('');

  protected readonly icon = matTrendingUpRound;
  protected readonly legend = [
    { name: 'Collected', color: COLLECTED_COLOR, dashed: false },
    { name: 'Billed', color: BILLED_COLOR, dashed: true },
  ];

  protected readonly series = computed<LineSeries[]>(() => [
    { name: 'Collected', values: this.data().collected, color: COLLECTED_COLOR, fill: true },
    { name: 'Billed', values: this.data().billed, color: BILLED_COLOR, dashed: true },
  ]);

  protected readonly totalCollected = computed(() => sum(this.data().collected));
  /** Share of billed money that was collected, in percent. */
  protected readonly collectionRate = computed(() => {
    const billed = sum(this.data().billed);
    return billed > 0 ? Math.round((this.totalCollected() / billed) * 100) : 0;
  });

  protected readonly formatTick = (value: number) =>
    value >= 1000 ? `৳${Math.round(value / 1000)}k` : `৳${value}`;
  protected readonly formatValue = (value: number) => `৳ ${value.toLocaleString('en-US')}`;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
