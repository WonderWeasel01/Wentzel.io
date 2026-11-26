/** Alexander Wentzel — fødselsdag 5. maj 2001 (UTC to keep SSR/client age in sync) */
export const BIRTHDAY = { year: 2001, month: 4, day: 5 }; // month 0-indexed: May

export function getAge(referenceDate: Date = new Date()): number {
  const y = referenceDate.getUTCFullYear();
  const m = referenceDate.getUTCMonth();
  const d = referenceDate.getUTCDate();

  let age = y - BIRTHDAY.year;
  const hasHadBirthdayThisYear =
    m > BIRTHDAY.month || (m === BIRTHDAY.month && d >= BIRTHDAY.day);

  if (!hasHadBirthdayThisYear) {
    age -= 1;
  }

  return age;
}
