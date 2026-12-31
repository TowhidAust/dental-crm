import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { matCalendarMonthRound } from '@ng-icons/material-icons/round';
import { Badge } from '../../../shared/components/badge/badge';
import { ListItem } from '../../../shared/components/list-item/list-item';
import { Panel } from '../../../shared/components/panel/panel';
import { ViewAllLink } from '../../../shared/components/view-all-link/view-all-link';
import { AVATAR_TONES, Tone } from '../../../shared/tone';

export type AppointmentStatus = 'confirmed' | 'pending' | 'scheduled' | 'completed' | 'cancelled';

export interface UpcomingAppointment {
  id: number;
  patientName: string;
  treatment: string;
  time: Date;
  status: AppointmentStatus;
}

const STATUS: Record<AppointmentStatus, { label: string; tone: Tone }> = {
  confirmed: { label: 'Confirmed', tone: 'green' },
  pending: { label: 'Pending', tone: 'blue' },
  scheduled: { label: 'Scheduled', tone: 'purple' },
  completed: { label: 'Completed', tone: 'gray' },
  cancelled: { label: 'Cancelled', tone: 'red' },
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Badge, DatePipe, ListItem, Panel, ViewAllLink],
  selector: 'app-upcoming-appointments',
  host: { class: 'block' },
  templateUrl: './upcoming-appointments.html',
})
export class UpcomingAppointments {
  readonly appointments = input.required<UpcomingAppointment[]>();

  protected readonly status = STATUS;
  protected readonly avatarTones = AVATAR_TONES;
  protected readonly calendarIcon = matCalendarMonthRound;

  /** "Today", "Tomorrow", or a short date such as "Jan 5". */
  protected dayLabel(date: Date): string {
    const today = new Date();
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
