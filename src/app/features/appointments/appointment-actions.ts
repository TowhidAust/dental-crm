import {
  matAirlineSeatReclineNormalRound,
  matCallRound,
  matChatRound,
  matCheckCircleRound,
  matEventBusyRound,
  matEventRepeatRound,
  matHowToRegRound,
  matPersonOffRound,
  matPrintRound,
  matThumbUpRound,
} from '@ng-icons/material-icons/round';
import { isBooked } from '../../shared/appointment-status';
import { MenuItem } from '../../shared/components/menu/menu';
import { Appointment } from './appointment';

export type AppointmentAction =
  | 'view'
  | 'edit'
  | 'confirm'
  | 'check-in'
  | 'in-chair'
  | 'complete'
  | 'reschedule'
  | 'rebook'
  | 'no-show'
  | 'cancel'
  | 'print'
  | 'call'
  | 'whatsapp';

export interface AppointmentActionEvent {
  action: AppointmentAction;
  appointment: Appointment;
}

/**
 * The More actions menu of an appointment: the next steps its status allows,
 * then ways to reach the patient, then cancelling.
 */
export function appointmentMenu(appointment: Appointment, now = new Date()): MenuItem[][] {
  const { status } = appointment;
  const booked = isBooked(status);

  const steps: MenuItem[] = [];
  if (status === 'pending' || status === 'scheduled') {
    steps.push({ id: 'confirm', label: 'Confirm Appointment', icon: matThumbUpRound });
  }
  if (booked) {
    steps.push({ id: 'check-in', label: 'Check In', icon: matHowToRegRound });
  }
  if (status === 'checked-in') {
    steps.push({ id: 'in-chair', label: 'Send to Chair', icon: matAirlineSeatReclineNormalRound });
  }
  if (status === 'in-chair') {
    steps.push({ id: 'complete', label: 'Mark Completed', icon: matCheckCircleRound });
  }
  if (booked) {
    steps.push({ id: 'reschedule', label: 'Reschedule', icon: matEventRepeatRound });
  }
  if (status === 'cancelled' || status === 'no-show') {
    steps.push({ id: 'rebook', label: 'Rebook', icon: matEventRepeatRound });
  }

  const contact: MenuItem[] = [
    { id: 'call', label: 'Call Patient', icon: matCallRound, href: phoneLink(appointment.phone) },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: matChatRound,
      href: whatsAppLink(appointment.phone),
    },
    { id: 'print', label: 'Print Slip', icon: matPrintRound },
  ];

  const ending: MenuItem[] = [];
  // Only once the time has come: before that the patient may still arrive.
  if (booked && appointment.time <= now) {
    ending.push({ id: 'no-show', label: 'Mark No-show', icon: matPersonOffRound, danger: true });
  }
  if (booked || status === 'checked-in') {
    ending.push({
      id: 'cancel',
      label: 'Cancel Appointment',
      icon: matEventBusyRound,
      danger: true,
    });
  }

  return [steps, contact, ending].filter((group) => group.length > 0);
}

/** "+880 1712 345678" becomes "tel:+8801712345678". */
export function phoneLink(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

/** "+880 1712 345678" becomes "https://wa.me/8801712345678". */
export function whatsAppLink(phone: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}`;
}
