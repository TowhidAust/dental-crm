import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  matCheckCircleRound,
  matEventBusyRound,
  matHourglassTopRound,
  matHowToRegRound,
  matTodayRound,
  matWbSunnyRound,
} from '@ng-icons/material-icons/round';
import { MetricTile } from '../../../shared/components/metric-tile/metric-tile';
import { Panel } from '../../../shared/components/panel/panel';
import { ProgressBar } from '../../../shared/components/progress-bar/progress-bar';
import { Tone } from '../../../shared/tone';

export interface TodaySummary {
  /** All appointments booked for today. */
  appointments: number;
  /** Patients who have arrived, including those waiting. */
  checkedIn: number;
  /** Arrived and not yet in the chair. */
  waiting: number;
  completed: number;
  noShows: number;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, MetricTile, Panel, ProgressBar],
  selector: 'app-today-overview',
  host: { class: 'block' },
  template: `
    <app-panel title="Today at a Glance" [icon]="headerIcon">
      <p panelAction class="text-sm text-muted">{{ today | date: 'EEE, MMM d' }}</p>

      <div class="@container">
        <ul class="grid grid-cols-2 gap-3 @3xl:grid-cols-5">
          @for (tile of tiles(); track tile.label) {
            <!-- The total spans the row until all five fit side by side -->
            <li [class.col-span-2]="$first" class="@3xl:col-span-1">
              <app-metric-tile
                [label]="tile.label"
                [value]="tile.value"
                [icon]="tile.icon"
                [tone]="tile.tone"
              />
            </li>
          }
        </ul>
      </div>

      <div class="mt-5">
        <div class="mb-2 flex items-baseline justify-between gap-4 text-sm">
          <span class="text-muted">Day progress</span>
          <span class="font-semibold text-content">
            {{ summary().completed }} of {{ summary().appointments }} completed
          </span>
        </div>
        <app-progress-bar
          [value]="summary().completed"
          [max]="summary().appointments"
          tone="green"
          label="Today's appointments completed"
        />
      </div>
    </app-panel>
  `,
})
export class TodayOverview {
  readonly summary = input.required<TodaySummary>();

  protected readonly today = new Date();
  protected readonly headerIcon = matWbSunnyRound;

  protected readonly tiles = computed(() => {
    const s = this.summary();
    const tiles: { label: string; value: number; icon: string; tone: Tone }[] = [
      { label: 'Appointments', value: s.appointments, icon: matTodayRound, tone: 'blue' },
      { label: 'Checked In', value: s.checkedIn, icon: matHowToRegRound, tone: 'purple' },
      { label: 'Waiting', value: s.waiting, icon: matHourglassTopRound, tone: 'orange' },
      { label: 'Completed', value: s.completed, icon: matCheckCircleRound, tone: 'green' },
      { label: 'No-shows', value: s.noShows, icon: matEventBusyRound, tone: 'red' },
    ];
    return tiles;
  });
}
