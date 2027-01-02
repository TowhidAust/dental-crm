import { DatePipe, DecimalPipe } from '@angular/common';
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
  matFilterAltOffRound,
  matPersonRound,
  matWarningAmberRound,
  matWcRound,
} from '@ng-icons/material-icons/round';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Badge } from '../../../shared/components/badge/badge';
import { Menu } from '../../../shared/components/menu/menu';
import { Pagination } from '../../../shared/components/pagination/pagination';
import { SearchInput } from '../../../shared/components/search-input/search-input';
import { FilterOption, SelectFilter } from '../../../shared/components/select-filter/select-filter';
import { AVATAR_TONES } from '../../../shared/tone';
import { ageOf, PATIENT_STATUS, PatientRecord, patientStatus, PatientStatus } from '../patient';
import { PatientAction, PatientActionEvent, patientMenu } from '../patient-actions';

/** "all" is every patient who is not archived. */
export type PatientFilter = 'all' | PatientStatus;

/** How many patients each filter has. */
export type PatientCounts = Record<PatientFilter, number>;

const FILTERS: { id: PatientFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'new', label: 'New' },
  { id: 'inactive', label: 'Inactive' },
  { id: 'archived', label: 'Archived' },
];

/** Row buttons, not available until the patient form and profile exist. */
const ACTIONS: { id: PatientAction; label: string; icon: string }[] = [
  { id: 'view', label: 'View', icon: matVisibilityOutline },
  { id: 'edit', label: 'Edit', icon: matEditOutline },
];

const GENDERS: FilterOption[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

/** Counts patients by filter. */
export function countPatients(patients: PatientRecord[], now = new Date()): PatientCounts {
  const counts: PatientCounts = { all: 0, active: 0, new: 0, inactive: 0, archived: 0 };
  for (const patient of patients) {
    const status = patientStatus(patient, now);
    counts[status]++;
    if (status !== 'archived') {
      counts.all++;
    }
  }
  return counts;
}

/** The patient list, with buttons to filter it by status. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Avatar,
    Badge,
    DatePipe,
    DecimalPipe,
    Menu,
    NgIcon,
    Pagination,
    SearchInput,
    SelectFilter,
  ],
  selector: 'app-patients-table',
  host: { class: 'block' },
  templateUrl: './patients-table.html',
})
export class PatientsTable {
  readonly patients = input.required<PatientRecord[]>();
  readonly counts = input.required<PatientCounts>();
  /** Choices for the dentist filter. */
  readonly dentists = input.required<FilterOption[]>();

  /** A row button or menu item was chosen. */
  readonly action = output<PatientActionEvent>();

  protected readonly filters = FILTERS;
  protected readonly filter = signal<PatientFilter>('all');

  // Search and filters: shown, but not applied to the list yet.
  protected readonly search = signal('');
  protected readonly gender = signal('');
  protected readonly dentist = signal('');
  protected readonly genders = GENDERS;
  protected readonly hasFilters = computed(
    () => this.search() !== '' || this.gender() !== '' || this.dentist() !== '',
  );

  protected clearFilters(): void {
    this.search.set('');
    this.gender.set('');
    this.dentist.set('');
  }

  private readonly filtered = computed(() => {
    const filter = this.filter();
    const now = new Date();
    return this.patients()
      .map((patient) => ({ patient, status: patientStatus(patient, now) }))
      .filter(({ status }) => (filter === 'all' ? status !== 'archived' : status === filter));
  });

  protected readonly pageSize = 10;
  protected readonly total = computed(() => this.filtered().length);
  /** Goes back to the first page with another filter, and stays within the list if it shrinks. */
  protected readonly page = linkedSignal<{ filter: PatientFilter; pages: number }, number>({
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
      .map(({ patient, status }) => ({
        patient,
        status,
        age: patient.dateOfBirth ? ageOf(patient.dateOfBirth, now) : undefined,
        menu: patientMenu(patient),
      }));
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

  protected act(action: string, patient: PatientRecord): void {
    this.action.emit({ action: action as PatientAction, patient });
  }

  /** A stable colour for each patient, from the number in their id. */
  protected avatarTone(patient: PatientRecord) {
    return AVATAR_TONES[Number(patient.id.slice(3)) % AVATAR_TONES.length];
  }

  protected readonly actions = ACTIONS;
  protected readonly actionButton =
    'flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-content hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent @min-[58rem]:size-9';
  protected readonly status = PATIENT_STATUS;
  protected readonly genderLabel = { male: 'Male', female: 'Female', other: 'Other' };
  protected readonly alertIcon = matWarningAmberRound;
  protected readonly filterIcons = {
    gender: matWcRound,
    dentist: matPersonRound,
    clear: matFilterAltOffRound,
  };
}
