import { Input } from "@/shared/components/ui/input"

export default function MeetingLinkInput({ defaultValue }: { defaultValue?: string }) {
  return (
    <label>Посилання на онлайн-пару
      <Input name="meetingLink" type="url" placeholder="https://…" defaultValue={defaultValue}
        pattern="https?://.+" title="Введіть посилання, що починається з https:// або http://" />
    </label>
  )
}
