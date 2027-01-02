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
import {
  matEventRound,
  matFilterAltOffRound,
  matMedicalServicesRound,
  matPersonRound,
} from '@ng-icons/material-icons/round';
import { APPOINTMENT_STATUS } from '../../../shared/appointment-status';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Badge } from '../../../shared/components/badge/badge';
import { DateRangeButton } from '../../../shared/components/date-range-button/date-range-button';
import { Menu } from '../../../shared/components/menu/menu';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { SearchInput } from '../../../shared/components/search-input/search-input';
import { FilterOption, SelectFilter } from '../../../shared/components/select-filter/select-filter';
import { AVATAR_TONES } from '../../../shared/tone';
import { Appointment, isUpcoming } from '../appointment';
import { AppointmentAction, AppointmentActionEvent, appointmentMenu } from '../appointment-actions';

export type AppointmentFilter = 'all' | 'upcoming' | 'completed' | 'cancelled' | 'no-show';

/** How many appointments each filter has in the date range. */
export type AppointmentCounts = Record<AppointmentFilter, number>;

const FILTERS: { id: AppointmentFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'no-show', label: 'No-show' },
];

/** Row buttons; the rest are in the More actions menu. */
const ACTIONS: { id: AppointmentAction; label: string; icon: string }[] = [
  { id: 'view', label: 'View', icon: matVisibilityOutline },
  { id: 'edit', label: 'Edit', icon: matEditOutline },
];

/** The appointments list, with buttons to filter it by status. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Avatar,
    Badge,
    DatePipe,
    DateRangeButton,
    Menu,
    NgIcon,
    Pagination,
    SearchInput,
    SelectFilter,
  ],
  selector: 'app-appointments-table',
  host: { class: 'block' },
  templateUrl: './appointments-table.html',
})
export class AppointmentsTable {
  readonly appointments = input.required<Appointment[]>();
  readonly counts = input.required<AppointmentCounts>();
  readonly dateRange = input.required<string>();
  /** Choices for the dentist filter. */
  readonly dentists = input.required<FilterOption[]>();
  /** Choices for the service filter. */
  readonly services = input.required<FilterOption[]>();

  /** A row button or menu item was chosen. */
  readonly action = output<AppointmentActionEvent>();

  protected readonly filters = FILTERS;
  protected readonly filter = signal<AppointmentFilter>('all');

  // Search and filters: shown, but not applied to the list yet.
  protected readonly search = signal('');
  protected readonly dentist = signal('');
  protected readonly service = signal('');
  protected readonly hasFilters = computed(
    () => this.search() !== '' || this.dentist() !== '' || this.service() !== '',
  );

  protected clearFilters(): void {
    this.search.set('');
    this.dentist.set('');
    this.service.set('');
  }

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
    const now = new Date();
    return this.filtered()
      .slice(start, start + this.pageSize)
      .map((appointment) => ({ appointment, menu: appointmentMenu(appointment, now) }));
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

  protected act(action: string, appointment: Appointment): void {
    this.action.emit({ action: action as AppointmentAction, appointment });
  }

  protected readonly actions = ACTIONS;
  protected readonly actionButton =
    'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-content hover:bg-hover @min-[58rem]:size-9';
  protected readonly status = APPOINTMENT_STATUS;
  protected readonly avatarTones = AVATAR_TONES;
  protected readonly calendarIcon = matEventRound;
  protected readonly filterIcons = {
    dentist: matPersonRound,
    service: matMedicalServicesRound,
    clear: matFilterAltOffRound,
  };
}
