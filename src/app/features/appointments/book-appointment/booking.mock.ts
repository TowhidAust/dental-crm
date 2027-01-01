import { Booking, Dentist, Patient } from './booking';

/** Placeholder lists until the patients and staff APIs exist. */
export const PATIENTS: Patient[] = [
  { id: 'PT-000184', name: 'Sadia Rahman', phone: '+880 1712 345678' },
  { id: 'PT-000185', name: 'Mohammad Hasan', phone: '+880 1812 345679' },
  { id: 'PT-000186', name: 'Anika Ferdous', phone: '+880 1912 345680' },
  { id: 'PT-000187', name: 'Nurul Alam', phone: '+880 1612 345681' },
  { id: 'PT-000188', name: 'Farhana Yasmin', phone: '+880 1512 345682' },
  { id: 'PT-000189', name: 'Kamal Hossain', phone: '+880 1312 345683' },
  { id: 'PT-000190', name: 'Shirin Sultana', phone: '+880 1712 345684' },
  { id: 'PT-000191', name: 'Imran Chowdhury', phone: '+880 1812 345685' },
  { id: 'PT-000192', name: 'Rafiq Uddin', phone: '+880 1912 345686' },
];

export const SERVICES = [
  'General Checkup',
  'Teeth Cleaning',
  'Dental Filling',
  'Root Canal Treatment',
  'Tooth Extraction',
  'Dental Crown',
  'Teeth Whitening',
  'Orthodontic Braces',
  'Dental Implant',
];

export const DENTISTS: Dentist[] = [
  {
    id: 1,
    name: 'Dr. Towhidul Islam',
    qualification: 'BDS, FCPS',
    speciality: 'Conservative Dentistry',
    fee: 1000,
    followUpFee: 500,
  },
  {
    id: 2,
    name: 'Dr. Nusrat Jahan',
    qualification: 'BDS, MS',
    speciality: 'Orthodontics',
    fee: 1200,
    followUpFee: 600,
  },
  {
    id: 3,
    name: 'Dr. Arif Mahmud',
    qualification: 'BDS',
    speciality: 'General Dentistry',
    fee: 700,
    followUpFee: 300,
  },
];

export const PROBLEMS = [
  'Toothache',
  'Sensitivity',
  'Bleeding gums',
  'Broken tooth',
  'Swelling',
  'Routine visit',
];

export const MEDICAL_ALERTS = [
  'Diabetes',
  'High blood pressure',
  'Heart disease',
  'Blood thinners',
  'Drug allergy',
  'Pregnancy',
];

/** Whether the dentist has one of these appointments at that time. */
export function isTaken(
  dentist: Dentist,
  time: Date,
  appointments: Pick<Booking, 'dentist' | 'time'>[],
): boolean {
  return appointments.some(
    (a) => a.dentist.id === dentist.id && a.time.getTime() === time.getTime(),
  );
}

/** Made-up times at which a dentist is not free, until the schedule API exists. */
export function isAway(dentist: Dentist, time: Date): boolean {
  const slot = time.getHours() * 2 + time.getMinutes() / 30;
  return (time.getDate() + slot) % 6 === 0 || (time.getDate() + slot + dentist.id) % 4 === 0;
}
