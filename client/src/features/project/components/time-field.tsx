import { Clock3 } from "lucide-react"
import { timeHours, timeMinutes } from "@/features/project/lib/task-scheduling"

export default function TimeField({ name, label, value, onChange }: {
  name: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const [hour, minute] = value.split(":")
  return (
    <div className="calendar-time-field grid gap-1.5">
      <span>{label}</span>
      <div className="calendar-time-control flex items-center h-9 px-2.5 border border-input rounded-md bg-[var(--input-background,transparent)] focus-within:outline-2 focus-within:outline-ring focus-within:outline-offset-1 max-[767px]:h-11 max-[767px]:[&_select]:text-base [&_select]:appearance-none [&_select]:min-w-6.5 [&_select]:h-full [&_select]:border-0 [&_select]:outline-0 [&_select]:bg-transparent [&_select]:text-inherit [&_select]:[font:inherit] [&_select]:cursor-pointer [&_select]:text-center [&_option]:bg-background [&_option]:text-foreground [&_svg]:size-3.5 [&_svg]:ml-auto [&_svg]:text-muted-foreground">
        <select className="min-w-0 max-w-full max-[767px]:text-base" aria-label={`${label}: години`} value={hour} onChange={event => onChange(`${event.target.value}:${minute}`)}>
          {timeHours.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
        <span aria-hidden="true">:</span>
        <select className="min-w-0 max-w-full max-[767px]:text-base" aria-label={`${label}: хвилини`} value={minute} onChange={event => onChange(`${hour}:${event.target.value}`)}>
          {timeMinutes.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
        <Clock3 aria-hidden="true" />
        <input type="hidden" name={name} value={value} />
      </div>
    </div>
  )
}
