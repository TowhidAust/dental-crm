import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Appointments } from './appointments';
import { APPOINTMENTS } from './appointments.mock';

describe('Appointments', () => {
  it('should have mock rows that match the summary cards', () => {
    const count = (status: string) => APPOINTMENTS.filter((a) => a.status === status).length;
    expect(APPOINTMENTS.length).toBe(245);
    expect(count('completed')).toBe(205);
    expect(count('cancelled')).toBe(7);
    expect(count('no-show')).toBe(5);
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
    expect(summary()).toBe('Showing 1–10 of 205');
    expect(page.querySelectorAll('tbody tr').length).toBe(10);
  });

  it.each([
    ['All', ['Confirmed', 'Pending', 'Scheduled', 'Completed', 'Cancelled']],
    ['Upcoming', ['Confirmed', 'Pending', 'Scheduled']],
    ['Completed', ['Completed']],
    ['Cancelled', ['Cancelled']],
    ['No-show', ['No-show']],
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

  it('should move an appointment along from the More actions menu', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Appointments);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const firstRow = () => page.querySelector('tbody tr')!;
    const choose = async (label: string) => {
      const item = [...firstRow().querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
        (i) => i.textContent?.trim() === label,
      );
      expect(item, label).toBeTruthy();
      item!.click();
      await fixture.whenStable();
    };
    const status = () => firstRow().querySelector('td:nth-child(4) app-badge')?.textContent?.trim();

    // The first row is Sadia Rahman, confirmed.
    await choose('Check In');
    expect(status()).toBe('Checked In');
    await choose('Send to Chair');
    expect(status()).toBe('In Chair');
    await choose('Mark Completed');
    expect(status()).toBe('Completed');
    expect(firstRow().textContent).not.toContain('Cancel Appointment');
  });

  it('should ask for a reason before cancelling', async () => {
    // jsdom has no modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Appointments);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    [...page.querySelectorAll<HTMLElement>('tbody tr:first-child [role="menuitem"]')]
      .find((i) => i.textContent?.includes('Cancel Appointment'))!
      .click();
    await fixture.whenStable();

    const dialog = page.querySelector('app-cancel-appointment')!;
    const confirm = [...dialog.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === 'Cancel Appointment',
    )!;
    expect(confirm.disabled).toBe(true);

    dialog.querySelector<HTMLInputElement>('input[value="Patient is unwell"]')!.click();
    await fixture.whenStable();
    expect(confirm.disabled).toBe(false);
    confirm.click();
    await fixture.whenStable();

    expect(page.querySelector('tbody tr td:nth-child(4)')?.textContent?.trim()).toBe('Cancelled');
    expect(page.querySelector('app-cancel-appointment')).toBeNull();
  });
});
