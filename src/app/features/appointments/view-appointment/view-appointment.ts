import { formatDate, formatNumber } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  output,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matVisibilityOutline } from '@ng-icons/material-icons/outline';
import {
  matCallRound,
  matEventRound,
  matMedicalServicesRound,
  matPaymentsRound,
} from '@ng-icons/material-icons/round';
import { APPOINTMENT_STATUS } from '../../../shared/appointment-status';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Badge } from '../../../shared/components/badge/badge';
import { Modal } from '../../../shared/components/modal/modal';
import { Appointment } from '../appointment';
import { PAYMENT_METHODS, REMINDERS, VISIT_TYPES } from '../book-appointment/booking';

/** Everything recorded about one appointment, to read only. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Badge, Modal, NgIcon],
  selector: 'app-view-appointment',
  templateUrl: './view-appointment.html',
})
export class ViewAppointment {
  readonly appointment = input.required<Appointment>();
  readonly closed = output<void>();

  private readonly locale = inject(LOCALE_ID);

  protected readonly status = computed(() => APPOINTMENT_STATUS[this.appointment().status]);
  protected readonly phoneLink = computed(
    () => `tel:${this.appointment().phone.replace(/ /g, '')}`,
  );

  protected readonly cards = computed(() => {
    const a = this.appointment();
    return [
      {
        title: 'Appointment',
        icon: matEventRound,
        rows: [
          { label: 'Service', value: a.treatment },
          { label: 'Date', value: formatDate(a.time, 'EEE, MMM d, y', this.locale) },
          { label: 'Time', value: formatDate(a.time, 'hh:mm a', this.locale) },
          { label: 'Serial no.', value: String(a.serial) },
          { label: 'Visit type', value: labelOf(VISIT_TYPES, a.visitType) },
          ...(a.checkedInAt
            ? [{ label: 'Checked in', value: formatDate(a.checkedInAt, 'hh:mm a', this.locale) }]
            : []),
          ...(a.cancelReason ? [{ label: 'Cancel reason', value: a.cancelReason }] : []),
        ],
      },
      {
        title: 'Dentist & Payment',
        icon: matPaymentsRound,
        rows: [
          { label: 'Dentist', value: a.dentist.name },
          { label: 'Speciality', value: a.dentist.speciality },
          { label: 'Visit fee', value: `৳ ${formatNumber(a.fee, this.locale)}` },
          { label: 'Payment', value: paymentText(a) },
          ...(a.transactionId ? [{ label: 'TrxID', value: a.transactionId }] : []),
          { label: 'Reminder', value: labelOf(REMINDERS, a.reminder) },
        ],
      },
    ];
  });

  protected readonly icons = {
    title: matVisibilityOutline,
    phone: matCallRound,
    medical: matMedicalServicesRound,
  };
}

function labelOf<T>(options: { id: T; label: string }[], id: T): string {
  return options.find((option) => option.id === id)?.label ?? '';
}

function paymentText({ paymentMethod, status }: Appointment): string {
  if (paymentMethod !== 'clinic') {
    return `Paid by ${labelOf(PAYMENT_METHODS, paymentMethod)}`;
  }
  if (status === 'cancelled' || status === 'no-show') {
    return 'Not collected';
  }
  return status === 'completed' ? 'Paid at clinic' : 'Due at clinic';
}
