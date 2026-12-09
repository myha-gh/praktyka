export function isCommandShortcut(event: Pick<KeyboardEvent, "code" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey" | "repeat" | "isComposing">) {
  return event.code === "KeyK" && (event.metaKey || event.ctrlKey) &&
    !event.altKey && !event.shiftKey && !event.repeat && !event.isComposing
}
