import { AppointmentStatus, isFinished } from '../../shared/appointment-status';
import { Booking } from './book-appointment/booking';

/** What was filled in when booking, apart from who, what and when. */
export type VisitDetails = Omit<Booking, 'patient' | 'service' | 'time'>;

export interface Appointment extends VisitDetails {
  id: number;
  /** E.g. "PT-000184". */
  patientId: string;
  patientName: string;
  phone: string;
  treatment: string;
  time: Date;
  status: AppointmentStatus;
  /** When the patient arrived. */
  checkedInAt?: Date;
  /** Why it was cancelled. */
  cancelReason?: string;
}

/** Still to take place or under way: not completed, cancelled or a no-show. */
export function isUpcoming(appointment: Pick<Appointment, 'status'>): boolean {
  return !isFinished(appointment.status);
}
