import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matArchiveRound, matGroupRound, matPersonAddRound } from '@ng-icons/material-icons/round';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import { APPOINTMENTS } from '../appointments/appointments.mock';
import { BookAppointment } from '../appointments/book-appointment/book-appointment';
import { Booking } from '../appointments/book-appointment/booking';
import { DENTISTS } from '../appointments/book-appointment/booking.mock';
import { isRecallDue, PatientRecord } from './patient';
import { PatientActionEvent } from './patient-actions';
import { countPatients, PatientsTable } from './patients-table/patients-table';
import { PATIENT_RECORDS, PATIENT_STATS } from './patients.mock';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BookAppointment, ConfirmDialog, NgIcon, PatientsTable, StatCard],
  selector: 'app-patients',
  styleUrl: './patients.css',
  templateUrl: './patients.html',
})
export class Patients {
  protected readonly icons = {
    title: matGroupRound,
    add: matPersonAddRound,
    archive: matArchiveRound,
  };

  // Placeholder data until the patients API exists. Changes are kept in memory only.
  private readonly all = signal(PATIENT_RECORDS);
  protected readonly patients = this.all.asReadonly();
  protected readonly appointments = APPOINTMENTS;
  protected readonly dentistOptions = DENTISTS.map((d) => ({ value: String(d.id), label: d.name }));

  /** The patient an appointment is being booked for. */
  protected readonly bookingFor = signal<PatientRecord | undefined>(undefined);
  /** The patient about to be archived, waiting for confirmation. */
  protected readonly archiving = signal<PatientRecord | undefined>(undefined);

  protected readonly counts = computed(() => countPatients(this.all()));
  protected readonly stats = computed(() => {
    const counts = this.counts();
    const recallDue = this.all().filter((p) => isRecallDue(p)).length;
    const values = [counts.all, counts.new, counts.active, recallDue];
    return PATIENT_STATS.map((stat, i) => ({ ...stat, value: values[i] }));
  });

  protected act({ action, patient }: PatientActionEvent): void {
    switch (action) {
      case 'book':
        this.bookingFor.set(patient);
        break;
      case 'archive':
        this.archiving.set(patient);
        break;
      case 'restore':
        this.update({ ...patient, archived: false });
        break;
      // View and Edit come with the patient profile and form.
      // Call and WhatsApp are links: the browser opens them.
    }
  }

  /** Shows the new visit as the patient's next appointment, or adds a patient made while booking. */
  protected addBooking({ patient, time }: Booking): void {
    if (!patient.id) {
      const last = Math.max(...this.all().map((p) => Number(p.id.slice(3))));
      const added: PatientRecord = {
        ...patient,
        id: `PT-${String(last + 1).padStart(6, '0')}`,
        email: '',
        address: '',
        medicalAlerts: [],
        registeredAt: new Date(),
        nextAppointment: time,
        balanceDue: 0,
        archived: false,
      };
      this.all.update((all) => [added, ...all]);
      return;
    }
    const current = this.all().find((p) => p.id === patient.id);
    if (current && (!current.nextAppointment || time < current.nextAppointment)) {
      this.update({ ...current, nextAppointment: time });
    }
  }

  protected update(patient: PatientRecord): void {
    this.all.update((all) => all.map((p) => (p.id === patient.id ? patient : p)));
  }
}
