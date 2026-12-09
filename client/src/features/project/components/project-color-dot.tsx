import type { Project } from "@/shared/types/types"
import { getProjectColor } from "@/features/project/lib/project-colors"

export default function ProjectColorDot({ project }: { project: Project }) {
  return <span className="project-color-dot inline-block flex-none size-2.5 rounded-full" style={{ backgroundColor: getProjectColor(project).value }} aria-hidden="true" />
}
