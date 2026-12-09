import BackButton from "@/shared/components/back-button";
import H1 from "@/shared/components/typography/h1";
import P from "@/shared/components/typography/p";

export default function NotFoundPage() {
  return (
    <section className="grid min-h-[calc(100svh-2*var(--page-top,0px))] place-items-center px-6 py-24" aria-labelledby="not-found-title">
      <div className="flex w-full max-w-lg flex-col items-center text-center">
        <span className="mb-6 select-none font-mono text-8xl leading-none font-medium tracking-tighter text-muted-foreground/30" aria-hidden="true">404</span>
        <H1 id="not-found-title" className="mb-3 text-2xl sm:text-3xl">Сторінку не знайдено</H1>
        <P variant="muted" className="max-w-sm text-sm leading-relaxed">
          Можливо, посилання застаріло або цю сторінку видалено.
        </P>
        <div className="mt-7 rounded-lg border border-border bg-card p-1">
          <BackButton />
        </div>
      </div>
    </section>
  );
}
