import { TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

describe('Pagination', () => {
  async function render(page: number, total: number) {
    const fixture = TestBed.createComponent(Pagination);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('total', total);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const button = (label: string) =>
      element.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
    const slots = () =>
      [...element.querySelectorAll('[aria-label^="Page "], span[aria-hidden]')]
        .map((e) => e.textContent?.trim())
        .join(' ');
    return { fixture, element, button, slots };
  }

  it.each([
    [1, 0, '1', 'Showing 0–0 of 0'],
    [1, 30, '1 2 3', 'Showing 1–10 of 30'],
    [1, 245, '1 2 3 4 5 … 25', 'Showing 1–10 of 245'],
    [12, 245, '1 … 11 12 13 … 25', 'Showing 111–120 of 245'],
    [25, 245, '1 … 21 22 23 24 25', 'Showing 241–245 of 245'],
  ])('should show page %i of %i items', async (page, total, slots, text) => {
    const view = await render(page, total);
    expect(view.slots()).toBe(slots);
    expect(view.element.querySelector('p')?.textContent?.trim()).toBe(text);
  });

  it('should move between pages and stop at both ends', async () => {
    const { fixture, button } = await render(1, 30);
    expect(button('Previous page').disabled).toBe(true);

    button('Next page').click();
    expect(fixture.componentInstance.page()).toBe(2);

    button('Page 3').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(3);
    expect(button('Next page').disabled).toBe(true);
  });
});
