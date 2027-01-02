import {
  matCalendarMonthRound,
  matCheckCircleRound,
  matCloseRound,
  matScheduleRound,
} from '@ng-icons/material-icons/round';
import { AppointmentStatus } from '../../shared/appointment-status';
import { StatCardData } from '../../shared/components/stat-card/stat-card';
import { Appointment, isUpcoming } from './appointment';
import { AppointmentCounts } from './appointments-table/appointments-table';
import { PaymentMethod, Reminder, visitFee, VisitType } from './book-appointment/booking';
import { DENTISTS, PATIENTS } from './book-appointment/booking.mock';

/** Placeholder figures until the appointments API exists. */
export const APPOINTMENT_STATS: StatCardData[] = [
  {
    label: 'Total Appointments',
    value: 245,
    icon: matCalendarMonthRound,
    tone: 'blue',
    change: 12,
  },
  { label: 'Completed', value: 205, icon: matCheckCircleRound, tone: 'green', change: 10 },
  { label: 'Pending', value: 28, icon: matScheduleRound, tone: 'orange', change: 5 },
  { label: 'Cancelled', value: 7, icon: matCloseRound, tone: 'purple', change: -2 },
];

/** Placeholder totals for the whole date range, shown on the filter buttons. */
export const APPOINTMENT_COUNTS: AppointmentCounts = {
  all: 245,
  upcoming: 120,
  completed: 205,
  cancelled: 7,
  'no-show': 5,
};

/** The columns of the table. The remaining details are made up in withDetails. */
type SampleAppointment = Pick<
  Appointment,
  'id' | 'patientName' | 'phone' | 'treatment' | 'time' | 'status'
>;

/** Sample rows: latest day first, each day in time order. */
const SAMPLE_APPOINTMENTS: SampleAppointment[] = [
  {
    id: 1,
    patientName: 'Sadia Rahman',
    phone: '+880 1712 345678',
    treatment: 'General Checkup',
    time: new Date(2026, 11, 31, 10, 0),
    status: 'confirmed',
  },
  {
    id: 2,
    patientName: 'Mohammad Hasan',
    phone: '+880 1812 345679',
    treatment: 'Teeth Cleaning',
    time: new Date(2026, 11, 31, 11, 30),
    status: 'pending',
  },
  {
    id: 3,
    patientName: 'Anika Ferdous',
    phone: '+880 1912 345680',
    treatment: 'Dental Filling',
    time: new Date(2026, 11, 31, 14, 0),
    status: 'confirmed',
  },
  {
    id: 4,
    patientName: 'Nurul Alam',
    phone: '+880 1612 345681',
    treatment: 'Root Canal Treatment',
    time: new Date(2026, 11, 31, 16, 30),
    status: 'scheduled',
  },
  {
    id: 5,
    patientName: 'Farhana Yasmin',
    phone: '+880 1512 345682',
    treatment: 'Dental Crown',
    time: new Date(2026, 11, 30, 10, 30),
    status: 'completed',
  },
  {
    id: 6,
    patientName: 'Kamal Hossain',
    phone: '+880 1312 345683',
    treatment: 'Root Canal Treatment',
    time: new Date(2026, 11, 30, 12, 0),
    status: 'completed',
  },
  {
    id: 7,
    patientName: 'Shirin Sultana',
    phone: '+880 1712 345684',
    treatment: 'Tooth Extraction',
    time: new Date(2026, 11, 30, 15, 0),
    status: 'cancelled',
  },
  {
    id: 8,
    patientName: 'Imran Chowdhury',
    phone: '+880 1812 345685',
    treatment: 'Teeth Whitening',
    time: new Date(2026, 11, 29, 11, 0),
    status: 'completed',
  },
  {
    id: 9,
    patientName: 'Rafiq Uddin',
    phone: '+880 1912 345686',
    treatment: 'Orthodontic Braces',
    time: new Date(2026, 11, 29, 16, 0),
    status: 'cancelled',
  },
];

/**
 * Repeats the sample patients over the rest of the month, nine a day, to reach 245 rows:
 * 205 completed, 7 cancelled, 5 no-shows and 28 upcoming, counting the sample rows.
 */
