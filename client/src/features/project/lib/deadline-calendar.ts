export const deadlineWeekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"]

export function calendarDate(date: Date): string {
  return `${date.getFullYear().toString().padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

export function deadlineMonth(value?: string): Date {
  const date = value ? new Date(`${value.slice(0, 10)}T12:00:00`) : new Date()
  const valid = Number.isFinite(date.getTime()) ? date : new Date()
  return new Date(valid.getFullYear(), valid.getMonth(), 1)
}

export function deadlineDays(month: Date): Date[] {
  const offset = (month.getDay() + 6) % 7
  return Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - offset + 1))
}
