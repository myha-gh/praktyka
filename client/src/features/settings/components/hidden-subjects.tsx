import H2 from "@/shared/components/typography/h2";
import P from "@/shared/components/typography/p";
import { Button } from "@/shared/components/ui/button"
import { usePreferences, useSavePreferences } from "@/shared/hooks/use-preferences"

export default function HiddenSubjects({ titleId }: { titleId: string }) {
  const subjects = usePreferences().data?.hiddenSubjects ?? []
  const mutation = useSavePreferences()

  function restore(subject: string) {
    void mutation.mutateAsync({ hiddenSubjects: subjects.filter(item => item !== subject) }).catch(() => {})
  }

  return (
    <section className="grid gap-3 pt-5 border-t border-border [&_h2]:text-[15px]" aria-labelledby={titleId}>
      <div>
        <H2 id={titleId}>Прибрані предмети</H2>
        <P variant="muted">Пари цих предметів не показуються в календарі.</P>
      </div>
      {subjects.length ? (
        <ul className="grid [&_li]:flex [&_li]:items-center [&_li]:justify-between [&_li]:gap-2.5 [&_li]:py-2 [&_li]:wrap-anywhere">
          {subjects.map(subject => (
            <li key={subject}>
              <span>{subject}</span>
              <Button type="button" variant="outline" size="sm" disabled={mutation.isPending} onClick={() => restore(subject)}
                aria-label={`Повернути предмет «${subject}» у календар`}>
                Повернути
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <P variant="muted" className="text-[13px]">
          Немає прибраних предметів. Прибрати предмет можна з його пари в календарі.
        </P>
      )}
    </section>
  )
}
