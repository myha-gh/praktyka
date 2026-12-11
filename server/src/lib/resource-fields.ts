import { z } from "zod"

const instant = z.iso.datetime({ offset: true })
const calendarTime = z.union([z.iso.date(), z.iso.datetime({ local: true, offset: false })])
export const noteFields = z.object({ id: z.uuid(), projectId: z.uuid().optional(), title: z.string().max(1000), body: z.string().max(500000) })
export const eventFields = z.object({
  id: z.string(), title: z.string(), start: calendarTime, end: calendarTime.optional(), allDay: z.boolean().optional(),
  description: z.string().optional(), meetingLink: z.url().optional(), className: z.string(), timeOverride: z.boolean().optional(),
  task: z.object({ projectId: z.uuid(), taskId: z.uuid() }).optional(),
}).refine(value => value.allDay === true || value.end !== undefined, { message: "Для події з часом потрібне завершення.", path: ["end"] })
  .refine(value => !value.end || value.end > value.start, { message: "Кінець події має бути після початку." })
export const preferencesFields = z.object({
  hiddenSubjects: z.array(z.string()).optional(),
  minutes: z.object({ focus: z.number().int().min(1).max(180), break: z.number().int().min(1).max(180) }).optional(),
})
const deadline = z.union([z.literal(""), z.iso.date(), instant])
export const taskEditableFields = z.object({
  title: z.string().trim().min(1), note: z.string().max(20002),
  status: z.enum(["todo", "inProgress", "done"]), due: deadline,
})
export const taskFields = taskEditableFields.partial({ note: true, due: true }).extend({ id: z.uuid(), projectId: z.uuid() })
export const projectFields = z.object({ id: z.uuid(), title: z.string().trim().min(1), color: z.string().optional(), archived: z.boolean().optional() })
