import {
  matArchiveRound,
  matCallRound,
  matChatRound,
  matEventRound,
  matUnarchiveRound,
} from '@ng-icons/material-icons/round';
import { MenuItem } from '../../shared/components/menu/menu';
import { phoneLink, whatsAppLink } from '../appointments/appointment-actions';
import { PatientRecord } from './patient';

export type PatientAction = 'view' | 'edit' | 'book' | 'call' | 'whatsapp' | 'archive' | 'restore';

export interface PatientActionEvent {
  action: PatientAction;
  patient: PatientRecord;
}

/** The More actions menu of a patient: booking, ways to reach them, then archiving. */
export function patientMenu(patient: PatientRecord): MenuItem[][] {
  const booking: MenuItem[] = patient.archived
    ? []
    : [{ id: 'book', label: 'Book Appointment', icon: matEventRound }];

  const contact: MenuItem[] = [
    { id: 'call', label: 'Call Patient', icon: matCallRound, href: phoneLink(patient.phone) },
    { id: 'whatsapp', label: 'WhatsApp', icon: matChatRound, href: whatsAppLink(patient.phone) },
  ];

  const archiving: MenuItem[] = patient.archived
    ? [{ id: 'restore', label: 'Restore Patient', icon: matUnarchiveRound }]
    : [{ id: 'archive', label: 'Archive Patient', icon: matArchiveRound, danger: true }];

  return [booking, contact, archiving].filter((group) => group.length > 0);
}
