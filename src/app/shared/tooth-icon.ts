/** Outline of a tooth in a 24 by 24 box. */
export const TOOTH_PATH =
  'M7.2 2.5C4.3 2.5 2.5 4.8 2.5 7.6c0 2.3.9 3.8 1.5 5.6.6 1.9.6 4 1.1 5.9.4 1.5 1 2.4 1.9 2.4 1.2 0 1.6-1.4 1.9-3 .4-2 .9-3.9 3.1-3.9s2.7 1.9 3.1 3.9c.3 1.6.7 3 1.9 3 .9 0 1.5-.9 1.9-2.4.5-1.9.5-4 1.1-5.9.6-1.8 1.5-3.3 1.5-5.6 0-2.8-1.8-5.1-4.7-5.1-1.9 0-3.1 1-4.8 1s-2.9-1-4.8-1Z';

/** The tooth as an icon for <ng-icon [svg]>, in the current text colour. */
export const TOOTH_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="${TOOTH_PATH}"/></svg>`;
