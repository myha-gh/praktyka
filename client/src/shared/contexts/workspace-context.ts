import { createContext, useContext } from "react"
import type { GoogleProfile, PnuGroup } from "@/shared/types/types"

type Session = { profile: GoogleProfile | null; group: PnuGroup | null; signOut: () => Promise<void> }
export const SessionContext = createContext<Session | null>(null)
export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error("Missing session provider")
  return session
}
