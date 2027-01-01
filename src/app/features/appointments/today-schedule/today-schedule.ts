import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matCalendarMonthRound, matEventRound } from '@ng-icons/material-icons/round';
import { APPOINTMENT_STATUS } from '../../../shared/appointment-status';
import { Badge } from '../../../shared/components/badge/badge';
import { ListItem } from '../../../shared/components/list-item/list-item';
import { Panel } from '../../../shared/components/panel/panel';
import { ViewAllLink } from '../../../shared/components/view-all-link/view-all-link';
import { AVATAR_TONES } from '../../../shared/tone';
import { Appointment, isUpcoming } from '../appointment';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Badge, DatePipe, ListItem, NgIcon, Panel, ViewAllLink],
  selector: 'app-today-schedule',
  host: { class: 'block' },
  templateUrl: './today-schedule.html',
})
export class TodaySchedule {
  /** Today's appointments, in time order. */
  readonly appointments = input.required<Appointment[]>();

  protected readonly next = computed(() => this.appointments().find(isUpcoming));

  protected readonly status = APPOINTMENT_STATUS;
  protected readonly avatarTones = AVATAR_TONES;
  protected readonly icons = { header: matCalendarMonthRound, next: matEventRound };
}
