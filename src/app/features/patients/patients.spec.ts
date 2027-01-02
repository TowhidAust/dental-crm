import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { isRecallDue, patientStatus } from './patient';
import { Patients } from './patients';
import { PATIENT_RECORDS } from './patients.mock';

describe('Patients', () => {
  beforeEach(() => {
    // The mock dates are fixed, so the statuses are worked out on a fixed day.
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 2, 9, 0) });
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

  async function open() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Patients);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const settle = () => fixture.whenStable();
    const tab = async (label: string) => {
      [...page.querySelectorAll<HTMLElement>('[aria-pressed]')]
        .find((b) => b.textContent?.includes(label))!
        .click();
      await settle();
    };
    const statuses = () =>
      [...page.querySelectorAll('tbody td:nth-child(7) app-badge')].map((b) =>
        b.textContent?.trim(),
      );
    const summary = () => page.querySelector('app-pagination p')?.textContent?.trim();
    return { page, settle, tab, statuses, summary };
  }

  it('should have mock patients in every status, with unique ids', () => {
    const statuses = new Set(PATIENT_RECORDS.map((p) => patientStatus(p)));
    expect(statuses).toEqual(new Set(['active', 'new', 'inactive', 'archived']));
    expect(new Set(PATIENT_RECORDS.map((p) => p.id)).size).toBe(PATIENT_RECORDS.length);
    expect(new Set(PATIENT_RECORDS.map((p) => p.phone)).size).toBe(PATIENT_RECORDS.length);
    expect(PATIENT_RECORDS.some((p) => isRecallDue(p))).toBe(true);
  });

  it('should show the counts on the summary cards', async () => {
    const { page } = await open();
    const count = (status: string) =>
      PATIENT_RECORDS.filter((p) => patientStatus(p) === status).length;
    const cards = [...page.querySelectorAll('app-stat-card')].map((c) => c.textContent);
    const expected = [
      PATIENT_RECORDS.length - count('archived'),
      count('new'),
      count('active'),
      PATIENT_RECORDS.filter((p) => isRecallDue(p)).length,
    ];
    expected.forEach((value, i) => expect(cards[i]).toContain(String(value)));
  });

  it.each([
    ['All', ['Active', 'New', 'Inactive']],
    ['Active', ['Active']],
    ['New', ['New']],
    ['Inactive', ['Inactive']],
    ['Archived', ['Archived']],
  ])('should list the matching statuses for the %s tab', async (label, expected) => {
    const { tab, page, statuses } = await open();
    await tab(label);
    const shown: string[] = [];
    // Walk every page, so the whole list is checked.
    for (;;) {
      shown.push(...(statuses() as string[]));
      const next = page.querySelector<HTMLButtonElement>('app-pagination [aria-label="Next page"]');
      if (!next || next.disabled) {
        break;
      }
      next.click();
      await new Promise((r) => setTimeout(r));
    }
    expect(new Set(shown)).toEqual(new Set(expected));
  });

  it('should go back to page 1 when the tab changes', async () => {
    const { page, settle, tab, summary } = await open();
    page.querySelector<HTMLElement>('[aria-label="Page 3"]')!.click();
    await settle();
    expect(summary()).toMatch(/^Showing 21–/);
    await tab('Active');
    expect(summary()).toMatch(/^Showing 1–/);
  });

  it('should archive a patient after confirming, and restore them', async () => {
    const { page, settle, tab } = await open();
    const name = page.querySelector('tbody tr:first-child td p')!.textContent!.trim();
    const choose = async (label: string) => {
      const item = [...page.querySelectorAll<HTMLElement>('tbody tr [role="menuitem"]')].find(
        (i) => i.textContent?.trim() === label && i.closest('tr')!.textContent!.includes(name),
      );
      expect(item, label).toBeTruthy();
      item!.click();
      await settle();
    };

    await choose('Archive Patient');
    const confirm = [...page.querySelectorAll<HTMLElement>('app-confirm-dialog button')].find(
      (b) => b.textContent?.trim() === 'Archive',
    )!;
    confirm.click();
    await settle();
    expect(page.querySelector('app-confirm-dialog')).toBeNull();
    expect(page.querySelector('tbody')!.textContent).not.toContain(name);

    await tab('Archived');
    expect(page.querySelector('tbody')!.textContent).toContain(name);
    await choose('Restore Patient');
    expect(page.querySelector('tbody')!.textContent).not.toContain(name);
    await tab('All');
    expect(page.querySelector('tbody')!.textContent).toContain(name);
  });

  it('should open the booking form with the patient chosen', async () => {
    const { page, settle } = await open();
    const item = page.querySelector<HTMLElement>('tbody tr:first-child [role="menuitem"]')!;
    expect(item.textContent?.trim()).toBe('Book Appointment');
    item.click();
    await settle();
    const select = page.querySelector<HTMLSelectElement>('dialog #patient')!;
    expect(select.value).toBe(PATIENT_RECORDS[0].id);
  });
});
