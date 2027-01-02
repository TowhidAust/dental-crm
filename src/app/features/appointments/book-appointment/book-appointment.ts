import { DatePipe, DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { NgIcon } from '@ng-icons/core';
import { matEditOutline } from '@ng-icons/material-icons/outline';
import {
  matAccessTimeRound,
  matAddRound,
  matArrowBackRound,
  matArrowForwardRound,
  matCalendarTodayRound,
  matCheckCircleRound,
  matCheckRound,
  matExpandMoreRound,
  matNotesRound,
  matPersonRound,
} from '@ng-icons/material-icons/round';
import { map } from 'rxjs';
import { APPOINTMENT_STATUS, AppointmentStatus } from '../../../shared/appointment-status';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Modal } from '../../../shared/components/modal/modal';
import { Stepper } from '../../../shared/components/stepper/stepper';
import { TOOTH_ICON } from '../../../shared/tooth-icon';
import { Appointment } from '../appointment';
import {
  BD_MOBILE,
  Booking,
  Dentist,
  formatMobile,
  isClosed,
  Patient,
  PAYMENT_METHODS,
  PaymentMethod,
  Reminder,
  REMINDERS,
  Session,
  SESSIONS,
  sessionSlots,
  toDate,
  toDay,
  VISIT_TYPES,
  visitFee,
  VisitType,
} from './booking';
import { BookingSummary } from './booking-summary';
import { DENTISTS, isAway, isTaken, MEDICAL_ALERTS, PROBLEMS, SERVICES } from './booking.mock';

