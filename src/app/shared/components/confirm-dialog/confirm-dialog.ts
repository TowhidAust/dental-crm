import { ChangeDetectionStrategy, Component, input, output, viewChild } from '@angular/core';
import { Modal } from '../modal/modal';

/**
 * Asks before doing something. Like Modal, it opens when rendered: wrap it in an @if and
 * remove it on (closed). Anything inside, such as a reason field, goes above the buttons.
 *
 *   @if (removing()) {
 *     <app-confirm-dialog title="Remove patient?" confirmLabel="Remove" [danger]="true"
 *       (confirmed)="remove()" (closed)="removing.set(false)">
 *       <p>This cannot be undone.</p>
 *     </app-confirm-dialog>
 *   }
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Modal],
  selector: 'app-confirm-dialog',
  template: `
    <app-modal
      size="sm"
      [title]="title()"
      [subtitle]="subtitle()"
      [icon]="icon()"
      (closed)="closed.emit()"
    >
      <ng-content />

      <div
        modalFooter
        class="flex flex-wrap justify-end gap-3 border-t border-line px-4 py-3.5 sm:px-6"
      >
        <button
          type="button"
          (click)="modal().close()"
          class="cursor-pointer rounded-xl border border-line bg-field px-5 py-2.5 text-sm font-semibold hover:bg-hover"
        >
          {{ cancelLabel() }}
        </button>
        <button
          type="button"
          (click)="confirm()"
          [disabled]="confirmDisabled()"
          class="cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          [class]="danger() ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'"
        >
          {{ confirmLabel() }}
        </button>
      </div>
    </app-modal>
  `,
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  /** SVG of an icon shown before the title. */
  readonly icon = input<string>();
  readonly confirmLabel = input('Confirm');
  readonly cancelLabel = input('Go Back');
  /** A red confirm button, for actions that cannot easily be undone. */
  readonly danger = input(false);
  readonly confirmDisabled = input(false);

  readonly confirmed = output<void>();
  /** The dialog has closed, after confirming or not. */
  readonly closed = output<void>();

  private readonly modal = viewChild.required(Modal);

  protected confirm(): void {
    this.confirmed.emit();
    this.modal().close();
  }
}
