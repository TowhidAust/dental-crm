import { Tone } from './tone';

/**
 * Where an appointment is in its day, in order:
 * booked (pending, scheduled, confirmed) → checked-in → in-chair → completed.
 * It can also end as cancelled or no-show.
 */
export type AppointmentStatus =
  | 'confirmed'
  | 'pending'
  | 'scheduled'
  | 'checked-in'
  | 'in-chair'
  | 'completed'
  | 'cancelled'
  | 'no-show';

/** Badge text and colour for each status. */
export const APPOINTMENT_STATUS: Record<AppointmentStatus, { label: string; tone: Tone }> = {
  confirmed: { label: 'Confirmed', tone: 'green' },
  pending: { label: 'Pending', tone: 'blue' },
  scheduled: { label: 'Scheduled', tone: 'purple' },
  'checked-in': { label: 'Checked In', tone: 'orange' },
  'in-chair': { label: 'In Chair', tone: 'teal' },
  completed: { label: 'Completed', tone: 'gray' },
  cancelled: { label: 'Cancelled', tone: 'red' },
  'no-show': { label: 'No-show', tone: 'pink' },
};

/** Booked, and the patient has not arrived yet. */
export function isBooked(status: AppointmentStatus): boolean {
  return status === 'pending' || status === 'scheduled' || status === 'confirmed';
}

/** Over, one way or another: nothing more will happen to it. */
export function isFinished(status: AppointmentStatus): boolean {
  return status === 'completed' || status === 'cancelled' || status === 'no-show';
}
