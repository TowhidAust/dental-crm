import { Tone } from './tone';

export type AppointmentStatus = 'confirmed' | 'pending' | 'scheduled' | 'completed' | 'cancelled';

/** Badge text and colour for each status. */
export const APPOINTMENT_STATUS: Record<AppointmentStatus, { label: string; tone: Tone }> = {
  confirmed: { label: 'Confirmed', tone: 'green' },
  pending: { label: 'Pending', tone: 'blue' },
  scheduled: { label: 'Scheduled', tone: 'purple' },
  completed: { label: 'Completed', tone: 'gray' },
  cancelled: { label: 'Cancelled', tone: 'red' },
};
