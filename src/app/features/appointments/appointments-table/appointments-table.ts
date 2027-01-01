import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matEditOutline, matVisibilityOutline } from '@ng-icons/material-icons/outline';
import { matEventRound, matMoreHorizRound } from '@ng-icons/material-icons/round';
import { APPOINTMENT_STATUS } from '../../../shared/appointment-status';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Badge } from '../../../shared/components/badge/badge';
import { DateRangeButton } from '../../../shared/components/date-range-button/date-range-button';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { AVATAR_TONES } from '../../../shared/tone';
import { Appointment, isUpcoming } from '../appointment';

export type AppointmentFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';

/** How many appointments each filter has in the date range. */
export type AppointmentCounts = Record<AppointmentFilter, number>;

const FILTERS: { id: AppointmentFilter; label: string }[] = [
  { id: 'all', label: 'All Appointments' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

/** Row buttons. More actions does nothing yet. */
const ACTIONS = [
  { id: 'view', label: 'View', icon: matVisibilityOutline },
  { id: 'edit', label: 'Edit', icon: matEditOutline },
  { id: 'more', label: 'More actions', icon: matMoreHorizRound },
];

/** The appointments list, with buttons to filter it by status. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Badge, DatePipe, DateRangeButton, NgIcon, Pagination],
  selector: 'app-appointments-table',
  host: { class: 'block' },
  templateUrl: './appointments-table.html',
})
export class AppointmentsTable {
  readonly appointments = input.required<Appointment[]>();
  readonly counts = input.required<AppointmentCounts>();
  readonly dateRange = input.required<string>();

  /** The view button of a row was clicked. */
  readonly view = output<Appointment>();
  /** The edit button of a row was clicked. */
  readonly edit = output<Appointment>();

  protected readonly filters = FILTERS;
  protected readonly filter = signal<AppointmentFilter>('all');

  private readonly filtered = computed(() => {
    const filter = this.filter();
    return this.appointments().filter(
      (appointment) =>
        filter === 'all' ||
        (filter === 'upcoming' ? isUpcoming(appointment) : appointment.status === filter),
    );
  });

  protected readonly pageSize = 10;
  protected readonly total = computed(() => this.filtered().length);
  /** Goes back to the first page with another filter, and stays within the list if it shrinks. */
  protected readonly page = linkedSignal<{ filter: AppointmentFilter; pages: number }, number>({
    source: () => ({
      filter: this.filter(),
      pages: Math.max(1, Math.ceil(this.total() / this.pageSize)),
    }),
    computation: ({ filter, pages }, previous) =>
      previous?.source.filter === filter ? Math.min(previous.value, pages) : 1,
  });
  protected readonly rows = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  constructor() {
    // Start at the top again when the page or filter changes.
    effect(() => {
      this.page();
      this.filter();
      this.scroller().nativeElement.scrollTop = 0;
    });
  }

  protected act(id: string, appointment: Appointment): void {
    if (id === 'view') {
      this.view.emit(appointment);
    } else if (id === 'edit') {
      this.edit.emit(appointment);
    }
  }

  protected readonly actions = ACTIONS;
  protected readonly status = APPOINTMENT_STATUS;
  protected readonly avatarTones = AVATAR_TONES;
  protected readonly calendarIcon = matEventRound;
}
