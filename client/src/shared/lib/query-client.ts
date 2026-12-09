import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { isUnauthorizedServerError } from "./server-api"

function report(error: Error) {
  if (isUnauthorizedServerError(error)) clearSession()
  else toast.error(error.message)
}
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: report }),
  mutationCache: new MutationCache({ onError: report }),
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 }, mutations: { retry: false, networkMode: "always" } },
})
export function clearSession(cancelQueries = true) {
  if (cancelQueries) void queryClient.cancelQueries()
  queryClient.removeQueries({ predicate: query => query.queryKey[0] !== "session" })
  queryClient.setQueryData(["session"], null)
}
