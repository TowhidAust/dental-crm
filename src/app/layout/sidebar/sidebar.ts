import { Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import {
  matAssignmentRound,
  matBarChartRound,
  matCalendarMonthRound,
  matCloseRound,
  matCreditCardRound,
  matExpandMoreRound,
  matHomeRound,
  matInventory2Round,
  matMedicationRound,
  matPeopleRound,
  matSettingsRound,
} from '@ng-icons/material-icons/round';
import { SidebarState } from '../../core/layout/sidebar-state';
import { TOOTH_PATH } from '../../shared/tooth-icon';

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
  host: { '(document:keydown.escape)': 'state.closeDrawer()' },
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  protected readonly state = inject(SidebarState);
  protected readonly openMenu = signal<string | null>(null);

  protected readonly expandIcon = matExpandMoreRound;
  protected readonly closeIcon = matCloseRound;

  constructor() {
    // Close the drawer after choosing a page.
    const subscription = inject(Router).events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.state.closeDrawer();
      }
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }

  protected readonly toothPath = TOOTH_PATH;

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
    // A collapsed sidebar has no room for a submenu: expand it and show the submenu.
    if (this.state.collapsed() && this.state.isDesktop()) {
      this.state.setCollapsed(false);
      this.openMenu.set(label);
      return;
    }
    this.openMenu.update((open) => (open === label ? null : label));
  }
}
