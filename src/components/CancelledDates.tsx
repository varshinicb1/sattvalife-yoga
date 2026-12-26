import { formatSessionDate } from '@/lib/schedule'

/** "No class on Tue 29 Dec. Back on 5 January." Nothing at all when every class is going ahead. */
export default function CancelledDates({ dates }: { dates: { date: Date; note: string }[] }) {
  if (dates.length === 0) return null
  return (
    <ul className="mt-2 space-y-1 text-sm font-medium text-red-800">
      {dates.map(({ date, note }) => (
        <li key={date.getTime()}>
          No class on {formatSessionDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}. {note}
        </li>
      ))}
    </ul>
  )
}
