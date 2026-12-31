import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { matReceiptLongRound } from '@ng-icons/material-icons/round';
import { Badge } from '../../../shared/components/badge/badge';
import { ListItem } from '../../../shared/components/list-item/list-item';
import { Panel } from '../../../shared/components/panel/panel';
import { ViewAllLink } from '../../../shared/components/view-all-link/view-all-link';
import { AVATAR_TONES, Tone } from '../../../shared/tone';

export interface PendingPayment {
  id: number;
  patientName: string;
  invoiceNo: string;
  treatment: string;
  /** Amount still owed, in taka. */
  amount: number;
  dueDate: Date;
}

const DAY_MS = 24 * 60 * 60 * 1000;
/** Overdue longer than this is shown in red. */
const LONG_OVERDUE_DAYS = 30;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Badge, DecimalPipe, ListItem, Panel, ViewAllLink],
  selector: 'app-pending-payments',
  host: { class: 'block' },
  templateUrl: './pending-payments.html',
})
export class PendingPayments {
  readonly payments = input.required<PendingPayment[]>();

  protected readonly icon = matReceiptLongRound;
  protected readonly avatarTones = AVATAR_TONES;

  /** Most overdue first. */
  protected readonly sorted = computed(() =>
    [...this.payments()].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime()),
  );
  protected readonly total = computed(() =>
    this.payments().reduce((sum, payment) => sum + payment.amount, 0),
  );
  protected readonly overdueCount = computed(
    () => this.payments().filter((payment) => this.daysOverdue(payment.dueDate) > 0).length,
  );

  /** "45 days overdue" in red, "12 days overdue" or "Due today" in orange, "Due in 5 days" in blue. */
  protected dueStatus(dueDate: Date): { label: string; tone: Tone } {
    const days = this.daysOverdue(dueDate);
    if (days > 0) {
      return {
        label: `${days} ${days === 1 ? 'day' : 'days'} overdue`,
        tone: days > LONG_OVERDUE_DAYS ? 'red' : 'orange',
      };
    }
    if (days === 0) {
      return { label: 'Due today', tone: 'orange' };
    }
    const left = -days;
    return { label: `Due in ${left} ${left === 1 ? 'day' : 'days'}`, tone: 'blue' };
  }

  /** Whole days past the due date; negative when not yet due. */
  private daysOverdue(dueDate: Date): number {
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfDue = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
    return Math.round((startOfToday.getTime() - startOfDue.getTime()) / DAY_MS);
  }
}
