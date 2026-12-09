import type { RouterInputs } from "@/shared/lib/server-api"
import type { ClassroomItem } from "./classroom-types"

export function classroomTask(item: ClassroomItem): RouterInputs["tasks"]["createMany"]["tasks"][number] {
  return { id: crypto.randomUUID(), title: item.title, note: item.url, status: "todo" }
}
