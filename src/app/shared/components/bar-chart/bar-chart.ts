import { ChangeDetectionStrategy, Component, ElementRef, input, viewChild } from '@angular/core';
import { chartTheme, createChart } from '../../charts/chart-setup';

/** A bar chart drawn with Chart.js. It fills its host element, so give the host a height. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-bar-chart',
  host: { class: 'relative block' },
  template: `<canvas #canvas role="img" [attr.aria-label]="ariaLabel()"></canvas>`,
})
export class BarChart {
  /** One label per bar, e.g. day names. */
  readonly labels = input.required<string[]>();
  /** One value per bar, in the same order as the labels. */
  readonly values = input.required<number[]>();
  /** Name of the values, shown in the tooltip. */
  readonly seriesName = input('');
  /** Any CSS colour for the bars. */
  readonly color = input('#3b82f6');
  /** What the chart shows, for screen readers. */
  readonly ariaLabel = input('Bar chart');

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    createChart<'bar'>(this.canvas, () => {
      const { muted, line, font } = chartTheme();
      return {
        type: 'bar',
        data: {
          labels: this.labels(),
          datasets: [
            {
              label: this.seriesName(),
              data: this.values(),
              backgroundColor: this.color(),
              borderRadius: 6,
              maxBarThickness: 36,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            tooltip: { titleFont: font, bodyFont: font, displayColors: false },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: muted, font },
            },
            y: {
              beginAtZero: true,
              grid: { color: line },
              border: { display: false },
              ticks: { color: muted, font, precision: 0 },
            },
          },
        },
      };
    });
  }
}
