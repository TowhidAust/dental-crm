import { AppointmentStatus } from '../../shared/appointment-status';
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
}

/** Still to take place: neither completed nor cancelled. */
export function isUpcoming(appointment: Pick<Appointment, 'status'>): boolean {
  return appointment.status !== 'completed' && appointment.status !== 'cancelled';
}
