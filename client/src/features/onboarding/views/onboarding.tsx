import H1 from "@/shared/components/typography/h1";
import P from "@/shared/components/typography/p";
import { Button } from "@/shared/components/ui/button"
import { useSession } from "@/shared/contexts/workspace-context"
import GroupPicker from "@/shared/components/group-picker"
import { useGroupMutation } from "@/shared/hooks/use-group-mutation"
import type { PnuGroup } from "@/shared/types/types"

export default function Onboarding() {
  const mutation = useGroupMutation()
  const { signOut } = useSession()

  function choose(group: PnuGroup) { if (!mutation.isPending) void mutation.mutateAsync(group).catch(() => {}) }

  return (
    <section className="grid gap-4 w-full max-w-140 mx-auto pt-[8vh] pb-35 [&_.page-title]:mb-0! [&_.group-picker-list]:max-h-[45svh]!" aria-labelledby="onboarding-title">
      <H1 id="onboarding-title" >З якої ви групи?</H1>
      <P variant="muted" className="onboarding-lead">
        Календар покаже заняття вашої групи з розкладу університету. Групу можна змінити пізніше в профілі.
      </P>
      <fieldset disabled={mutation.isPending} className="contents"><GroupPicker onPick={choose} /></fieldset>
      <Button type="button" variant="ghost" size="sm" disabled={mutation.isPending} className="justify-self-start" onClick={() => void signOut()}>Вийти з акаунта</Button>
    </section>
  )
}
