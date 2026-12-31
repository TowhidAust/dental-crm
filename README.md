# DentalCrm

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.2.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Dark and light mode

The theme depends on one thing: whether the `<html>` element has the `dark` class.

- `<html class="dark">` is dark mode
- `<html>` is light mode

### How it works

1. **The page opens.** A small script in `src/index.html` runs before anything is drawn. It uses the choice saved in `localStorage` (key: `theme`). If nothing is saved, it follows the computer's light or dark setting. It then adds or removes the `dark` class.
2. **The colours apply.** `src/styles.css` defines each colour twice, under `:root` for light and `.dark` for dark. The browser uses the set that matches the class.
3. **Angular starts.** `ThemeService` reads the class that the script set, so both agree on the current theme.
4. **The user clicks the moon/sun button.** The navbar calls `theme.toggle()`, which switches the class and saves `dark` or `light` in `localStorage`.
5. **The computer's setting changes.** The app follows it only if the user has never clicked the button.

### Files

| File | What it does |
| --- | --- |
| `src/index.html` | Sets the theme before the first paint, so dark mode does not flash white |
| `src/styles.css` | Holds all theme colours and makes Tailwind's `dark:` classes follow the `dark` class |
| `src/app/core/theme/theme.ts` | `ThemeService`: switches the theme, saves the choice and follows the computer's setting |
| `src/app/core/theme/theme.spec.ts` | Tests for `ThemeService` |
| `src/app/layout/navbar/navbar.ts` | Injects `ThemeService` and provides the icons for the button |
| `src/app/layout/navbar/navbar.html` | The moon/sun button |
| `src/app/layout/sidebar/sidebar.html` | Uses the `sidebar` colours |
| `src/app/layout/main-layout/main-layout.html` | Uses `bg-page` for the page background |
| `angular.json` | Turns off `inlineCritical` for production, because it leaves out the dark colours and can cause a white flash |

The `localStorage` key `theme` is used in both `src/index.html` and `theme.ts`. If you rename it, change both.

### Using the colours

Use these classes instead of fixed colours such as `bg-white` or `text-slate-900`. They switch with the theme automatically.

| Class | Use for |
| --- | --- |
| `bg-page` | Page background |
| `bg-surface` | Cards, navbar, popups |
| `bg-field` | Inputs |
| `hover:bg-hover` | Hover background |
| `border-line` | Borders |
| `text-content` | Main text |
| `text-muted` | Secondary text |

The sidebar has its own set, such as `bg-sidebar` and `text-sidebar-text`.

```html
<div class="rounded-xl border border-line bg-surface p-6">
  <h2 class="text-content">Total Patients</h2>
  <p class="text-muted">This month</p>
</div>
```

For a one-off colour, use `dark:`, for example `bg-blue-100 dark:bg-blue-900`.

`<ng-icon>` ignores text colour classes placed directly on it. Set the colour on its parent, or use `color="var(--muted)"`.

### Changing or adding a colour

To change a colour, edit its value in `src/styles.css` under `:root` (light) or `.dark` (dark).

To add one, put it in all three places in `src/styles.css`:

```css
:root {
  --success: #15803d;
}

.dark {
  --success: #4ade80;
}

@theme inline {
  --color-success: var(--success);
}
```

You can then use `text-success`, `bg-success` and `border-success`.

### Reading the theme in a component

```ts
import { inject } from '@angular/core';
import { ThemeService } from '../../core/theme/theme'; // adjust the path to your file

export class Example {
  protected readonly theme = inject(ThemeService);
}
```

`theme.isDark()` returns `true` in dark mode, and `theme.toggle()` switches the theme.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
