import { toast } from "sonner"

type SyncLabels = { loading: string; success: string; error: string }

export const syncLabels = {
  schedule: { loading: "Синхронізація розкладу…", success: "Розклад синхронізовано", error: "Не вдалося синхронізувати розклад" },
} satisfies Record<string, SyncLabels>

export function toastSync(labels: SyncLabels, run: Promise<string | null>) {
  const id = toast.loading(labels.loading)
  void run.then(
    error => (error ? toast.error(labels.error, { id, description: error }) : toast.success(labels.success, { id })),
    () => toast.error(labels.error, { id }),
  )
  return run
}
