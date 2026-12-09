import { useState } from "react"
import { projectColors } from "@/features/project/lib/project-colors"

export default function ProjectColorPicker({ initialColor }: { initialColor: string }) {
  const [color, setColor] = useState(() => projectColors.find(preset => preset.id === initialColor)?.value ?? initialColor)

  return (
    <label className="project-color-picker [&_input]:w-9 [&_input]:h-7.5 [&_input]:p-0.75 [&_input]:border [&_input]:border-border [&_input]:rounded-[5px] [&_input]:bg-card [&_input]:cursor-pointer [&_code]:text-muted-foreground [&_code]:text-xs/normal">
      <span>Колір</span>
      <input type="color" name="color" aria-label="Колір проекту" value={color} onChange={event => setColor(event.currentTarget.value)} />
      <code aria-hidden="true">{color.toUpperCase()}</code>
    </label>
  )
}
