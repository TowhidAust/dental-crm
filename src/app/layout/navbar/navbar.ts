import { Component, inject } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
  matDarkModeRound,
  matExpandMoreRound,
  matLightModeRound,
  matNotificationsNoneRound,
  matSearchRound,
} from '@ng-icons/material-icons/round';
import { ThemeService } from '../../core/theme/theme';

@Component({
  imports: [NgIcon],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  protected readonly theme = inject(ThemeService);

  protected readonly icons = {
    search: matSearchRound,
    notifications: matNotificationsNoneRound,
    expand: matExpandMoreRound,
    darkMode: matDarkModeRound,
    lightMode: matLightModeRound,
  };

  // Placeholder data until login and notifications exist.
  protected readonly user = { name: 'Dr. Towhidul Islam', role: 'Admin', initials: 'TI' };
  protected readonly notificationCount = 3;
}