function earlierAppointments(): SampleAppointment[] {
  return Array.from({ length: 236 }, (_, i) => {
    const patient = SAMPLE_APPOINTMENTS[i % 9];
    let status: AppointmentStatus = 'completed';
    if (i < 24) {
      status = (['confirmed', 'pending', 'scheduled'] as const)[i % 3];
    } else if (i % 40 === 39) {
      status = 'cancelled';
    } else if (i % 40 === 19) {
      status = 'no-show';
    }
    return {
      id: SAMPLE_APPOINTMENTS.length + i + 1,
      patientName: patient.patientName,
      phone: patient.phone,
      treatment: SAMPLE_APPOINTMENTS[(i + Math.floor(i / 9)) % 9].treatment,
      time: new Date(2026, 11, 28 - Math.floor(i / 9), 9 + (i % 9)),
      status,
    };
  });
}

/** The problem and dentist (by index) that go with each service. */
const VISITS: Record<string, { problem: string; dentist: number }> = {
  'General Checkup': { problem: 'Routine visit', dentist: 2 },
  'Teeth Cleaning': { problem: 'Bleeding gums', dentist: 2 },
  'Dental Filling': { problem: 'Sensitivity', dentist: 0 },
  'Root Canal Treatment': { problem: 'Toothache', dentist: 0 },
  'Dental Crown': { problem: 'Broken tooth', dentist: 0 },
  'Tooth Extraction': { problem: 'Swelling', dentist: 2 },
  'Teeth Whitening': { problem: '', dentist: 2 },
  'Orthodontic Braces': { problem: '', dentist: 1 },
};

/** Medical conditions by patient, in the order of PATIENTS. */
const CONDITIONS = [
  [],
  ['Diabetes'],
  ['Drug allergy'],
  ['High blood pressure', 'Blood thinners'],
  [],
  ['Diabetes', 'High blood pressure'],
  [],
  [],
  ['Heart disease'],
];

/** Fills in the details of every row. The serial counts each dentist's patients of the day. */
function withDetails(appointments: SampleAppointment[]): Appointment[] {
  const serials = new Map<string, number>();
  return appointments.map((appointment, i) => {
    const patient = PATIENTS.findIndex((p) => p.phone === appointment.phone);
    const visit = VISITS[appointment.treatment];
    const dentist = DENTISTS[visit.dentist];
    const visitType: VisitType = i % 3 === 1 ? 'follow-up' : i % 10 === 6 ? 'emergency' : 'new';
    const paymentMethod = (['clinic', 'bkash', 'clinic', 'nagad'] as PaymentMethod[])[i % 4];
    const queue = `${appointment.time.toDateString()} ${dentist.id}`;
    const serial = (serials.get(queue) ?? 0) + 1;
    serials.set(queue, serial);
    return {
      ...appointment,
      patientId: PATIENTS[patient].id,
      dentist,
      visitType,
      problem: visit.problem,
      medicalAlerts: CONDITIONS[patient],
      fee: visitFee(dentist, visitType),
      paymentMethod,
      transactionId: paymentMethod === 'clinic' ? '' : `BLV7K${String(10001 + i * 37)}`,
      reminder: (['sms', 'whatsapp', 'sms', 'none'] as Reminder[])[i % 4],
      notes: i % 5 === 0 ? 'Patient prefers to be called before the visit.' : '',
      serial,
    };
  });
}

export const APPOINTMENTS: Appointment[] = withDetails([
  ...SAMPLE_APPOINTMENTS,
  ...earlierAppointments(),
]);

/** Some sample rows moved to today, all still to come, in time order. */
export const TODAY_SCHEDULE: Appointment[] = withDetails(
  SAMPLE_APPOINTMENTS.slice(0, 7)
    .map((appointment) => {
      const time = new Date();
      time.setHours(appointment.time.getHours(), appointment.time.getMinutes(), 0, 0);
      return {
        ...appointment,
        // Apart from the ids in the table, whose rows can be moved to today.
        id: appointment.id + 1000,
        time,
        status: isUpcoming(appointment) ? appointment.status : ('scheduled' as const),
      };
    })
    .sort((a, b) => a.time.getTime() - b.time.getTime()),
);
