import { Routes } from '@angular/router';
import { Dashboard } from './features/dashboard/dashboard';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      {
        path: 'appointments',
        loadComponent: () =>
          import('./features/appointments/appointments').then((m) => m.Appointments),
      },
      {
        path: 'patients',
        loadComponent: () => import('./features/patients/patients').then((m) => m.Patients),
      },
      {
        path: 'clinical-records',
        loadComponent: () =>
          import('./features/clinical-records/clinical-records').then((m) => m.ClinicalRecords),
      },
      {
        path: 'billing',
        loadComponent: () => import('./features/billing/billing').then((m) => m.Billing),
      },
      {
        path: 'prescriptions',
        loadComponent: () =>
          import('./features/prescriptions/prescriptions').then((m) => m.Prescriptions),
      },
      {
        path: 'reports/revenue',
        loadComponent: () =>
          import('./features/reports/revenue-report/revenue-report').then((m) => m.RevenueReport),
      },
      {
        path: 'reports/appointments',
        loadComponent: () =>
          import('./features/reports/appointments-report/appointments-report').then(
            (m) => m.AppointmentsReport,
          ),
      },
      {
        path: 'inventory/stock',
        loadComponent: () => import('./features/inventory/stock/stock').then((m) => m.Stock),
      },
      {
        path: 'inventory/suppliers',
        loadComponent: () =>
          import('./features/inventory/suppliers/suppliers').then((m) => m.Suppliers),
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings').then((m) => m.Settings),
      },
    ],
  },
];
