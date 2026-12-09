import BackButton from "@/shared/components/back-button";
import H1 from "@/shared/components/typography/h1";
import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import { useId } from "react"
import GroupSettings from "@/features/settings/components/group-settings"
import HiddenSubjects from "@/features/settings/components/hidden-subjects"
import ScheduleSync from "@/features/settings/components/schedule-sync"
import { useSession } from "@/shared/contexts/workspace-context"

export default function Settings() {
  const { profile } = useSession()
  const id = useId()

  return (
    <div className="grid gap-7 max-w-160 [&_.page-title]:mb-0!">
      <header className="grid gap-3">
        <H1>Налаштування</H1>
        <div><BackButton /></div>
      </header>
      <section className="grid gap-3 pt-5 border-t border-border [&_h2]:text-[15px]" aria-labelledby={`${id}-profile`}>
        <H2 id={`${id}-profile`}>Профіль</H2>
        <P className="wrap-anywhere">{profile?.name}</P>
        <P variant="muted">{profile?.email}</P>
      </section>
      <GroupSettings titleId={`${id}-group`} />
      <ScheduleSync titleId={`${id}-sync`} />
      <HiddenSubjects titleId={`${id}-subjects`} />
    </div>
  )
}
