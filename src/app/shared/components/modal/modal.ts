import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matCloseRound } from '@ng-icons/material-icons/round';

let nextId = 0;

/**
 * A dialog over the page. It opens as soon as it is rendered, so wrap it in an @if and
 * remove it on (closed). Buttons marked modalFooter stay in view while the body scrolls:
 *
 *   @if (open()) {
 *     <app-modal #modal title="Add Patient" (closed)="open.set(false)">
 *       ...
 *       <div modalFooter><button type="button" (click)="modal.close()">Cancel</button></div>
 *     </app-modal>
 *   }
 *
 * Esc closes it. A click outside does not, so a half-filled form is not lost by accident.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-modal',
  template: `
    <dialog
      #dialog
      [attr.aria-labelledby]="titleId"
      (close)="closed.emit()"
      [class]="widths[size()]"
      class="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] flex-col overflow-hidden rounded-2xl border border-line bg-surface text-content shadow-2xl backdrop:bg-slate-950/60 open:flex"
    >
      <header class="flex items-center gap-4 border-b border-line px-4 py-4 sm:px-6">
        @if (icon(); as icon) {
          <span
            class="hidden size-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 sm:flex dark:bg-blue-500/15 dark:text-blue-300"
            aria-hidden="true"
          >
            <ng-icon [svg]="icon" size="26" class="block" />
          </span>
        }
        <div class="min-w-0 flex-1">
          <h2 [id]="titleId" class="text-lg font-bold sm:text-xl">{{ title() }}</h2>
          @if (subtitle()) {
            <p class="text-sm text-muted">{{ subtitle() }}</p>
          }
        </div>
        <button
          type="button"
          aria-label="Close"
          (click)="close()"
          class="-mr-2 shrink-0 cursor-pointer rounded-full p-2 hover:bg-hover"
        >
          <ng-icon [svg]="closeIcon" size="24" class="block" aria-hidden="true" />
        </button>
      </header>
      <div #body class="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <ng-content />
      </div>
      <ng-content select="[modalFooter]" />
    </dialog>
  `,
})
export class Modal {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  /** SVG of an icon shown before the title. */
  readonly icon = input<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('lg');
  /** The dialog has closed, by whatever means. */
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  protected readonly titleId = `modal-title-${nextId++}`;
  protected readonly widths = { sm: 'max-w-md', md: 'max-w-3xl', lg: 'max-w-5xl' };
  protected readonly closeIcon = matCloseRound;

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  /** Closes through the dialog itself, so focus returns to the button that opened it. */
  close(): void {
    this.dialog().nativeElement.close();
  }

  scrollToTop(): void {
    this.body().nativeElement.scrollTop = 0;
  }
}
