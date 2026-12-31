import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { matWarningAmberRound } from '@ng-icons/material-icons/round';
import { Badge } from '../../../shared/components/badge/badge';
import { ListItem } from '../../../shared/components/list-item/list-item';
import { Panel } from '../../../shared/components/panel/panel';
import { ProgressBar } from '../../../shared/components/progress-bar/progress-bar';
import { ViewAllLink } from '../../../shared/components/view-all-link/view-all-link';
import { Tone } from '../../../shared/tone';

export interface StockItem {
  id: number;
  name: string;
  category: string;
  /** SVG of an icon for the item, e.g. an @ng-icons icon. */
  icon: string;
  quantity: number;
  /** Reorder when the quantity is at or below this. */
  reorderLevel: number;
  /** e.g. "boxes", "cartridges". */
  unit: string;
}

/** At or below this share of the reorder level, an item is critical. */
const CRITICAL_SHARE = 0.25;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Badge, ListItem, Panel, ProgressBar, ViewAllLink],
  selector: 'app-low-stock',
  host: { class: 'block' },
  templateUrl: './low-stock.html',
})
export class LowStock {
  /** Items at or below their reorder level. */
  readonly items = input.required<StockItem[]>();

  protected readonly icon = matWarningAmberRound;

  /** Emptiest first. */
  protected readonly sorted = computed(() => [...this.items()].sort((a, b) => share(a) - share(b)));
  protected readonly outOfStock = computed(
    () => this.items().filter((item) => item.quantity === 0).length,
  );

  protected status(item: StockItem): { label: string; tone: Tone } {
    if (item.quantity === 0) {
      return { label: 'Out of stock', tone: 'red' };
    }
    if (share(item) <= CRITICAL_SHARE) {
      return { label: 'Critical', tone: 'red' };
    }
    return { label: 'Low', tone: 'orange' };
  }
}

/** Quantity as a share of the reorder level. */
function share(item: StockItem): number {
  return item.reorderLevel > 0 ? item.quantity / item.reorderLevel : 1;
}
