import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  inject,
  LOCALE_ID,
  signal,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
  matCalendarMonthRound,
  matEventRound,
  matPersonOffRound,
} from '@ng-icons/material-icons/round';
import { AppointmentStatus } from '../../shared/appointment-status';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { Appointment, isUpcoming } from './appointment';
import { AppointmentActionEvent } from './appointment-actions';
import { AppointmentCounts, AppointmentsTable } from './appointments-table/appointments-table';
import {
  APPOINTMENT_COUNTS,
  APPOINTMENT_STATS,
  APPOINTMENTS,
  TODAY_SCHEDULE,
} from './appointments.mock';
import { BookAppointment } from './book-appointment/book-appointment';
import { Booking } from './book-appointment/booking';
import { DENTISTS, PATIENTS, SERVICES } from './book-appointment/booking.mock';
import { CancelAppointment } from './cancel-appointment/cancel-appointment';
import { printSlip } from './print-slip';
import { TodaySchedule } from './today-schedule/today-schedule';
import { ViewAppointment } from './view-appointment/view-appointment';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AppointmentsTable,
    BookAppointment,
    CancelAppointment,
    ConfirmDialog,
    NgIcon,
    StatCard,
    TodaySchedule,
    ViewAppointment,
  ],
  selector: 'app-appointments',
  styleUrl: './appointments.css',
  templateUrl: './appointments.html',
})
export class Appointments {
  protected readonly icons = {
    title: matCalendarMonthRound,
    book: matEventRound,
    noShow: matPersonOffRound,
  };

  private readonly locale = inject(LOCALE_ID);
  private readonly document = inject(DOCUMENT);

  protected readonly booking = signal(false);
  /** The appointment whose details are open. */
  protected readonly viewing = signal<Appointment | undefined>(undefined);
  /** The appointment being edited. */
  protected readonly editing = signal<Appointment | undefined>(undefined);
  /** The appointment being cancelled, waiting for a reason. */
  protected readonly cancelling = signal<Appointment | undefined>(undefined);
  /** The appointment about to be marked a no-show, waiting for confirmation. */
  protected readonly markingNoShow = signal<Appointment | undefined>(undefined);

  // Placeholder data until the appointments API exists. Changes are kept in memory only.
  protected readonly dateRange = 'Dec 1 – Dec 31, 2026';
  protected readonly patients = signal(PATIENTS);
  protected readonly dentistOptions = DENTISTS.map((d) => ({ value: String(d.id), label: d.name }));
  protected readonly serviceOptions = SERVICES.map((s) => ({ value: s, label: s }));
  private readonly all = signal(APPOINTMENTS);

  /** Latest day first, each day in time order. */
  protected readonly appointments = computed(() =>
    [...this.all()].sort(
      (a, b) =>
        new Date(b.time).setHours(0, 0, 0, 0) - new Date(a.time).setHours(0, 0, 0, 0) ||
        a.time.getTime() - b.time.getTime(),
    ),
  );
  protected readonly todaySchedule = computed(() => {
    const today = new Date().toDateString();
    return [...TODAY_SCHEDULE, ...this.all().filter((a) => a.time.toDateString() === today)].sort(
      (a, b) => a.time.getTime() - b.time.getTime(),
    );
  });

  /** The placeholder totals, adjusted by what has changed on this page. */
  protected readonly counts = computed(() => {
    const now = countByFilter(this.all());
    const start = countByFilter(APPOINTMENTS);
    return {
      all: APPOINTMENT_COUNTS.all + now.all - start.all,
      upcoming: APPOINTMENT_COUNTS.upcoming + now.upcoming - start.upcoming,
      completed: APPOINTMENT_COUNTS.completed + now.completed - start.completed,
      cancelled: APPOINTMENT_COUNTS.cancelled + now.cancelled - start.cancelled,
      'no-show': APPOINTMENT_COUNTS['no-show'] + now['no-show'] - start['no-show'],
    };
  });
  protected readonly stats = computed(() => {
    const { all, completed, upcoming, cancelled } = countByFilter(this.all());
    const values = [all, completed, upcoming, cancelled];
    return APPOINTMENT_STATS.map((stat, i) => ({ ...stat, value: values[i] }));
  });

  protected addBooking({ patient, service, ...details }: Booking): void {
    if (!patient.id) {
      const last = Math.max(...this.patients().map((p) => Number(p.id.slice(3))));
      patient = { ...patient, id: `PT-${String(last + 1).padStart(6, '0')}` };
      this.patients.update((patients) => [...patients, patient]);
    }
    const appointment: Appointment = {
      ...details,
      id: Math.max(...this.all().map((a) => a.id)) + 1,
      patientId: patient.id,
      patientName: patient.name,
      phone: patient.phone,
      treatment: service,
      status: details.paymentMethod === 'clinic' ? 'scheduled' : 'confirmed',
    };
    this.all.update((all) => [...all, appointment]);
  }

  protected updateAppointment(appointment: Appointment): void {
    // A reason only belongs to a cancelled appointment.
    const { cancelReason, ...rest } = appointment;
    const saved = appointment.status === 'cancelled' ? appointment : rest;
    this.all.update((all) => all.map((a) => (a.id === saved.id ? saved : a)));
  }

  protected act({ action, appointment }: AppointmentActionEvent): void {
    switch (action) {
      case 'view':
        this.viewing.set(appointment);
        break;
      case 'edit':
      case 'reschedule':
        this.editing.set(appointment);
        break;
      case 'rebook':
        // Opens the form as a fresh booking of the same visit; saved only if confirmed there.
        this.editing.set({ ...appointment, status: 'scheduled' });
        break;
      case 'confirm':
        this.updateAppointment({ ...appointment, status: 'confirmed' });
        break;
      case 'check-in':
        this.updateAppointment({ ...appointment, status: 'checked-in', checkedInAt: new Date() });
        break;
      case 'in-chair':
        this.updateAppointment({ ...appointment, status: 'in-chair' });
        break;
      case 'complete':
        this.updateAppointment({ ...appointment, status: 'completed' });
        break;
      case 'no-show':
        this.markingNoShow.set(appointment);
        break;
      case 'cancel':
        this.cancelling.set(appointment);
        break;
      case 'print':
        printSlip(appointment, this.locale, this.document);
        break;
      // Call and WhatsApp are links: the browser opens them.
    }
  }

  protected cancel(appointment: Appointment, reason: string): void {
    this.updateAppointment({ ...appointment, status: 'cancelled', cancelReason: reason });
  }
}

function countByFilter(appointments: Appointment[]): AppointmentCounts {
  const count = (status: AppointmentStatus) =>
    appointments.filter((a) => a.status === status).length;
  return {
    all: appointments.length,
    upcoming: appointments.filter(isUpcoming).length,
    completed: count('completed'),
    cancelled: count('cancelled'),
    'no-show': count('no-show'),
  };
}
