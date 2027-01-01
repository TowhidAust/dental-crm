import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
  matAccessTimeRound,
  matCalendarTodayRound,
  matCallRound,
  matInfoRound,
  matMedicalServicesRound,
  matPaymentsRound,
} from '@ng-icons/material-icons/round';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Badge } from '../../../shared/components/badge/badge';
import { TOOTH_ICON } from '../../../shared/tooth-icon';
import { Booking } from './booking';

/** What has been chosen so far. Anything still missing shows as a dash. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Avatar, Badge, DatePipe, DecimalPipe, NgIcon],
  selector: 'app-booking-summary',
  host: { class: 'block' },
  template: `
    <section aria-label="Appointment summary" class="overflow-hidden rounded-xl border border-line">
      <h3 class="flex items-center gap-3 bg-blue-50 px-4 py-3.5 font-semibold dark:bg-blue-500/10">
        <ng-icon
          [svg]="icons.tooth"
          size="24"
          class="block text-blue-600! dark:text-blue-400!"
          aria-hidden="true"
        />
        Appointment Summary
      </h3>

      <div class="px-4 pb-4">
        <div class="flex items-center gap-3 border-b border-line py-4">
          @if (booking().patient; as patient) {
            <app-avatar [name]="patient.name" tone="blue" />
            <div class="min-w-0 text-sm">
              <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-semibold">
                <span class="min-w-0 break-words">{{ patient.name }}</span>
                <app-badge [tone]="patient.id ? 'green' : 'blue'" class="py-0.5!">
                  {{ patient.id ? 'Active' : 'New' }}
                </app-badge>
              </p>
              @if (patient.id) {
                <p class="text-muted">Patient ID: {{ patient.id }}</p>
              }
              @if (patient.phone) {
                <p class="flex items-center gap-1.5 text-muted">
                  <ng-icon [svg]="icons.phone" size="16" class="block" aria-hidden="true" />
                  {{ patient.phone }}
                </p>
              }
            </div>
          } @else {
            <p class="text-sm text-muted">No patient selected yet.</p>
          }
        </div>

        <dl class="divide-y divide-line border-b border-line text-sm">
          <div class="flex items-center gap-2.5 py-3">
            <ng-icon [svg]="icons.tooth" size="20" class="icon" aria-hidden="true" />
            <dt class="text-muted">Service</dt>
            <dd class="ml-auto text-right font-medium">{{ booking().service || '–' }}</dd>
          </div>
          <div class="flex items-center gap-2.5 py-3">
            <ng-icon [svg]="icons.date" size="20" class="icon" aria-hidden="true" />
            <dt class="text-muted">Date</dt>
            <dd class="ml-auto text-right font-medium">
              {{ day() ? (day() | date: 'MMM d, y (EEE)') : '–' }}
            </dd>
          </div>
          <div class="flex items-center gap-2.5 py-3">
            <ng-icon [svg]="icons.time" size="20" class="icon" aria-hidden="true" />
            <dt class="text-muted">Time</dt>
            <dd class="ml-auto text-right font-medium">
              {{ booking().time ? (booking().time | date: 'hh:mm a') : '–' }}
            </dd>
          </div>
          @if (booking().dentist; as dentist) {
            <div class="flex items-center gap-2.5 py-3">
              <ng-icon [svg]="icons.dentist" size="20" class="icon" aria-hidden="true" />
              <dt class="text-muted">Dentist</dt>
              <dd class="ml-auto text-right font-medium">{{ dentist.name }}</dd>
            </div>
            <div class="flex items-center gap-2.5 py-3">
              <ng-icon [svg]="icons.fee" size="20" class="icon" aria-hidden="true" />
              <dt class="text-muted">Visit fee</dt>
              <dd class="ml-auto text-right font-semibold">৳ {{ booking().fee | number }}</dd>
            </div>
          }
        </dl>

        <p
          class="mt-4 flex items-start gap-3 rounded-lg bg-blue-100 px-3.5 py-3 text-sm text-blue-800 dark:bg-blue-500/15 dark:text-blue-200"
        >
          <ng-icon [svg]="icons.info" size="20" class="block shrink-0" aria-hidden="true" />
          Please arrive 10 minutes early for your appointment.
        </p>
      </div>
    </section>
  `,
  styles: `
    .icon {
      display: block;
      flex-shrink: 0;
      color: var(--color-blue-500, #3b82f6) !important;
    }
  `,
})
export class BookingSummary {
  readonly booking = input.required<Partial<Booking>>();
  /** Shown before a time has been chosen. */
  readonly day = input<Date>();

  protected readonly icons = {
    tooth: TOOTH_ICON,
    date: matCalendarTodayRound,
    time: matAccessTimeRound,
    dentist: matMedicalServicesRound,
    fee: matPaymentsRound,
    phone: matCallRound,
    info: matInfoRound,
  };
}
