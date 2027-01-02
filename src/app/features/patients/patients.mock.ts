import {
  matFiberNewRound,
  matGroupsRound,
  matHowToRegRound,
  matNotificationsActiveRound,
} from '@ng-icons/material-icons/round';
import { StatCardData } from '../../shared/components/stat-card/stat-card';
import { isUpcoming } from '../appointments/appointment';
import { APPOINTMENTS } from '../appointments/appointments.mock';
import { PATIENTS } from '../appointments/book-appointment/booking.mock';
import { Gender, PatientRecord } from './patient';

/** The cards, in order. Values are counted on the page; the changes are placeholders. */
export const PATIENT_STATS: StatCardData[] = [
  { label: 'Total Patients', value: 0, icon: matGroupsRound, tone: 'blue', change: 8 },
  { label: 'New Patients', value: 0, icon: matFiberNewRound, tone: 'green', change: 15 },
  { label: 'Active Patients', value: 0, icon: matHowToRegRound, tone: 'purple', change: 4 },
  { label: 'Recall Due', value: 0, icon: matNotificationsActiveRound, tone: 'orange', change: -3 },
];

/** Details of the patients who are in the appointment samples, in the order of PATIENTS. */
const SAMPLE_DETAILS: Pick<
  PatientRecord,
  'dateOfBirth' | 'gender' | 'address' | 'bloodGroup' | 'registeredAt' | 'balanceDue'
>[] = [
  d(1992, 3, 14, 'female', 'Dhanmondi, Dhaka', 'B+', new Date(2024, 5, 2), 0),
  d(1985, 7, 22, 'male', 'Mirpur 10, Dhaka', 'O+', new Date(2023, 1, 18), 1500),
  d(1998, 0, 5, 'female', 'Uttara, Dhaka', 'A+', new Date(2025, 8, 9), 0),
  d(1960, 10, 30, 'male', 'Mohammadpur, Dhaka', 'AB+', new Date(2022, 10, 11), 3000),
  d(1995, 4, 19, 'female', 'Gulshan 2, Dhaka', 'O-', new Date(2026, 1, 27), 0),
  d(1972, 8, 3, 'male', 'Bashundhara R/A, Dhaka', 'B-', new Date(2026, 11, 8), 800),
  d(1988, 11, 25, 'female', 'Banani, Dhaka', 'A-', new Date(2026, 11, 15), 0),
  d(2001, 6, 11, 'male', 'Khilgaon, Dhaka', undefined, new Date(2026, 11, 20), 0),
  d(1955, 1, 8, 'male', 'Old Dhaka', 'O+', new Date(2026, 11, 28), 2500),
];

function d(
  year: number,
  month: number,
  day: number,
  gender: Gender,
  address: string,
  bloodGroup: string | undefined,
  registeredAt: Date,
  balanceDue: number,
) {
  return {
    dateOfBirth: new Date(year, month, day),
    gender,
    address,
    bloodGroup,
    registeredAt,
    balanceDue,
  };
}

/** The patients seen in the appointment samples, with visits taken from those appointments. */
function samplePatients(): PatientRecord[] {
  return PATIENTS.map((patient, i) => {
    const visits = APPOINTMENTS.filter((a) => a.patientId === patient.id);
    const completed = visits.filter((a) => a.status === 'completed').map((a) => a.time.getTime());
    const upcoming = visits.filter(isUpcoming).map((a) => a.time.getTime());
    return {
      ...patient,
      ...SAMPLE_DETAILS[i],
      email: `${patient.name.split(' ')[0].toLowerCase()}@example.com`,
      medicalAlerts: visits[0]?.medicalAlerts ?? [],
      lastVisit: completed.length ? new Date(Math.max(...completed)) : undefined,
      nextAppointment: upcoming.length ? new Date(Math.min(...upcoming)) : undefined,
      dentistId: visits[0]?.dentist.id,
      archived: false,
    };
  });
}

const FIRST_NAMES: [string, Gender][] = [
  ['Tasnim', 'female'],
  ['Rakib', 'male'],
  ['Nadia', 'female'],
  ['Sabbir', 'male'],
  ['Mim', 'female'],
  ['Tanvir', 'male'],
  ['Jannat', 'female'],
  ['Mahmud', 'male'],
  ['Sumaiya', 'female'],
  ['Arafat', 'male'],
  ['Rupa', 'female'],
  ['Habib', 'male'],
  ['Lamia', 'female'],
];
const LAST_NAMES = ['Akter', 'Islam', 'Hossain', 'Begum', 'Rahman', 'Karim', 'Sarker', 'Das'];
const AREAS = ['Mirpur', 'Uttara', 'Dhanmondi', 'Badda', 'Rampura', 'Motijheel', 'Tejgaon'];
const BLOOD_GROUPS = ['A+', 'B+', 'O+', 'AB+', 'O-', undefined];
const ALERTS = [[], [], ['Diabetes'], [], ['High blood pressure'], [], ['Drug allergy'], []];

/**
 * Patients registered before the samples, PT-000133 to PT-000183. Every fourth has not visited
 * for over six months, a few of those are archived, and some owe money or have a visit booked.
 */
function earlierPatients(): PatientRecord[] {
  return Array.from({ length: 51 }, (_, i) => {
    const [first, gender] = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const away = i % 4 === 3;
    const lastVisit = away
      ? new Date(2025, (i * 5) % 12, 1 + (i % 27))
      : new Date(2026, 11 - (i % 5), 28 - (i % 20));
    return {
      id: `PT-${String(133 + i).padStart(6, '0')}`,
      name: `${first} ${last}`,
      phone: `+880 1${(i % 7) + 3}${String(10 + ((i * 37) % 90))} ${String(400000 + i * 7919).slice(0, 6)}`,
      dateOfBirth: new Date(1950 + ((i * 7) % 60), i % 12, 1 + ((i * 3) % 28)),
      gender,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.com`,
      address: `${AREAS[i % AREAS.length]}, Dhaka`,
      bloodGroup: BLOOD_GROUPS[i % BLOOD_GROUPS.length],
      medicalAlerts: ALERTS[i % ALERTS.length],
      registeredAt: new Date(2019 + (i % 6), (i * 2) % 12, 1 + (i % 28)),
      lastVisit,
      nextAppointment:
        !away && i % 5 === 0 ? new Date(2027, 0, 4 + (i % 20), 10 + (i % 6)) : undefined,
      dentistId: 1 + (i % 3),
      balanceDue: i % 6 === 2 ? 500 * (1 + (i % 4)) : 0,
      archived: i % 16 === 15,
    };
  });
}

/** Newest patients first. */
export const PATIENT_RECORDS: PatientRecord[] = [...samplePatients(), ...earlierPatients()].sort(
  (a, b) => b.id.localeCompare(a.id),
);
