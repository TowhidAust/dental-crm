import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import {
  matAssignmentRound,
  matBarChartRound,
  matCalendarMonthRound,
  matCreditCardRound,
  matExpandMoreRound,
  matHomeRound,
  matInventory2Round,
  matMedicationRound,
  matPeopleRound,
  matSettingsRound,
} from '@ng-icons/material-icons/round';

interface MenuItem {
  label: string;
  icon: string;
  link: string;
  badge?: number;
  children?: { label: string; link: string }[];
}

@Component({
  imports: [NgIcon, RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly openMenu = signal<string | null>(null);

  protected readonly expandIcon = matExpandMoreRound;

  protected readonly toothPath =
    'M7.2 2.5C4.3 2.5 2.5 4.8 2.5 7.6c0 2.3.9 3.8 1.5 5.6.6 1.9.6 4 1.1 5.9.4 1.5 1 2.4 1.9 2.4 1.2 0 1.6-1.4 1.9-3 .4-2 .9-3.9 3.1-3.9s2.7 1.9 3.1 3.9c.3 1.6.7 3 1.9 3 .9 0 1.5-.9 1.9-2.4.5-1.9.5-4 1.1-5.9.6-1.8 1.5-3.3 1.5-5.6 0-2.8-1.8-5.1-4.7-5.1-1.9 0-3.1 1-4.8 1s-2.9-1-4.8-1Z';

  protected readonly menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      link: '/dashboard',
      icon: matHomeRound,
    },
    {
      label: 'Appointments',
      link: '/appointments',
      badge: 3,
      icon: matCalendarMonthRound,
    },
    {
      label: 'Patients',
      link: '/patients',
      icon: matPeopleRound,
    },
    {
      label: 'Clinical Records',
      link: '/clinical-records',
      icon: matAssignmentRound,
    },
    {
      label: 'Billing & Payments',
      link: '/billing',
      icon: matCreditCardRound,
    },
    {
      label: 'Prescriptions',
      link: '/prescriptions',
      icon: matMedicationRound,
    },
    {
      label: 'Reports',
      link: '/reports',
      icon: matBarChartRound,
      children: [
        { label: 'Revenue', link: '/reports/revenue' },
        { label: 'Appointments', link: '/reports/appointments' },
      ],
    },
    {
      label: 'Inventory',
      link: '/inventory',
      icon: matInventory2Round,
      children: [
        { label: 'Stock', link: '/inventory/stock' },
        { label: 'Suppliers', link: '/inventory/suppliers' },
      ],
    },
    {
      label: 'Settings',
      link: '/settings',
      icon: matSettingsRound,
    },
  ];

  protected toggleMenu(label: string): void {
    this.openMenu.update((open) => (open === label ? null : label));
  }
}
