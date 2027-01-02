import { ageOf, isRecallDue, PatientRecord, patientStatus } from './patient';

const NOW = new Date(2027, 0, 2, 9, 0);

function patient(changes: Partial<PatientRecord> = {}): PatientRecord {
  return {
    id: 'PT-000001',
    name: 'Test Patient',
    phone: '+880 1712 000000',
    email: '',
    address: '',
    medicalAlerts: [],
    registeredAt: new Date(2024, 0, 1),
    balanceDue: 0,
    archived: false,
    ...changes,
  };
}

describe('patientStatus', () => {
  it('should be archived before anything else', () => {
    expect(patientStatus(patient({ archived: true, registeredAt: NOW }), NOW)).toBe('archived');
  });

  it('should be new for 30 days after registering', () => {
    expect(patientStatus(patient({ registeredAt: new Date(2026, 11, 3, 10) }), NOW)).toBe('new');
    expect(patientStatus(patient({ registeredAt: new Date(2026, 11, 2) }), NOW)).toBe('inactive');
  });

  it('should be active with a visit in the last 6 months', () => {
    expect(patientStatus(patient({ lastVisit: new Date(2026, 6, 3) }), NOW)).toBe('active');
    expect(patientStatus(patient({ lastVisit: new Date(2026, 6, 1) }), NOW)).toBe('inactive');
  });

  it('should be active with an appointment booked, however long ago the last visit', () => {
    const booked = patient({ lastVisit: new Date(2024, 0, 1), nextAppointment: NOW });
    expect(patientStatus(booked, NOW)).toBe('active');
  });

  it('should be inactive without any visit', () => {
    expect(patientStatus(patient(), NOW)).toBe('inactive');
  });
});

describe('isRecallDue', () => {
  it('should be due 6 months after the last visit with nothing booked', () => {
    expect(isRecallDue(patient({ lastVisit: new Date(2026, 5, 1) }), NOW)).toBe(true);
    expect(isRecallDue(patient({ lastVisit: new Date(2026, 11, 1) }), NOW)).toBe(false);
  });

  it('should not be due when booked, archived or never seen', () => {
    const old = new Date(2025, 0, 1);
    expect(isRecallDue(patient({ lastVisit: old, nextAppointment: NOW }), NOW)).toBe(false);
    expect(isRecallDue(patient({ lastVisit: old, archived: true }), NOW)).toBe(false);
    expect(isRecallDue(patient(), NOW)).toBe(false);
  });
});

describe('ageOf', () => {
  it('should count a year only once the birthday has passed', () => {
    expect(ageOf(new Date(1990, 0, 2), NOW)).toBe(37);
    expect(ageOf(new Date(1990, 0, 3), NOW)).toBe(36);
    expect(ageOf(new Date(1990, 11, 31), NOW)).toBe(36);
  });
});
