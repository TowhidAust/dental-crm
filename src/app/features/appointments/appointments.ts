import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matCalendarMonthRound, matEventRound } from '@ng-icons/material-icons/round';
import { AppointmentStatus } from '../../shared/appointment-status';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { Appointment, isUpcoming } from './appointment';
import { AppointmentCounts, AppointmentsTable } from './appointments-table/appointments-table';
import {
  APPOINTMENT_COUNTS,
  APPOINTMENT_STATS,
  APPOINTMENTS,
  TODAY_SCHEDULE,
} from './appointments.mock';
import { BookAppointment } from './book-appointment/book-appointment';
import { Booking } from './book-appointment/booking';
import { PATIENTS } from './book-appointment/booking.mock';
import { TodaySchedule } from './today-schedule/today-schedule';
import { ViewAppointment } from './view-appointment/view-appointment';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppointmentsTable, BookAppointment, NgIcon, StatCard, TodaySchedule, ViewAppointment],
  selector: 'app-appointments',
  styleUrl: './appointments.css',
  templateUrl: './appointments.html',
})
export class Appointments {
  protected readonly icons = { title: matCalendarMonthRound, book: matEventRound };

  protected readonly booking = signal(false);
  /** The appointment whose details are open. */
  protected readonly viewing = signal<Appointment | undefined>(undefined);
  /** The appointment being edited. */
  protected readonly editing = signal<Appointment | undefined>(undefined);

  // Placeholder data until the appointments API exists. Changes are kept in memory only.
  protected readonly dateRange = 'Dec 1 – Dec 31, 2026';
  protected readonly patients = signal(PATIENTS);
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
    this.all.update((all) => all.map((a) => (a.id === appointment.id ? appointment : a)));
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
  };
}