/**
 * Books an appointment in three steps: who and when, visit details, then payment and confirm.
 * Given an appointment, it edits that one instead: the steps become tabs, and saving works from any.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    Avatar,
    BookingSummary,
    DatePipe,
    DecimalPipe,
    Modal,
    NgIcon,
    ReactiveFormsModule,
    Stepper,
  ],
  selector: 'app-book-appointment',
  styleUrl: './book-appointment.css',
  templateUrl: './book-appointment.html',
})
export class BookAppointment implements OnInit {
  readonly patients = input.required<Patient[]>();
  /** All appointments, so the same dentist is not booked twice. */
  readonly appointments = input.required<Appointment[]>();
  /** The appointment to edit. Leave out to book a new one. */
  readonly editing = input<Appointment>();
  /** The id of a patient to choose at the start, when booking from their record. */
  readonly patient = input<string>();
  /** A confirmed booking. A new patient has an empty id. */
  readonly booked = output<Booking>();
  /** The edited appointment, when saved. */
  readonly updated = output<Appointment>();
  readonly closed = output<void>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly modal = viewChild.required(Modal);

  protected readonly stepNames = ['Patient Info', 'Appointment Details', 'Confirm'];
  protected readonly tabNames = ['Schedule', 'Visit Details', 'Status & Payment'];
  protected readonly step = signal(0);
  /** Errors show only after trying to leave the step. */
  protected readonly attempted = signal(false);
  protected readonly done = signal<Booking | undefined>(undefined);

  protected readonly today = toDay(new Date());

  protected readonly form = this.fb.group({
    schedule: this.fb.group({
      patientId: ['', Validators.required],
      newPatient: this.fb.group({
        name: ['', [Validators.required, Validators.pattern(/\S/)]],
        phone: ['', [Validators.required, Validators.pattern(BD_MOBILE)]],
      }),
      service: ['', Validators.required],
      day: [
        '',
        [Validators.required, (control: AbstractControl<string>) => this.checkDay(control.value)],
      ],
      session: 'morning' as Session,
      time: ['', Validators.required],
      notes: '',
    }),
    details: this.fb.group({
      dentistId: [0, Validators.min(1)],
      visitType: 'new' as VisitType,
      problem: '',
      medicalAlerts: [[] as string[]],
    }),
    payment: this.fb.group({
      /** Only shown when editing. */
      status: 'scheduled' as AppointmentStatus,
      method: 'clinic' as PaymentMethod,
      transactionId: ['', [Validators.required, Validators.pattern(/^\s*[A-Za-z0-9]{8,12}\s*$/)]],
      reminder: 'sms' as Reminder,
    }),
  });
  protected readonly schedule = this.form.controls.schedule;
  protected readonly details = this.form.controls.details;
  protected readonly payment = this.form.controls.payment;
  private readonly steps: AbstractControl[] = [this.schedule, this.details, this.payment];

  protected readonly value = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  protected readonly addingPatient = signal(false);

  protected readonly day = computed(() => {
    const day = this.value().schedule.day;
    return day ? toDate(day) : undefined;
  });

  protected readonly slots = computed(() => {
    const { day, session } = this.value().schedule;
    return this.slotsOf(day, session).map((time) => ({
      time,
      date: toDate(day || this.today, time),
      free: this.freeDentists(day, time).length > 0,
    }));
  });

  protected readonly dentists = computed(() => {
    const { schedule, details } = this.value();
    const free = this.freeDentists(schedule.day, schedule.time);
    return DENTISTS.map((dentist) => ({
      dentist,
      free: free.includes(dentist),
      fee: visitFee(dentist, details.visitType),
    }));
  });

  /** What has been filled in so far. */
  protected readonly draft = computed<Partial<Booking>>(() => {
    const { schedule, details, payment } = this.value();
    const chosen = this.dentists().find((d) => d.dentist.id === details.dentistId);
    const { name, phone } = schedule.newPatient;
    const newPatient = name.trim()
      ? {
          id: '',
          name: name.trim(),
          phone: BD_MOBILE.test(phone.trim()) ? formatMobile(phone) : '',
        }
      : undefined;
    return {
      patient: this.addingPatient()
        ? newPatient
        : this.patients().find((p) => p.id === schedule.patientId),
      service: schedule.service,
      time: schedule.day && schedule.time ? toDate(schedule.day, schedule.time) : undefined,
      notes: schedule.notes.trim(),
      dentist: chosen?.dentist,
      visitType: details.visitType,
      problem: details.problem,
      medicalAlerts: details.medicalAlerts,
      fee: chosen?.fee,
      paymentMethod: payment.method,
      transactionId: payment.method === 'clinic' ? '' : payment.transactionId.trim().toUpperCase(),
      reminder: payment.reminder,
    };
  });

  protected readonly visitLabel = computed(
    () => VISIT_TYPES.find((v) => v.id === this.draft().visitType)?.label,
  );

  protected readonly services = SERVICES;
  protected readonly sessions = SESSIONS;
  protected readonly visitTypes = VISIT_TYPES;
  protected readonly problems = PROBLEMS;
  protected readonly medicalAlerts = MEDICAL_ALERTS;
  protected readonly paymentMethods = PAYMENT_METHODS;
  protected readonly reminders = REMINDERS;
  protected readonly statuses = Object.entries(APPOINTMENT_STATUS).map(([id, { label }]) => ({
    id: id as AppointmentStatus,
    label,
  }));

  protected readonly icons = {
    title: matCalendarTodayRound,
    edit: matEditOutline,
    tooth: TOOTH_ICON,
    person: matPersonRound,
    add: matAddRound,
    time: matAccessTimeRound,
    notes: matNotesRound,
    expand: matExpandMoreRound,
    back: matArrowBackRound,
    next: matArrowForwardRound,
    confirm: matCheckRound,
    done: matCheckCircleRound,
  };

  constructor() {
    this.schedule.controls.newPatient.disable();
    this.payment.controls.transactionId.disable();

    const { day, session, time } = this.schedule.controls;
    // A choice that is no longer possible is cleared, so it cannot be booked by mistake.
    for (const control of [day, session]) {
      control.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
        const slots = this.slotsOf(day.value, session.value);
        if (!slots.includes(time.value) || !this.freeDentists(day.value, time.value).length) {
          time.setValue('');
        }
      });
    }
    time.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const { dentistId } = this.details.controls;
      if (!this.freeDentists(day.value, time.value).some((d) => d.id === dentistId.value)) {
        dentistId.setValue(0);
      }
    });
    this.payment.controls.method.valueChanges.pipe(takeUntilDestroyed()).subscribe((method) => {
      const { transactionId } = this.payment.controls;
      if (method === 'clinic') {
        transactionId.disable();
      } else {
        transactionId.enable();
      }
    });
  }

  ngOnInit(): void {
    const appointment = this.editing();
    if (appointment) {
      this.fill(appointment);
    } else {
      const patient = this.patient();
      if (patient) {
        this.schedule.controls.patientId.setValue(patient);
      }
      this.selectFirstOpening();
    }
  }

  protected togglePatientForm(): void {
    const adding = !this.addingPatient();
    const { patientId, newPatient } = this.schedule.controls;
    this.addingPatient.set(adding);
    if (adding) {
      patientId.disable();
      newPatient.enable();
    } else {
      newPatient.disable();
      patientId.enable();
    }
  }

  protected toggleAlert(alert: string): void {
    const control = this.details.controls.medicalAlerts;
    control.setValue(
      control.value.includes(alert)
        ? control.value.filter((a) => a !== alert)
        : [...control.value, alert],
    );
  }

  /** Clicking the chosen problem again clears it, which radio buttons cannot do by themselves. */
  protected clearProblem(problem: string): void {
    const control = this.details.controls.problem;
    if (control.value === problem) {
      control.setValue('');
    }
  }

  protected showError(control: AbstractControl): boolean {
    return this.attempted() && control.invalid;
  }

  protected submit(): void {
    if (this.editing()) {
      this.save();
    } else {
      this.next();
    }
  }

  private next(): void {
    if (this.steps[this.step()].invalid) {
      this.showErrors();
      return;
    }
    if (this.step() < this.steps.length - 1) {
      this.goTo(this.step() + 1);
    } else {
      this.confirm();
    }
  }

  protected back(): void {
    if (this.step() === 0) {
      this.close();
    } else {
      this.goTo(this.step() - 1);
    }
  }

  protected goTo(step: number): void {
    this.attempted.set(false);
    this.step.set(step);
    this.modal().scrollToTop();
  }

  protected close(): void {
    this.modal().close();
  }

  /** Saves the edited appointment, or opens the first tab that needs attention. */
  private save(): void {
    const invalid = this.steps.findIndex((step) => step.invalid);
    if (invalid >= 0) {
      if (invalid !== this.step()) {
        this.goTo(invalid);
      }
      this.showErrors();
      return;
    }
    const before = this.editing()!;
    const { patient, service, ...details } = this.draft() as Omit<Booking, 'serial'>;
    const moved =
      details.time.getTime() !== before.time.getTime() || details.dentist.id !== before.dentist.id;
    this.updated.emit({
      ...before,
      ...details,
      treatment: service,
      status: this.payment.controls.status.value,
      serial: moved ? this.serial() : before.serial,
    });
    this.close();
  }

  private showErrors(): void {
    this.attempted.set(true);
    // After rendering, because the tab may only just have opened.
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>('input.ng-invalid:enabled, select.ng-invalid:enabled')
          ?.focus(),
      { injector: this.injector },
    );
  }

  /** The place of the chosen time in its session, from 1. */
  private serial(): number {
    const { day, session, time } = this.schedule.getRawValue();
    return this.slotsOf(day, session).indexOf(time) + 1;
  }

  private confirm(): void {
    // All three steps are valid here, so nothing in the draft is missing.
    const draft = this.draft() as Omit<Booking, 'serial'>;
    const booking: Booking = { ...draft, serial: this.serial() };
    this.done.set(booking);
    this.modal().scrollToTop();
    this.booked.emit(booking);
  }

  private freeDentists(day: string, time: string): Dentist[] {
    if (!day || !time) {
      return [];
    }
    const date = toDate(day, time);
    const editing = this.editing();
    // An appointment can keep its own time, even one that has passed.
    const unmoved = editing?.time.getTime() === date.getTime();
    if (!unmoved && (isClosed(date) || date <= new Date())) {
      return [];
    }
    const others = this.appointments().filter(
      (a) => a.id !== editing?.id && a.status !== 'cancelled' && a.status !== 'no-show',
    );
    return DENTISTS.filter(
      (dentist) =>
        !isTaken(dentist, date, others) &&
        ((unmoved && dentist.id === editing?.dentist.id) || !isAway(dentist, date)),
    );
  }

  /** The times of a session, plus the edited appointment's own time if it is not a usual one. */
  private slotsOf(day: string, session: Session): string[] {
    const slots = sessionSlots(session);
    const editing = this.editing();
    if (!editing || day !== toDay(editing.time) || session !== sessionOf(editing.time)) {
      return slots;
    }
    return [...new Set([...slots, toTime(editing.time)])].sort();
  }

  private checkDay(day: string): { past: true } | { closed: true } | null {
    const editing = this.editing();
    if (!day || (editing && day === toDay(editing.time))) {
      return null;
    }
    if (day < toDay(new Date())) {
      return { past: true };
    }
    return isClosed(toDate(day)) ? { closed: true } : null;
  }

  private fill(appointment: Appointment): void {
    // In this order, because changing the day clears the time, and the time clears the dentist.
    this.schedule.patchValue({
      patientId: appointment.patientId,
      service: appointment.treatment,
      day: toDay(appointment.time),
      session: sessionOf(appointment.time),
      notes: appointment.notes,
    });
    this.schedule.controls.time.setValue(toTime(appointment.time));
    this.schedule.controls.patientId.disable();
    this.details.setValue({
      dentistId: appointment.dentist.id,
      visitType: appointment.visitType,
      problem: appointment.problem,
      medicalAlerts: appointment.medicalAlerts,
    });
    this.payment.setValue({
      status: appointment.status,
      method: appointment.paymentMethod,
      transactionId: appointment.transactionId,
      reminder: appointment.reminder,
    });
  }

  /** Starts on the first day and session with a free time. */
  private selectFirstOpening(): void {
    const date = toDate(this.today);
    for (let i = 0; i < 14; i++) {
      const day = toDay(date);
      const session = SESSIONS.find((s) =>
        s.slots.some((time) => this.freeDentists(day, time).length > 0),
      );
      if (session) {
        this.schedule.patchValue({ day, session: session.id });
        return;
      }
      date.setDate(date.getDate() + 1);
    }
  }
}

function sessionOf(time: Date): Session {
  return time.getHours() < 15 ? 'morning' : 'evening';
}

/** For comparing with a slot, e.g. "09:30". */
function toTime(date: Date): string {
  return date.toTimeString().slice(0, 5);
}
