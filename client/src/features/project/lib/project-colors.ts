import type { Project } from "@/shared/types/types"

const originalProjectColors = [
  { id: "mint", name: "М’ятний", value: "#70c9a7" },
  { id: "blue", name: "Блакитний", value: "#7faaf5" },
  { id: "violet", name: "Фіолетовий", value: "#b49af7" },
  { id: "pink", name: "Рожевий", value: "#e88bb9" },
  { id: "red", name: "Кораловий", value: "#ef8b83" },
  { id: "orange", name: "Помаранчевий", value: "#efa46f" },
  { id: "yellow", name: "Жовтий", value: "#e1c464" },
  { id: "teal", name: "Бірюзовий", value: "#64c5d0" },
]

export const projectColors = [
  ...originalProjectColors,
  { id: "lime", name: "Лаймовий", value: "#b6d86c" },
  { id: "green", name: "Зелений", value: "#55b86a" },
  { id: "emerald", name: "Смарагдовий", value: "#32a487" },
  { id: "aqua", name: "Аквамариновий", value: "#4dddc9" },
  { id: "azure", name: "Лазуровий", value: "#48a8d8" },
  { id: "indigo", name: "Індиго", value: "#8189ee" },
  { id: "plum", name: "Сливовий", value: "#a56fce" },
  { id: "fuchsia", name: "Фуксія", value: "#d16ac7" },
  { id: "raspberry", name: "Малиновий", value: "#e65f8b" },
  { id: "cherry", name: "Вишневий", value: "#d55960" },
  { id: "terracotta", name: "Теракотовий", value: "#c8795e" },
  { id: "amber", name: "Бурштиновий", value: "#e8aa46" },
  { id: "cream", name: "Кремовий", value: "#f0dca4" },
  { id: "sand", name: "Пісочний", value: "#c2a894" },
  { id: "slate", name: "Сіро-блакитний", value: "#8d9cb8" },
  { id: "silver", name: "Сріблястий", value: "#c3c4cb" },
]

export function getProjectColor(project: Project) {
  if (project.color && /^#[0-9a-f]{6}$/i.test(project.color)) {
    return { id: project.color, value: project.color }
  }
  const seed = Array.from(project.id).reduce((sum, character) => sum + character.charCodeAt(0), 0)
  return projectColors.find(color => color.id === project.color) ?? originalProjectColors[seed % originalProjectColors.length]
}

export function randomProjectColor() {
  const channels = Array.from({ length: 3 }, () => 96 + Math.floor(Math.random() * 144))
  return `#${channels.map(channel => channel.toString(16)).join("")}`
}
