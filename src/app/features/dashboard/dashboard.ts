import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { matDateRangeRound, matExpandMoreRound } from '@ng-icons/material-icons/round';
import { BarChart } from '../../shared/components/bar-chart/bar-chart';
import { Panel } from '../../shared/components/panel/panel';
import { StatCard } from '../../shared/components/stat-card/stat-card';
import {
  DASHBOARD_STATS,
  LOW_STOCK_ITEMS,
  PENDING_PAYMENTS,
  REVENUE_TREND,
  TODAY_SUMMARY,
  UPCOMING_APPOINTMENTS,
  WEEKLY_APPOINTMENTS,
} from './dashboard.mock';
import { LowStock } from './low-stock/low-stock';
import { PendingPayments } from './pending-payments/pending-payments';
import { RevenueTrend } from './revenue-trend/revenue-trend';
import { TodayOverview } from './today-overview/today-overview';
import { UpcomingAppointments } from './upcoming-appointments/upcoming-appointments';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BarChart,
    LowStock,
    NgIcon,
    Panel,
    PendingPayments,
    RevenueTrend,
    StatCard,
    TodayOverview,
    UpcomingAppointments,
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly icons = { calendar: matDateRangeRound, expand: matExpandMoreRound };

  // Placeholder data until login and the dashboard API exist.
  protected readonly userName = 'Dr. Towhidul Islam';
  protected readonly dateRange = 'Dec 1 – Dec 31, 2026';
  protected readonly stats = DASHBOARD_STATS;

  protected readonly todaySummary = TODAY_SUMMARY;
  protected readonly pendingPayments = PENDING_PAYMENTS;
  protected readonly revenueTrend = REVENUE_TREND;
  protected readonly lowStockItems = LOW_STOCK_ITEMS;
  protected readonly upcomingAppointments = UPCOMING_APPOINTMENTS;

  protected readonly weekDays = WEEKLY_APPOINTMENTS.map((d) => d.day);
  protected readonly weekCounts = WEEKLY_APPOINTMENTS.map((d) => d.count);
  protected readonly weekTotal = this.weekCounts.reduce((sum, count) => sum + count, 0);
}
