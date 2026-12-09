import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import { RefreshCw } from "lucide-react"
import { Button } from "@/shared/components/ui/button"
import { useSession } from "@/shared/contexts/workspace-context"
import { usePnuData } from "@/shared/hooks/use-pnu-data"
import { groupKey, syncPnuData } from "@/shared/lib/pnu-schedule"

const updatedFormat = new Intl.DateTimeFormat("uk", { dateStyle: "medium", timeStyle: "short" })

function updated(at: number | null | undefined) {
  return at ? updatedFormat.format(at) : "ще не оновлювався"
}

export default function ScheduleSync({ titleId }: { titleId: string }) {
  const { group } = useSession()
  const { groupsFetchedAt, schedule, syncing, error } = usePnuData()
  const scheduleFetchedAt = group && schedule?.group === groupKey(group) ? schedule.fetchedAt : null

  return (
    <section className="grid gap-3 pt-5 border-t border-border [&_h2]:text-[15px]" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <H2 id={titleId}>Розклад університету</H2>
          <P variant="muted">
            Завантажується з університету. Розклад оновлюється раз на тиждень,
            список груп — раз на місяць.
          </P>
        </div>
        <Button type="button" size="sm" variant="outline" disabled={syncing}
          onClick={() => void syncPnuData(group, { force: true })}>
          <RefreshCw className={syncing ? "animate-spin" : undefined} aria-hidden="true" />
          {syncing ? "Оновлення…" : error ? "Спробувати ще раз" : "Оновити зараз"}
        </Button>
      </div>
      <dl className="grid gap-1 text-[13px] [&_div]:flex [&_div]:flex-wrap [&_div]:justify-between [&_div]:gap-x-3 [&_div]:gap-y-1 [&_dt]:text-muted-foreground">
        {group && (
          <div>
            <dt>Розклад групи {group.name}</dt>
            <dd>{updated(scheduleFetchedAt)}</dd>
          </div>
        )}
        <div>
          <dt>Список груп</dt>
          <dd>{updated(groupsFetchedAt)}</dd>
        </div>
      </dl>
      <P className="sr-only" role="status">{syncing ? "Оновлюємо розклад" : ""}</P>
      {error && (
        <div role="alert" className="grid gap-1 rounded-md border border-destructive/30 bg-destructive/10 p-3">
          <P variant="error">{error}</P>
          <P variant="muted">Дані можуть бути неактуальними або недоступними офлайн. Спробуйте оновити їх ще раз.</P>
        </div>
      )}
    </section>
  )
}
