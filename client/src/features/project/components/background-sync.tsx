import { useSession } from "@/shared/contexts/workspace-context"
import { usePnuAutoSync } from "@/shared/hooks/use-pnu-data"

export default function BackgroundSync() {
  const { group } = useSession()
  usePnuAutoSync(group)
  return null
}
