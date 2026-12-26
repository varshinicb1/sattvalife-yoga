const pad = (n: number) => String(n).padStart(2, '0')

/** A local calendar day as YYYY-MM-DD, the format date inputs use. */
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Whole years since a YYYY-MM-DD birth date, or null while the date is empty, half typed or in the future. */
export function ageInYears(dob: string, now = new Date()): number | null {
  const today = isoDay(now)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob < '1900-01-01' || dob > today) return null
  return Number(today.slice(0, 4)) - Number(dob.slice(0, 4)) - (today.slice(5) < dob.slice(5) ? 1 : 0)
}
