import { TestBed } from '@angular/core/testing';
import { Appointment } from '../appointment';
import { APPOINTMENTS } from '../appointments.mock';
import { ViewAppointment } from './view-appointment';

describe('ViewAppointment', () => {
  // jsdom has no modal dialogs.
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = () => undefined;
  });

  async function render(changes: Partial<Appointment>) {
    const fixture = TestBed.createComponent(ViewAppointment);
    fixture.componentRef.setInput('appointment', { ...APPOINTMENTS[0], ...changes });
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).textContent;
  }

  it.each([
    ['scheduled', 'Due at clinic'],
    ['completed', 'Paid at clinic'],
    ['cancelled', 'Not collected'],
    ['no-show', 'Not collected'],
  ] as const)('should describe a clinic payment when %s', async (status, text) => {
    const content = await render({ status, paymentMethod: 'clinic', transactionId: '' });
    expect(content).toContain(text);
    expect(content).not.toContain('TrxID');
  });

  it('should say so when optional details are missing', async () => {
    const content = await render({ problem: '', medicalAlerts: [], notes: '' });
    expect(content).toContain('Not given');
    expect(content).toContain('None reported');
    expect(content).toContain('No notes');
  });
});
