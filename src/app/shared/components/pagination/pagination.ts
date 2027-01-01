import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matChevronLeftRound, matChevronRightRound } from '@ng-icons/material-icons/round';

/**
 * "Showing 1–10 of 245" with page buttons. The parent keeps the page number (from 1) and
 * shows the matching items:
 *
 *   <app-pagination [(page)]="page" [pageSize]="10" [total]="items().length" label="Invoice pages" />
 *
 * Page numbers are replaced by "Page 1 of 25" where there is no room for them.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  selector: 'app-pagination',
  host: { class: '@container block' },
  templateUrl: './pagination.html',
})
export class Pagination {
  /** Current page, starting at 1. */
  readonly page = model.required<number>();
  /** Number of items on all pages together. */
  readonly total = input.required<number>();
  readonly pageSize = input(10);
  /** Name for screen readers. */
  readonly label = input('Pagination');

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize())),
  );
  protected readonly from = computed(() =>
    this.total() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1,
  );
  protected readonly to = computed(() => Math.min(this.page() * this.pageSize(), this.total()));

  /** Page numbers to show; null is a gap. Always seven slots on long lists, so buttons stay put. */
  protected readonly slots = computed<(number | null)[]>(() => {
    const page = this.page();
    const last = this.pageCount();
    if (last <= 7) {
      return Array.from({ length: last }, (_, i) => i + 1);
    }
    if (page <= 4) {
      return [1, 2, 3, 4, 5, null, last];
    }
    if (page >= last - 3) {
      return [1, null, last - 4, last - 3, last - 2, last - 1, last];
    }
    return [1, null, page - 1, page, page + 1, null, last];
  });

  protected readonly icons = { previous: matChevronLeftRound, next: matChevronRightRound };
}
