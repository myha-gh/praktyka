import H3 from "@/shared/components/typography/h3";
import Small from "@/shared/components/typography/small";
import P from "@/shared/components/typography/p";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { plural } from "@/features/project/lib/plural";
import type { ClassroomItem, CourseItems } from "../lib/classroom-types";

export default function AssignmentPicker({ courses, onImport }: {
  courses: CourseItems[];
  onImport: (items: ClassroomItem[]) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selections, setSelections] = useState<Record<string, Set<string>>>({});
  const titleRef = useRef<HTMLHeadingElement>(null);
  const courseButtons = useRef(new Map<string, HTMLButtonElement>());
  const lastOpened = useRef<string | null>(null);
  const active = courses.find(({ course }) => course.id === activeId);
  const selected = courses.flatMap(({ course, items }) => items.filter((item) => selections[course.id]?.has(item.id)));
  const activePicked = active ? selections[active.course.id] ?? new Set<string>() : new Set<string>();
  const allPicked = !!active?.items.length && active.items.every((item) => activePicked.has(item.id));
  const somePicked = active?.items.some((item) => activePicked.has(item.id)) ?? false;

  useEffect(() => {
    if (activeId) titleRef.current?.focus();
    else if (lastOpened.current) courseButtons.current.get(lastOpened.current)?.focus();
  }, [activeId]);

  function openCourse(entry: CourseItems) {
    setSelections((current) => current[entry.course.id] ? current : {
      ...current,
      [entry.course.id]: new Set(entry.items.map((item) => item.id)),
    });
    lastOpened.current = entry.course.id;
    setActiveId(entry.course.id);
  }

  function toggle(ids: string[], checked: boolean) {
    if (!active) return;
    const id = active.course.id;
    setSelections((current) => {
      const next = new Set(current[id]);
      ids.forEach((itemId) => checked ? next.add(itemId) : next.delete(itemId));
      return { ...current, [id]: next };
    });
  }

  return <>
    {active && <div className="classroom-picker-tools grid flex-none gap-3 px-6 pb-3 max-[480px]:px-4">
      <div className="classroom-course-navigation flex items-center gap-2 min-w-0 [&>button]:flex-none [&>button]:-ml-2 [&>button]:text-muted-foreground [&_h3]:wrap-anywhere [&_h3]:text-sm [&_h3]:font-medium [&_h3]:outline-none">
        <Button type="button" variant="ghost" size="icon-sm" aria-label="До списку курсів" onClick={() => setActiveId(null)}><ArrowLeft aria-hidden="true" /></Button>
        <H3 ref={titleRef} tabIndex={-1}>{active.course.name}</H3>
      </div>
      {!!active.items.length && <label className="classroom-select-all flex items-center gap-3 pl-3 text-muted-foreground text-[13px] cursor-pointer [&_input]:flex-none [&_input]:size-4 [&_input]:m-0 [&_input]:accent-(--green) [&_input]:cursor-pointer">
        <input type="checkbox" checked={allPicked} ref={(input) => { if (input) input.indeterminate = somePicked && !allPicked; }} onChange={(event) => toggle(active.items.map((item) => item.id), event.target.checked)} />
        Усі завдання
      </label>}
    </div>}
    <div className="classroom-assignments min-h-16 max-h-[52dvh] px-3 pb-3 overflow-y-auto overscroll-contain [scrollbar-width:thin] [scrollbar-color:var(--border)_transparent] [&_input[type=checkbox]]:flex-none [&_input[type=checkbox]]:size-4 [&_input[type=checkbox]]:m-0 [&_input[type=checkbox]]:accent-(--green) [&_input[type=checkbox]]:cursor-pointer max-[480px]:px-1" role="region" aria-label={active ? `Завдання курсу «${active.course.name}»` : "Курси Classroom"} key={activeId ?? "courses"}>
      {active ? (
        active.items.length ? <div className="classroom-task-options">{active.items.map((item) => <label key={item.id} className="classroom-assignment flex items-start gap-3 p-3 rounded-md cursor-pointer hover:bg-card [&_input[type=checkbox]]:mt-0.5!" data-selected={activePicked.has(item.id) ? "" : undefined}>
            <input type="checkbox" checked={activePicked.has(item.id)} onChange={(event) => toggle([item.id], event.target.checked)} />
            <span className="classroom-assignment-content grid min-w-0 gap-1">
              <span className="classroom-assignment-title wrap-anywhere text-sm leading-[1.4]">{item.title}</span>
            </span>
          </label>)}</div> : <P className="classroom-empty px-3 py-5 text-muted-foreground text-[13px] text-center" role="status">У цьому курсі ще немає завдань.</P>
      ) : (
        <ul className="classroom-course-list [&_li+li]:border-t [&_li+li]:border-border">{courses.map((entry) => {
          const count = entry.items.filter((item) => selections[entry.course.id]?.has(item.id)).length;
          return <li key={entry.course.id}>
            <button type="button" className="classroom-course-option group/course flex items-center gap-3 w-full px-3 py-3.5 rounded-md text-left hover:bg-card [&>svg]:flex-none [&>svg]:text-muted-foreground" data-selected={count ? "" : undefined} aria-label={`${entry.course.name}${entry.course.section ? ` · ${entry.course.section}` : ""}, ${entry.items.length} ${plural(entry.items.length, ["завдання", "завдання", "завдань"])}${selections[entry.course.id] ? `, вибрано ${count}` : ""}`} ref={(button) => { if (button) courseButtons.current.set(entry.course.id, button); else courseButtons.current.delete(entry.course.id); }} onClick={() => openCourse(entry)}>
              <span className="classroom-course-option-content grid flex-1 min-w-0 gap-0.75 wrap-anywhere [&_strong]:text-sm [&_strong]:font-medium"><strong>{entry.course.name}</strong>{entry.course.section && <Small>{entry.course.section}</Small>}</span>
              <span className="classroom-course-selection flex-none text-muted-foreground text-xs tabular-nums whitespace-nowrap group-data-selected/course:text-(--green)" aria-hidden="true">{selections[entry.course.id] ? `${count} / ${entry.items.length}` : entry.items.length}</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </li>;
        })}</ul>
      )}
    </div>
    <div className="classroom-import-actions flex flex-none justify-end px-6 py-3 border-t border-border max-[480px]:px-4">
      <Button type="button" className="classroom-import-submit min-w-25 bg-(--green) text-background hover:bg-[color-mix(in_srgb,var(--green)_88%,white)]" disabled={!active && !selected.length} onClick={() => active ? setActiveId(null) : onImport(selected)} aria-label={active ? "Далі — до списку курсів" : `Створити копії вибраних завдань (${selected.length})`}>
        {active ? "Далі" : "Створити"}{!active && selected.length > 0 ? ` (${selected.length})` : ""}
      </Button>
    </div>
  </>;
}
