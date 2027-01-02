import { Appointment } from './appointment';
import { appointmentMenu, phoneLink, whatsAppLink } from './appointment-actions';
import { APPOINTMENTS } from './appointments.mock';

describe('appointmentMenu', () => {
  const past = new Date(2026, 11, 31, 10, 0);
  const before = new Date(2026, 11, 31, 9, 0);
  const after = new Date(2026, 11, 31, 11, 0);

  function ids(changes: Partial<Appointment>, now = after): string[][] {
    const appointment = { ...APPOINTMENTS[0], time: past, ...changes };
    return appointmentMenu(appointment, now).map((group) => group.map((item) => item.id));
  }

  it.each([
    ['pending', ['confirm', 'check-in', 'reschedule'], ['no-show', 'cancel']],
    ['confirmed', ['check-in', 'reschedule'], ['no-show', 'cancel']],
    ['checked-in', ['in-chair'], ['cancel']],
    ['in-chair', ['complete'], []],
    ['completed', [], []],
    ['cancelled', ['rebook'], []],
    ['no-show', ['rebook'], []],
  ] as const)('should offer the next steps for %s', (status, steps, ending) => {
    const groups = ids({ status });
    const contact = ['call', 'whatsapp', 'print'];
    expect(groups).toEqual([steps, contact, ending].filter((g) => g.length > 0));
  });

  it('should not offer No-show before the appointment time', () => {
    expect(ids({ status: 'confirmed' }, before).flat()).not.toContain('no-show');
  });

  it('should link to the patient phone and WhatsApp', () => {
    expect(phoneLink('+880 1712 345678')).toBe('tel:+8801712345678');
    expect(whatsAppLink('+880 1712 345678')).toBe('https://wa.me/8801712345678');
  });
});
