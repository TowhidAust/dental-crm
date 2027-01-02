import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { matEventBusyRound } from '@ng-icons/material-icons/round';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { Appointment } from '../appointment';

const REASONS = [
  'Patient requested',
  'Patient is unwell',
  'Dentist unavailable',
  'Clinic closed',
  'Other',
];

/** Asks why an appointment is being cancelled, then reports the reason. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConfirmDialog, DatePipe],
  selector: 'app-cancel-appointment',
  template: `
    <app-confirm-dialog
      title="Cancel Appointment?"
      subtitle="The time slot becomes free for other patients"
      [icon]="icon"
      confirmLabel="Cancel Appointment"
      [danger]="true"
      [confirmDisabled]="!valid()"
      (confirmed)="cancelled.emit(reasonText())"
      (closed)="closed.emit()"
    >
      <p class="mb-4 rounded-xl bg-field px-4 py-3 text-sm">
        <span class="font-semibold">{{ appointment().patientName }}</span>
        · {{ appointment().treatment }}
        <span class="block text-muted">
          {{ appointment().time | date: 'EEE, MMM d, y · hh:mm a' }}
        </span>
      </p>

      <fieldset>
        <legend class="mb-2 text-sm font-semibold">Reason</legend>
        <div class="space-y-2">
          @for (option of reasons; track option) {
            <label
              class="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-2.5 text-sm has-checked:border-red-500 has-checked:bg-red-50 dark:has-checked:bg-red-500/10"
            >
              <input
                type="radio"
                name="cancel-reason"
                [value]="option"
                [checked]="reason() === option"
                (change)="reason.set(option)"
                class="accent-red-600"
              />
              {{ option }}
            </label>
          }
        </div>
      </fieldset>

      <label class="mt-4 block text-sm font-semibold" for="cancel-note">
        Note
        @if (reason() !== 'Other') {
          <span class="font-normal text-muted">(optional)</span>
        }
      </label>
      <textarea
        id="cancel-note"
        rows="2"
        [value]="note()"
        (input)="note.set($any($event.target).value)"
        placeholder="Anything the clinic should know"
        class="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-content placeholder:text-muted focus-visible:outline-2 focus-visible:outline-blue-600 sm:text-sm"
      ></textarea>
    </app-confirm-dialog>
  `,
})
export class CancelAppointment {
  readonly appointment = input.required<Appointment>();
  /** The reason, with the note if one was written. */
  readonly cancelled = output<string>();
  readonly closed = output<void>();

  protected readonly reasons = REASONS;
  protected readonly icon = matEventBusyRound;
  protected readonly reason = signal('');
  protected readonly note = signal('');

  /** "Other" needs a note to say what it was. */
  protected readonly valid = computed(
    () => this.reason() !== '' && (this.reason() !== 'Other' || this.note().trim() !== ''),
  );
  protected readonly reasonText = computed(() => {
    const note = this.note().trim();
    if (this.reason() === 'Other') {
      return note;
    }
    return note ? `${this.reason()}: ${note}` : this.reason();
  });
}
