import { ChangeDetectionStrategy, Component, ElementRef, input, viewChild } from '@angular/core';
import type { ScriptableContext } from 'chart.js';
import { chartTheme, createChart } from '../../charts/chart-setup';

export interface LineSeries {
  name: string;
  values: number[];
  /** A hex colour such as #8b5cf6. */
  color: string;
  /** Shade the area under the line. */
  fill?: boolean;
  dashed?: boolean;
}

/**
 * A line chart drawn with Chart.js, for one or more series over the same labels.
 * It fills its host element, so give the host a height. Show a legend outside it if needed.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-line-chart',
  host: { class: 'relative block' },
  template: `<canvas #canvas role="img" [attr.aria-label]="ariaLabel()"></canvas>`,
})
export class LineChart {
  /** Labels along the bottom, e.g. month names. */
  readonly labels = input.required<string[]>();
  readonly series = input.required<LineSeries[]>();
  /** Formats the numbers on the side axis, e.g. 300000 as "৳300k". */
  readonly formatTick = input<(value: number) => string>(String);
  /** Formats the numbers in the tooltip. */
  readonly formatValue = input<(value: number) => string>(String);
  /** What the chart shows, for screen readers. */
  readonly ariaLabel = input('Line chart');

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    createChart<'line'>(this.canvas, () => {
      const { muted, line, font } = chartTheme();
      const formatTick = this.formatTick();
      const formatValue = this.formatValue();
      return {
        type: 'line',
        data: {
          labels: this.labels(),
          datasets: this.series().map((series) => ({
            label: series.name,
            data: series.values,
            borderColor: series.color,
            borderWidth: 2.5,
            borderDash: series.dashed ? [6, 4] : [],
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: series.color,
            tension: 0.4,
            fill: series.fill ? 'start' : false,
            backgroundColor: (context: ScriptableContext<'line'>) =>
              fadeDown(context, series.color),
          })),
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            tooltip: {
              titleFont: font,
              bodyFont: font,
              boxPadding: 4,
              callbacks: {
                label: (item) => ` ${item.dataset.label}: ${formatValue(item.parsed.y ?? 0)}`,
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              // Keep labels level; on narrow screens Chart.js skips some instead.
              ticks: { color: muted, font, maxRotation: 0, autoSkipPadding: 12 },
            },
            y: {
              grid: { color: line },
              border: { display: false },
              ticks: { color: muted, font, callback: (value) => formatTick(Number(value)) },
            },
          },
        },
      };
    });
  }
}

/** The line's colour fading to transparent towards the bottom of the chart. */
function fadeDown(context: ScriptableContext<'line'>, hex: string): CanvasGradient | string {
  const { ctx, chartArea } = context.chart;
  if (!chartArea) {
    return 'transparent'; // Not laid out yet.
  }
  const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  gradient.addColorStop(0, hex + '40');
  gradient.addColorStop(1, hex + '00');
  return gradient;
}
