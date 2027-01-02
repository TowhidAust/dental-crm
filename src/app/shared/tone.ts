/** Colour names shared by badges, avatars and other tinted elements. */
export type Tone = 'blue' | 'green' | 'purple' | 'orange' | 'red' | 'gray' | 'teal' | 'pink';

/** Soft background with strong text. Written out in full so Tailwind can find them. */
export const TONE_CLASSES: Record<Tone, string> = {
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  purple: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  orange: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  gray: 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300',
  teal: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300',
  pink: 'bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300',
};

/** Solid fill, e.g. for bars. */
export const TONE_FILL: Record<Tone, string> = {
  blue: 'bg-blue-500',
  green: 'bg-emerald-500',
  purple: 'bg-violet-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  gray: 'bg-slate-400',
  teal: 'bg-teal-500',
  pink: 'bg-pink-500',
};

/** Avatar colours to cycle through by row, so neighbouring rows always differ. */
export const AVATAR_TONES: Tone[] = ['blue', 'purple', 'green', 'orange'];
