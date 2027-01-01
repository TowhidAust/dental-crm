import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Appointments } from '../appointments';
import { BD_MOBILE, formatMobile } from './booking';

describe('Mobile numbers', () => {
  it.each(['01712345678', '+8801712345678', '8801712345678', '+880 1712 345678', '01712-345678'])(
    'should accept %s',
    (value) => {
      expect(BD_MOBILE.test(value)).toBe(true);
      expect(formatMobile(value)).toBe('+880 1712 345678');
    },
  );

  it.each(['0171234567', '017123456789', '01212345678', 'abc'])('should reject %s', (value) => {
    expect(BD_MOBILE.test(value)).toBe(false);
  });
});

describe('BookAppointment', () => {
  beforeEach(() => {
    // Saturday morning, before opening. Only the clock is replaced, not the timers.
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 2, 8, 0) });
    // jsdom has no modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  afterEach(() => vi.useRealTimers());

  async function open(action: 'book' | 'none' = 'book') {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Appointments);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const dialog = () => page.querySelector('dialog');
    const click = async (text: string, root: HTMLElement = dialog() ?? page) => {
      const target = [...root.querySelectorAll<HTMLElement>('button, label.choice')].find((e) =>
        e.textContent?.includes(text),
      );
      expect(target, text).toBeTruthy();
      target!.click();
      await fixture.whenStable();
    };
    const fill = async (selector: string, value: string) => {
      const field = dialog()!.querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input'));
      await fixture.whenStable();
    };
    const errors = () =>
      [...dialog()!.querySelectorAll('.error')].map((e) => e.textContent?.trim());
    const freeTime = () =>
      dialog()!
        .querySelector('input[formcontrolname="time"]:not([disabled])')!
        .closest('label')!
        .textContent!.trim();
    if (action === 'book') {
      await click('Book Appointment', page);
    }
    const edit = async (name: string) => {
      page.querySelector<HTMLElement>(`[aria-label="Edit: ${name}"]`)!.click();
      await fixture.whenStable();
    };
    return {
      edit,
      page,
      dialog,
      click,
      fill,
      errors,
      freeTime,
      settle: () => fixture.whenStable(),
    };
  }

  it('should ask for what is missing before moving on', async () => {
    const { click, errors } = await open();
    await click('Next: Details');
    expect(errors()).toEqual([
      'Choose a patient, or add a new one.',
      'Choose a service.',
      'Choose a time.',
    ]);
  });

  it('should not offer times on Fridays', async () => {
    const { dialog, fill, errors } = await open();
    await fill('#day', '2027-01-08');
    expect(errors()[0]).toContain('closed on Fridays');
    expect(dialog()!.querySelector('input[formcontrolname="time"]:not([disabled])')).toBeNull();
  });

  it('should open an appointment that has passed and save it unchanged', async () => {
    const { page, dialog, click, edit } = await open('none');
    const before = page.querySelector('tbody')!.textContent;
    await edit('Anika Ferdous'); // 02:00 PM, outside the usual slots
    expect(dialog()!.textContent).toContain('Edit Appointment');
    expect(dialog()!.querySelector<HTMLSelectElement>('#patient')!.disabled).toBe(true);
    expect(dialog()!.querySelector<HTMLInputElement>('#day')!.value).toBe('2026-12-31');
    expect(
      dialog()!.querySelector('input[formcontrolname="time"]:checked')!.closest('label')!
        .textContent,
    ).toContain('02:00 PM');
    await click('Save Changes');
    expect(dialog()).toBeNull();
    expect(page.querySelector('tbody')!.textContent).toBe(before);
  });

  it('should update the row and the totals', async () => {
    const { page, dialog, click, fill, edit } = await open('none');
    await edit('Sadia Rahman');
    await fill('#service', 'Dental Crown');
    await click('Status & Payment');
    await click('Cancelled');
    await click('Save Changes');
    expect(dialog()).toBeNull();
    const row = page.querySelector('tbody tr')!.textContent;
    expect(row).toContain('Dental Crown');
    expect(row).toContain('Cancelled');
    const stats = [...page.querySelectorAll('app-stat-card')].map((e) => e.textContent);
    expect(stats[0]).toContain('245');
    expect(stats[2]).toContain('27');
    expect(stats[3]).toContain('8');
  });

  it('should open the tab with a mistake when saving', async () => {
    const { dialog, click, fill, errors, freeTime, edit } = await open('none');
    await edit('Sadia Rahman');
    await fill('#day', '2027-01-04');
    await click('Status & Payment');
    await click('Save Changes');
    expect(errors()).toEqual(['Choose a time.']);

    await click(freeTime());
    await click('Status & Payment');
    await click('bKash');
    await fill('#trx', 'x');
    await click('Visit Details');
    dialog()!
      .querySelector<HTMLElement>('input[formcontrolname="dentistId"]:not([disabled])')!
      .click();
    await click('Save Changes');
    expect(errors()[0]).toContain('Enter the TrxID');
  });

  it('should book a new patient paying by bKash', async () => {
    const { page, dialog, click, fill, errors, freeTime, settle } = await open();
    await click('Add New');
    await fill('#new-name', 'Tanvir Ahmed');
    await fill('#new-phone', '01798765432');
    await fill('#service', 'Dental Filling');
    await fill('#day', '2027-01-04');
    const time = freeTime();
    await click(time);
    await click('Next: Details');

    await click('Next: Confirm');
    expect(errors()).toEqual(['Choose a dentist.']);
    dialog()!
      .querySelector<HTMLElement>('input[formcontrolname="dentistId"]:not([disabled])')!
      .click();
    await click('Diabetes');
    await click('Next: Confirm');

    expect(dialog()!.textContent).toContain('Diabetes');
    await click('bKash');
    await click('Confirm Booking');
    expect(errors()[0]).toContain('Enter the TrxID');
    await fill('#trx', 'bfj90abc12');
    await click('Confirm Booking');
    expect(dialog()!.textContent).toContain('Appointment Booked');
    expect(dialog()!.textContent).toContain('BFJ90ABC12');

    await click('Done');
    expect(dialog()).toBeNull();
    const row = page.querySelector('tbody tr')!.textContent;
    expect(row).toContain('Tanvir Ahmed');
    expect(row).toContain('+880 1798 765432');
    expect(row).toContain(time);
    expect(row).toContain('Confirmed');
    expect(page.querySelector('app-stat-card')!.textContent).toContain('246');

    page.querySelector<HTMLElement>('[aria-label="View: Tanvir Ahmed"]')!.click();
    await settle();
    const details = dialog()!.textContent;
    for (const text of ['Tanvir Ahmed', 'PT-000193', 'Diabetes', 'Paid by bKash', 'BFJ90ABC12']) {
      expect(details).toContain(text);
    }
    await click('Close');
    expect(dialog()).toBeNull();

    await click('Book Appointment', page);
    expect(dialog()!.querySelector('#patient')!.textContent).toContain('Tanvir Ahmed');
  });
});
