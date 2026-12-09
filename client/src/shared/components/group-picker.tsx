import Small from "@/shared/components/typography/small";
import P from "@/shared/components/typography/p";
import { useId, useMemo, useState } from "react"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { useSession } from "@/shared/contexts/workspace-context"
import { usePnuAutoSync, usePnuData } from "@/shared/hooks/use-pnu-data"
import { faculties } from "@/shared/config/faculties"
import { groupKey, normalizeGroupName, syncPnuData } from "@/shared/lib/pnu-schedule"
import type { PnuGroup } from "@/shared/types/types"

const maxResults = 50
const collator = new Intl.Collator("uk", { numeric: true })

export default function GroupPicker({
  selected,
  onPick,
}: {
  selected?: PnuGroup | null
  onPick: (group: PnuGroup) => void
}) {
  const { groups, syncing, error } = usePnuData()
  const { group } = useSession()
  usePnuAutoSync(group)
  const [faculty, setFaculty] = useState(0)
  const [course, setCourse] = useState(0)
  const [query, setQuery] = useState("")
  const listId = useId()

  const courses = useMemo(() => [...new Set(groups.map(group => group.course))].sort((a, b) => a - b), [groups])
  const matches = useMemo(() => {
    const search = normalizeGroupName(query)
    return groups
      .filter(group =>
        (!faculty || group.faculty === faculty) &&
        (!course || group.course === course) &&
        normalizeGroupName(group.name).includes(search))
      .sort((a, b) => collator.compare(a.name, b.name))
  }, [groups, faculty, course, query])

  if (!groups.length) {
    return syncing
      ? <P variant="muted" role="status">Завантажуємо список груп…</P>
      : (
        <div className="group-picker grid gap-3 min-w-0 [&_label]:grid [&_label]:gap-1.5 [&_select]:min-w-0 [&_select]:h-9 [&_select]:px-2 [&_select]:border [&_select]:border-border [&_select]:rounded-md [&_select]:bg-background pointer-coarse:[&_select]:min-h-11">
          <P variant="muted">{error ?? "Список груп ще не завантажено."}</P>
          <Button type="button" variant="outline" onClick={() => void syncPnuData(group, { force: true })}>Завантажити групи</Button>
        </div>
      )
  }

  return (
    <div className="group-picker grid gap-3 min-w-0 [&_label]:grid [&_label]:gap-1.5 [&_select]:min-w-0 [&_select]:h-9 [&_select]:px-2 [&_select]:border [&_select]:border-border [&_select]:rounded-md [&_select]:bg-background pointer-coarse:[&_select]:min-h-11">
      <div className="group-picker-filters grid grid-cols-[minmax(0,1fr)_90px] gap-2.5">
        <label>
          Факультет
          <select className="min-w-0 max-w-full max-[767px]:text-base" value={faculty} onChange={event => setFaculty(Number(event.target.value))}>
            <option value={0}>Усі факультети</option>
            {[...faculties].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          Курс
          <select className="min-w-0 max-w-full max-[767px]:text-base" value={course} onChange={event => setCourse(Number(event.target.value))}>
            <option value={0}>Усі</option>
            {courses.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <label>
        Назва групи
        <Input type="search" value={query} placeholder="Наприклад, ІПЗ-41" autoComplete="off"
          aria-controls={listId} onChange={event => setQuery(event.target.value)} />
      </label>
      {matches.length ? (
        <ul id={listId} className="group-picker-list max-h-60 overflow-y-auto border-y border-border [&_li+li]:border-t [&_li+li]:border-border [&_button]:grid [&_button]:gap-0.5 [&_button]:w-full [&_button]:px-2.5 [&_button]:py-2.25 [&_button]:text-left [&_button:hover]:bg-sidebar-accent [&_button:focus-visible]:bg-sidebar-accent [&_button[aria-pressed=true]]:shadow-[inset_3px_0_0_var(--ring)] [&_small]:truncate" aria-label="Знайдені групи">
          {matches.slice(0, maxResults).map(group => (
            <li key={groupKey(group)}>
              <button type="button" aria-pressed={!!selected && groupKey(selected) === groupKey(group)}
                onClick={() => onPick(group)}>
                <strong>{group.name}</strong>
                <Small>{group.course} курс · {faculties.get(group.faculty) ?? "Інший підрозділ"}</Small>
              </button>
            </li>
          ))}
        </ul>
      ) : <P id={listId} variant="muted">Груп не знайдено.</P>}
      {matches.length > maxResults && (
        <P variant="muted" role="status">Показано {maxResults} з {matches.length}. Уточніть пошук.</P>
      )}
    </div>
  )
}
