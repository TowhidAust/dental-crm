import { Tone } from '../../shared/tone';
import { Patient } from '../appointments/book-appointment/booking';

export type Gender = 'male' | 'female' | 'other';

/** Everything the clinic keeps about a patient. The id, name and phone are shared with bookings. */
export interface PatientRecord extends Patient {
  /** Left out for a patient added from the booking form, who only gave a name and phone. */
  dateOfBirth?: Date;
  gender?: Gender;
  email: string;
  address: string;
  bloodGroup?: string;
  /** E.g. "Diabetes", "Drug allergy". */
  medicalAlerts: string[];
  registeredAt: Date;
  lastVisit?: Date;
  nextAppointment?: Date;
  /** The dentist who usually sees the patient. */
  dentistId?: number;
  /** Unpaid amount, in taka. */
  balanceDue: number;
  /** Hidden from the usual lists, but kept. */
  archived: boolean;
}

/** Worked out from the record by patientStatus, never stored. */
export type PatientStatus = 'active' | 'new' | 'inactive' | 'archived';

/** Badge text and colour for each status. */
export const PATIENT_STATUS: Record<PatientStatus, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'green' },
  new: { label: 'New', tone: 'blue' },
  inactive: { label: 'Inactive', tone: 'gray' },
  archived: { label: 'Archived', tone: 'red' },
};

/** How recently a patient must have registered to count as new. */
const NEW_DAYS = 30;
/** How recently a patient must have visited to count as active, and when a recall is due. */
const ACTIVE_MONTHS = 6;

/**
 * Archived, then new (registered in the last 30 days), then active (visited in the last
 * 6 months, or booked), otherwise inactive.
 */
export function patientStatus(patient: PatientRecord, now = new Date()): PatientStatus {
  if (patient.archived) {
    return 'archived';
  }
  const newSince = new Date(now);
  newSince.setDate(newSince.getDate() - NEW_DAYS);
  if (patient.registeredAt >= newSince) {
    return 'new';
  }
  if (patient.nextAppointment || visitedRecently(patient, now)) {
    return 'active';
  }
  return 'inactive';
}

/** Due for a check-up: last seen 6 or more months ago, with nothing booked. */
export function isRecallDue(patient: PatientRecord, now = new Date()): boolean {
  return (
    !patient.archived &&
    !patient.nextAppointment &&
    patient.lastVisit !== undefined &&
    !visitedRecently(patient, now)
  );
}

/** Age in whole years on the given day. */
export function ageOf(dateOfBirth: Date, now = new Date()): number {
  const age = now.getFullYear() - dateOfBirth.getFullYear();
  const hadBirthday =
    now.getMonth() > dateOfBirth.getMonth() ||
    (now.getMonth() === dateOfBirth.getMonth() && now.getDate() >= dateOfBirth.getDate());
  return hadBirthday ? age : age - 1;
}

function visitedRecently(patient: PatientRecord, now: Date): boolean {
  const activeSince = new Date(now);
  activeSince.setMonth(activeSince.getMonth() - ACTIVE_MONTHS);
  return patient.lastVisit !== undefined && patient.lastVisit > activeSince;
}
