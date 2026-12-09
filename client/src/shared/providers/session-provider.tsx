import { useEffect, type ReactNode } from "react";
import { useIsMutating, useQuery } from "@tanstack/react-query";
import { SessionContext } from "@/shared/contexts/workspace-context";
import { sessionQuery } from "@/shared/lib/data-queries";
import { clearSession } from "@/shared/lib/query-client";
import { api, isUnauthorizedServerError } from "@/shared/lib/server-api";
import { toast } from "sonner";

export default function SessionProvider({ children }: { children: ReactNode }) {
  const query = useQuery(sessionQuery);
  const saving = useIsMutating() > 0;
  useEffect(() => {
    if (!saving) return;
    const preventExit = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", preventExit);
    return () => window.removeEventListener("beforeunload", preventExit);
  }, [saving]);
  if (query.isPending)
    return (
      <p role="status" className="p-6">
        Завантаження…
      </p>
    );
  if (query.isError)
    return (
      <div role="alert" className="grid gap-3 p-6">
        <p>{query.error.message}</p>
        <button onClick={() => void query.refetch()}>Спробувати ще раз</button>
      </div>
    );
  return (
    <SessionContext.Provider
      value={{
        profile: query.data?.profile ?? null,
        group: query.data?.group ?? null,
        signOut: async () => {
          if (saving) {
            toast.error("Зачекайте, поки зміни збережуться.");
            return;
          }
          try {
            await api.auth.signOut.mutate();
            clearSession();
          } catch (error) {
            if (isUnauthorizedServerError(error)) clearSession();
            else
              toast.error(
                error instanceof Error ? error.message : "Не вдалося вийти.",
              );
          }
        },
      }}
    >
      {saving && (
        <p
          role="status"
          className="fixed right-4 top-4 z-50 rounded bg-background px-3 py-2 text-sm shadow"
        >
          Збереження…
        </p>
      )}
      {children}
    </SessionContext.Provider>
  );
}
