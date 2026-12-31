import {
  afterNextRender,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  Signal,
} from '@angular/core';
import type { Chart, ChartConfiguration, ChartType } from 'chart.js';
import { ThemeService } from '../../core/theme/theme';

/** Colours and font for charts, read from the app's theme. Browser only. */
export function chartTheme() {
  const style = getComputedStyle(document.documentElement);
  return {
    muted: style.getPropertyValue('--muted').trim(),
    line: style.getPropertyValue('--line').trim(),
    font: { family: getComputedStyle(document.body).fontFamily, size: 12 },
  };
}

/**
 * Draws a Chart.js chart on a canvas and keeps it up to date. Call it in a component constructor.
 *
 * Chart.js is loaded in the browser only, after the first render, so the server renders an
 * empty canvas. `config` is run again, and the chart redrawn, whenever a signal it reads
 * changes or the theme switches.
 */
export function createChart<T extends ChartType>(
  canvas: Signal<ElementRef<HTMLCanvasElement>>,
  config: () => ChartConfiguration<T>,
): void {
  const theme = inject(ThemeService);
  const destroyRef = inject(DestroyRef);
  const chart = signal<Chart<T> | undefined>(undefined);

  afterNextRender(async () => {
    const chartJs = await import('chart.js');
    chartJs.Chart.register(
      chartJs.BarController,
      chartJs.BarElement,
      chartJs.LineController,
      chartJs.LineElement,
      chartJs.PointElement,
      chartJs.Filler,
      chartJs.CategoryScale,
      chartJs.LinearScale,
      chartJs.Tooltip,
    );
    if (destroyRef.destroyed) {
      return;
    }
    const instance = new chartJs.Chart(canvas().nativeElement, config());
    chart.set(instance);
    destroyRef.onDestroy(() => instance.destroy());
  });

  effect(() => {
    const instance = chart();
    if (!instance) {
      return;
    }
    theme.isDark(); // Read so that a theme switch redraws the chart.
    const { data, options } = config();
    instance.data = data;
    if (options) {
      instance.options = options;
    }
    instance.update();
  });
}
