import { Component, inject } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
  matDarkModeRound,
  matExpandMoreRound,
  matLightModeRound,
  matMenuRound,
  matNotificationsNoneRound,
  matSearchRound,
} from '@ng-icons/material-icons/round';
import { SidebarState } from '../../core/layout/sidebar-state';
import { ThemeService } from '../../core/theme/theme';
import { Avatar } from '../../shared/components/avatar/avatar';

@Component({
  imports: [Avatar, NgIcon],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  protected readonly theme = inject(ThemeService);
  protected readonly sidebar = inject(SidebarState);

  protected readonly icons = {
    menu: matMenuRound,
    search: matSearchRound,
    notifications: matNotificationsNoneRound,
    expand: matExpandMoreRound,
    darkMode: matDarkModeRound,
    lightMode: matLightModeRound,
  };

  // Placeholder data until login and notifications exist.
  protected readonly user = { name: 'Dr. Towhidul Islam', role: 'Admin' };
  protected readonly notificationCount = 3;
}
