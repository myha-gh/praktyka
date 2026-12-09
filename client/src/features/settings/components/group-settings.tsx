import { useGroupMutation } from "@/shared/hooks/use-group-mutation"
import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import { useState } from "react"
import { Button } from "@/shared/components/ui/button"
import GroupPicker from "@/shared/components/group-picker"
import { useSession } from "@/shared/contexts/workspace-context"
import type { PnuGroup } from "@/shared/types/types"

export default function GroupSettings({ titleId }: { titleId: string }) {
  const { group } = useSession()
  const mutation = useGroupMutation()
  const [picking, setPicking] = useState(false)

  async function chooseGroup(value: PnuGroup) {
    try { await mutation.mutateAsync(value); setPicking(false) } catch {   }
  }

  return (
    <section className="grid gap-3 pt-5 border-t border-border [&_h2]:text-[15px]" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <H2 id={titleId}>Група</H2>
          <P variant="muted">Від групи залежить розклад у календарі.</P>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" disabled={mutation.isPending} aria-expanded={picking}
            onClick={() => setPicking(!picking)}>
            {picking ? "Скасувати" : group ? "Змінити" : "Вибрати"}
          </Button>
        </div>
      </div>
      <P className="wrap-anywhere">{group ? group.name : <span className="muted text-muted-foreground">Групу не вибрано</span>}</P>
      {picking && <fieldset disabled={mutation.isPending} className="contents"><GroupPicker selected={group} onPick={chooseGroup} /></fieldset>}
    </section>
  )
}
