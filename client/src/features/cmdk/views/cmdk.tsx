import Small from "@/shared/components/typography/small";
import P from "@/shared/components/typography/p";
import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CornerDownLeft,
  FilePlus2,
  Folder,
  Plus,
  Search,
  Settings,
  StickyNote,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useResourceQuery } from "@/shared/hooks/use-resource-query";
import { projectsQuery, notesQuery } from "@/shared/lib/data-queries";
import { api, type RouterInputs } from "@/shared/lib/server-api";
import { recordMutationOptions } from "@/shared/lib/optimistic-record";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import ActionTooltip from "@/shared/components/action-tooltip";
import { pages } from "@/router";
import { useCommandMenu } from "@/features/cmdk/hooks/use-command-menu";
import { newNote } from "@/shared/lib/note-storage";
import { noteLink, noteTitle } from "@/shared/lib/note-links";

export default function CMDK({ onCreateProject, creatingProject }: { onCreateProject: () => void; creatingProject: boolean }) {
  const { open, changeOpen, previousFocus } = useCommandMenu();
  const { data: projects = [] } = useResourceQuery(projectsQuery);
  const { data: notes = [] } = useResourceQuery(notesQuery);
  const create = useMutation(recordMutationOptions<RouterInputs["notes"]["save"], RouterInputs["notes"]["save"], RouterInputs["notes"]["save"]>("notes", value => api.notes.save.mutate(value), value => value));
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const search = query.trim().toLocaleLowerCase("uk");
  const commands = [
    {
      id: "create-project",
      label: "Додати проект",
      detail: "Дія",
      icon: Plus,
      run: onCreateProject,
    },
    {
      id: "create-note",
      label: "Додати нотатку",
      detail: "Дія",
      icon: FilePlus2,
      run: () => {
        if (create.isPending) return;
        const note = newNote();
        void create.mutateAsync(note).then(() => navigate(noteLink(note.id))).catch(() => {});
      },
    },
    ...pages.map((page) => ({
      id: page.name,
      label: page.label,
      detail: "Розділ",
      icon: page.icon,
      run: () => void navigate({ to: `/${page.name}` }),
    })),
    {
      id: "settings",
      label: "Налаштування",
      detail: "Розділ",
      icon: Settings,
      run: () => void navigate({ to: "/settings" }),
    },
    ...projects.map((project) => ({
      id: `project:${project.id}`,
      label: project.title,
      detail: project.archived ? "Проект · Архів" : "Проект",
      icon: Folder,
      run: () =>
        void navigate({
          to: "/projects/$projectId",
          params: { projectId: project.id },
        }),
    })),
    ...(open
      ? [
          ...notes.filter(note => !note.projectId).map((note) => ({
            id: `note:${note.id}`,
            label: noteTitle(note),
            detail: "Нотатка",
            icon: StickyNote,
            run: () => void navigate(noteLink(note.id)),
          })),
          ...projects.flatMap((project) =>
            notes.filter(note => note.projectId === project.id).map((note) => ({
              id: `note:${project.id}:${note.id}`,
              label: noteTitle(note),
              detail: project.title,
              icon: StickyNote,
              run: () => void navigate(noteLink(note.id)),
            })),
          ),
        ]
      : []),
  ].filter(
    (command) =>
      !search ||
      `${command.label} ${command.detail}`
        .toLocaleLowerCase("uk")
        .includes(search),
  );
  const selected = Math.min(active, commands.length - 1);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  useEffect(() => {
    results.current?.children[selected]?.scrollIntoView({ block: "nearest" });
  }, [selected, query]);

  function choose(index: number) {
    const command = commands[index];
    if (!command) return;
    changeOpen(false);
    command.run();
  }

  return (
    <>
      <Dialog open={open} onOpenChange={changeOpen}>
        <ActionTooltip label="Пошук і команди · ⌘K / Ctrl+K" sideOffset={12}>
          <DialogTrigger asChild>
            <button
              type="button"
              className="dock-action grid place-items-center w-[clamp(34px,11vw,43px)] h-10 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-foreground aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-(--green) max-[767px]:flex-none max-[767px]:size-11"
              aria-label="Пошук і команди"
              aria-keyshortcuts="Meta+K Control+K"
            >
              <Search size={19} aria-hidden="true" />
            </button>
          </DialogTrigger>
        </ActionTooltip>
        <DialogContent
          className="command-menu w-190 max-w-[calc(100vw-32px)] gap-0 overflow-hidden rounded-[14px] border border-[#3b3b3b] bg-[#222] p-0 text-[#e6e6e6] shadow-[0_24px_80px_#0008,0_4px_16px_#0004] max-[540px]:max-w-[calc(100vw-24px)] max-[540px]:rounded-xl [&_kbd]:inline-flex [&_kbd]:items-center [&_kbd]:justify-center [&_kbd]:min-w-5 [&_kbd]:h-5.5 [&_kbd]:px-1.25 [&_kbd]:border [&_kbd]:border-[#383838] [&_kbd]:rounded-[5px] [&_kbd]:font-sans [&_kbd]:text-[11px] [&_kbd]:leading-none"
          showCloseButton={false}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            input.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (!creatingProject) previousFocus.current?.focus();
          }}
        >
          <DialogTitle className="sr-only">Пошук і команди</DialogTitle>
          <div className="command-search flex items-center gap-4 px-6 py-5 max-[540px]:gap-2 max-[540px]:p-4.5 [&_input]:flex-1 [&_input]:w-full [&_input]:min-w-0 [&_input]:border-0 [&_input]:bg-transparent [&_input]:outline-none! [&_input]:font-sans [&_input]:text-base [&_input]:leading-6 [&_input::placeholder]:text-[#8c8c8c] max-[540px]:[&_input]:text-sm">
            <input className="min-w-0 max-w-full max-[767px]:text-base"
              ref={input}
              role="combobox"
              aria-label="Пошук дій, розділів, проектів і нотаток"
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                commands.length ? `${listId}-${selected}` : undefined
              }
              placeholder="Знайти дію, проект або нотатку…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  if (commands.length)
                    setActive(
                      (selected +
                        (event.key === "ArrowDown" ? 1 : -1) +
                        commands.length) %
                        commands.length,
                    );
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  choose(selected);
                }
              }}
            />
            <DialogClose
              className="command-dismiss flex-none p-0.75 rounded-[5px] text-[#999] hover:text-[#e6e6e6]"
              aria-label="Закрити пошук"
            >
              <kbd>Esc</kbd>
            </DialogClose>
          </div>
          <ul
            ref={results}
            id={listId}
            role="listbox"
            aria-label="Результати пошуку"
            className="command-results max-h-[min(460px,60dvh)] overflow-y-auto overscroll-contain scrollbar-thin [scrollbar-color:#484848_transparent] px-1.5 pb-1.5 empty:p-0 [&_li]:flex [&_li]:items-center [&_li]:gap-3 [&_li]:min-h-11.5 [&_li]:my-0.5 [&_li]:px-4 [&_li]:py-2.5 [&_li]:rounded-lg [&_li]:cursor-pointer [&_li[aria-selected=true]]:bg-[#333] [&_li[aria-selected=true]]:text-white [&_li>svg]:flex-none [&_li>svg]:text-[#999] [&_li[aria-selected=true]>svg]:text-[#e6e6e6] [&_li[aria-selected=true]_.command-enter]:opacity-100 max-[540px]:[&_li]:gap-2.5 max-[540px]:[&_li]:px-3"
          >
            {commands.map(({ id, label, detail, icon: Icon }, index) => (
              <li
                key={id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={selected === index}
                onMouseMove={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
              >
                <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                <span className="command-label flex-1 min-w-0 truncate text-[15px]">
                  {label}
                </span>
                <Small className="command-detail max-w-[35%] truncate text-[#929292] text-xs max-[540px]:max-w-[28%] max-[540px]:text-[11px]">
                  {detail}
                </Small>
                <CornerDownLeft
                  className="command-enter opacity-0"
                  size={15}
                  aria-hidden="true"
                />
              </li>
            ))}
          </ul>
          {!commands.length && (
            <P
              className="command-empty px-6 py-10 text-center text-[#999]"
              role="status"
            >
              Нічого не знайдено.
            </P>
          )}
          <div className="command-hint flex items-center flex-wrap gap-4 px-5.5 py-2.75 border-t border-[#303030] text-[#929292] text-[11px] [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1 [&_kbd]:h-4.5! [&_kbd]:min-w-4.5! [&_kbd]:px-0.75! max-[540px]:gap-3 max-[540px]:px-4.5">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> Вибрати
            </span>
            <span>
              <kbd>↵</kbd> Виконати
            </span>
            <span className="command-count ml-auto">
              {commands.length} знайдено
            </span>
          </div>
        </DialogContent>
      </Dialog>

    </>
  );
}
