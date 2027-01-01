export interface Patient {
  /** E.g. "PT-000184". */
  id: string;
  name: string;
  phone: string;
}

export interface Dentist {
  id: number;
  name: string;
  qualification: string;
  speciality: string;
  /** Consultation fee in taka. */
  fee: number;
  /** Reduced fee for a follow-up visit. */
  followUpFee: number;
}

export type Session = 'morning' | 'evening';
export type VisitType = 'new' | 'follow-up' | 'emergency';
export type PaymentMethod = 'clinic' | 'bkash' | 'nagad' | 'rocket';
export type Reminder = 'sms' | 'whatsapp' | 'none';

export interface Booking {
  patient: Patient;
  service: string;
  time: Date;
  notes: string;
  dentist: Dentist;
  visitType: VisitType;
  problem: string;
  medicalAlerts: string[];
  fee: number;
  paymentMethod: PaymentMethod;
  /** Transaction ID of a mobile payment; empty when paying at the clinic. */
  transactionId: string;
  reminder: Reminder;
  /** The patient's place in the dentist's queue for that session. */
  serial: number;
}

export const SESSIONS: { id: Session; label: string; slots: string[] }[] = [
  {
    id: 'morning',
    label: 'Morning (9 AM – 12 PM)',
    slots: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'],
  },
  {
    id: 'evening',
    label: 'Evening (5 PM – 9 PM)',
    slots: ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'],
  },
];

export const VISIT_TYPES: { id: VisitType; label: string }[] = [
  { id: 'new', label: 'New Visit' },
  { id: 'follow-up', label: 'Follow-up' },
  { id: 'emergency', label: 'Emergency' },
];

export const PAYMENT_METHODS: { id: PaymentMethod; label: string; detail: string }[] = [
  { id: 'clinic', label: 'Pay at Clinic', detail: 'Cash or card on arrival' },
  { id: 'bkash', label: 'bKash', detail: 'Already paid by bKash' },
  { id: 'nagad', label: 'Nagad', detail: 'Already paid by Nagad' },
  { id: 'rocket', label: 'Rocket', detail: 'Already paid by Rocket' },
];

export const REMINDERS: { id: Reminder; label: string }[] = [
  { id: 'sms', label: 'SMS' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'none', label: 'No reminder' },
];

/** Start times of a session, e.g. "09:30". */
export function sessionSlots(session: Session): string[] {
  return SESSIONS.find((s) => s.id === session)!.slots;
}

/** What the dentist charges for this kind of visit. */
export function visitFee(dentist: Dentist, visitType: VisitType): number {
  return visitType === 'follow-up' ? dentist.followUpFee : dentist.fee;
}

/** A Bangladeshi mobile number, with or without +88, spaces or dashes. */
export const BD_MOBILE = /^(?:\+?88)?[\s-]*0?[\s-]*1[3-9](?:[\s-]*\d){8}$/;

/** "01712345678" becomes "+880 1712 345678". */
export function formatMobile(value: string): string {
  const digits = value.replace(/\D/g, '').slice(-10);
  return `+880 ${digits.slice(0, 4)} ${digits.slice(4)}`;
}

/** Date and time from form values such as "2026-12-31" and "10:00", in local time. */
export function toDate(day: string, time = '00:00'): Date {
  const [year, month, date] = day.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, month - 1, date, hours, minutes);
}

/** The reverse of toDate, for a date input. */
export function toDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The clinic is closed on Fridays. */
export function isClosed(date: Date): boolean {
  return date.getDay() === 5;
}
