import {
  matAccountBalanceWalletRound,
  matBackHandRound,
  matCalendarMonthRound,
  matColorizeRound,
  matDescriptionRound,
  matGroupRound,
  matMasksRound,
  matMedicationRound,
  matVaccinesRound,
} from '@ng-icons/material-icons/round';
import { StatCardTone } from '../../shared/components/stat-card/stat-card';
import { StockItem } from './low-stock/low-stock';
import { PendingPayment } from './pending-payments/pending-payments';
import { RevenueTrendData } from './revenue-trend/revenue-trend';
import { TodaySummary } from './today-overview/today-overview';
import { UpcomingAppointment } from './upcoming-appointments/upcoming-appointments';

export interface DashboardStat {
  label: string;
  value: number;
  icon: string;
  tone: StatCardTone;
  /** Percent change from the previous period. */
  change: number;
  prefix?: string;
}

/** Placeholder figures until the dashboard API exists. */
export const DASHBOARD_STATS: DashboardStat[] = [
  {
    label: 'Total Appointments',
    value: 245,
    icon: matCalendarMonthRound,
    tone: 'blue',
    change: 12,
  },
  {
    label: 'Total Patients',
    value: 820,
    icon: matGroupRound,
    tone: 'green',
    change: 8,
  },
  {
    label: 'Total Revenue',
    value: 485000,
    prefix: '৳ ',
    icon: matAccountBalanceWalletRound,
    tone: 'purple',
    change: 15,
  },
  {
    label: 'Pending Payments',
    value: 42500,
    prefix: '৳ ',
    icon: matDescriptionRound,
    tone: 'orange',
    change: -5,
  },
];

export interface DailyAppointments {
  day: string;
  count: number;
}

/** Placeholder appointment counts for the last 7 days, Saturday to Friday. */
export const WEEKLY_APPOINTMENTS: DailyAppointments[] = [
  { day: 'Sat', count: 18 },
  { day: 'Sun', count: 24 },
  { day: 'Mon', count: 21 },
  { day: 'Tue', count: 27 },
  { day: 'Wed', count: 19 },
  { day: 'Thu', count: 30 },
  { day: 'Fri', count: 12 },
];

/** Today at the given time, so the mock list always reads "Today". */
function todayAt(hours: number, minutes: number): Date {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export const UPCOMING_APPOINTMENTS: UpcomingAppointment[] = [
  {
    id: 1,
    patientName: 'Sadia Rahman',
    treatment: 'General Checkup',
    time: todayAt(10, 0),
    status: 'confirmed',
  },
  {
    id: 2,
    patientName: 'Mohammad Hasan',
    treatment: 'Teeth Cleaning',
    time: todayAt(11, 30),
    status: 'pending',
  },
  {
    id: 3,
    patientName: 'Anika Ferdous',
    treatment: 'Dental Filling',
    time: todayAt(14, 0),
    status: 'confirmed',
  },
  {
    id: 4,
    patientName: 'Nurul Alam',
    treatment: 'Root Canal Treatment',
    time: todayAt(16, 30),
    status: 'scheduled',
  },
];

/** Placeholder figures for today. */
export const TODAY_SUMMARY: TodaySummary = {
  appointments: 32,
  checkedIn: 7,
  waiting: 3,
  completed: 18,
  noShows: 2,
};

/** A date the given number of days from today (negative for the past). */
function daysFromToday(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

/** Placeholder unpaid invoices. They add up to the Pending Payments card above. */
export const PENDING_PAYMENTS: PendingPayment[] = [
  {
    id: 1,
    patientName: 'Rafiq Uddin',
    invoiceNo: 'INV-2041',
    treatment: 'Orthodontic Braces',
    amount: 12000,
    dueDate: daysFromToday(-45),
  },
  {
    id: 2,
    patientName: 'Farhana Yasmin',
    invoiceNo: 'INV-2063',
    treatment: 'Dental Crown',
    amount: 9500,
    dueDate: daysFromToday(-32),
  },
  {
    id: 3,
    patientName: 'Kamal Hossain',
    invoiceNo: 'INV-2088',
    treatment: 'Root Canal Treatment',
    amount: 8000,
    dueDate: daysFromToday(-12),
  },
  {
    id: 4,
    patientName: 'Shirin Sultana',
    invoiceNo: 'INV-2102',
    treatment: 'Tooth Extraction',
    amount: 5500,
    dueDate: daysFromToday(0),
  },
  {
    id: 5,
    patientName: 'Imran Chowdhury',
    invoiceNo: 'INV-2117',
    treatment: 'Teeth Whitening',
    amount: 7500,
    dueDate: daysFromToday(5),
  },
];

/** Placeholder monthly revenue for 2026. December matches the Total Revenue card. */
export const REVENUE_TREND: RevenueTrendData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  collected: [
    312000, 298000, 335000, 350000, 342000, 368000, 381000, 395000, 402000, 418000, 446000, 485000,
  ],
  billed: [
    338000, 322000, 360000, 372000, 368000, 395000, 410000, 425000, 431000, 449000, 478000, 527500,
  ],
};

/** Placeholder items at or below their reorder level. */
export const LOW_STOCK_ITEMS: StockItem[] = [
  {
    id: 1,
    name: 'Lidocaine 2% Cartridges',
    category: 'Anaesthetics',
    icon: matMedicationRound,
    quantity: 0,
    reorderLevel: 100,
    unit: 'pcs',
  },
  {
    id: 2,
    name: 'Nitrile Gloves (M)',
    category: 'Protective Wear',
    icon: matBackHandRound,
    quantity: 3,
    reorderLevel: 20,
    unit: 'boxes',
  },
  {
    id: 3,
    name: 'Face Masks',
    category: 'Protective Wear',
    icon: matMasksRound,
    quantity: 4,
    reorderLevel: 15,
    unit: 'boxes',
  },
  {
    id: 4,
    name: 'Disposable Needles 27G',
    category: 'Consumables',
    icon: matVaccinesRound,
    quantity: 30,
    reorderLevel: 100,
    unit: 'pcs',
  },
  {
    id: 5,
    name: 'Composite Resin A2',
    category: 'Restorative',
    icon: matColorizeRound,
    quantity: 4,
    reorderLevel: 10,
    unit: 'syringes',
  },
];
