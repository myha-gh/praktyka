const dateFormat = new Intl.DateTimeFormat("uk", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const timeFormat = new Intl.DateTimeFormat("uk", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDue(due: string | undefined) {
  if (!due) return "Без дедлайну";
  if (due.length === 10) {
    const [year, month, day] = due.split("-").map(Number);
    return dateFormat.format(new Date(Date.UTC(year, month - 1, day)));
  }
  return timeFormat.format(new Date(due));
}
