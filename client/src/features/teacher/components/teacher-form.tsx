import { errorMessage } from "@/shared/lib/errors";
import P from "@/shared/components/typography/p";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import type { Teacher } from "@/shared/types/types";
import { teacherFields, type TeacherFields } from "../../teacher/lib/teachers";

export default function TeacherForm({
  teacher,
  onSave,
  onCancel,
}: {
  teacher?: Teacher;
  onSave: (fields: TeacherFields) => Promise<string | void>;
  onCancel: () => void;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false)

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = teacherFields(new FormData(event.currentTarget));
    if (!fields.name) {
      setError("Введіть ім’я викладача.");
      event.currentTarget
        .querySelector<HTMLInputElement>('[name="name"]')
        ?.focus();
      return;
    }
    setSaving(true);
    try { setError(await onSave(fields) ?? ""); }
    catch (error) { setError(errorMessage(error, "Не вдалося зберегти викладача.")); }
    finally { setSaving(false); }
  }

  return (
    <form
      className="teacher-form grid gap-3.5 [&_label]:grid [&_label]:gap-2"
      onSubmit={submit}
    ><fieldset disabled={saving} className="contents">
      <label>
        Ім’я та прізвище
        <Input
          name="name"
          required
          maxLength={120}
          defaultValue={teacher?.name}
        />
      </label>
      <label>
        Нотатки
        <textarea
          name="notes"
          rows={4}
          maxLength={20000}
          defaultValue={teacher?.notes}
          placeholder="Посилання на Telegram, години консультацій, інші деталі…"
          className="min-h-24 w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
        />
      </label>
      <label>
        Email
        <Input
          name="email"
          type="email"
          maxLength={240}
          defaultValue={teacher?.contacts.email}
        />
      </label>
      {error && (
        <P role="alert" variant="error">
          {error}
        </P>
      )}
      <div className="teacher-form-actions flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Скасувати
        </Button>
        <Button type="submit">{saving ? "Збереження…" : "Зберегти"}</Button>
      </div>
    </fieldset></form>
  );
}
