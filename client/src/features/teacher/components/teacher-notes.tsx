export default function TeacherNotes({ notes }: { notes: string }) {
  if (!notes) return <>—</>;

  return (
    <span className="whitespace-pre-wrap wrap-anywhere">
      {notes.split(/(https?:\/\/[^\s<>]+)/g).map((part, index) =>
        /^https?:\/\//.test(part) ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm text-(--green) underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {part}
          </a>
        ) : part,
      )}
    </span>
  );
}
