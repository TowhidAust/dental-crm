import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Appointments } from './appointments';
import { APPOINTMENTS } from './appointments.mock';

describe('Appointments', () => {
  it('should have mock rows that match the summary cards', () => {
    const count = (status: string) => APPOINTMENTS.filter((a) => a.status === status).length;
    expect(APPOINTMENTS.length).toBe(245);
    expect(count('completed')).toBe(210);
    expect(count('cancelled')).toBe(7);
  });

  it('should show ten rows a page and return to page 1 when the filter changes', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Appointments);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const summary = () => page.querySelector('app-pagination p')?.textContent?.trim();

    page.querySelector<HTMLElement>('[aria-label="Page 25"]')!.click();
    await fixture.whenStable();
    expect(summary()).toBe('Showing 241–245 of 245');
    expect(page.querySelectorAll('tbody tr').length).toBe(5);

    page.querySelectorAll<HTMLElement>('[aria-pressed]')[2].click();
    await fixture.whenStable();
    expect(summary()).toBe('Showing 1–10 of 210');
    expect(page.querySelectorAll('tbody tr').length).toBe(10);
  });

  it.each([
    ['All Appointments', ['Confirmed', 'Pending', 'Scheduled', 'Completed', 'Cancelled']],
    ['Upcoming', ['Confirmed', 'Pending', 'Scheduled']],
    ['Completed', ['Completed']],
    ['Cancelled', ['Cancelled']],
  ])('should list the matching statuses for the %s filter', async (label, expected) => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Appointments);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    const button = [...page.querySelectorAll<HTMLElement>('[aria-pressed]')].find((b) =>
      b.textContent?.includes(label),
    );
    button!.click();
    await fixture.whenStable();

    const statuses = [...page.querySelectorAll('tbody app-badge')].map((b) =>
      b.textContent?.trim(),
    );
    expect(new Set(statuses)).toEqual(new Set(expected));
    expect(button!.getAttribute('aria-pressed')).toBe('true');
  });
});
