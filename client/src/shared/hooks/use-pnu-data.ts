import { useEffect, useMemo, useSyncExternalStore } from "react"
import { getPnuData, groupKey, groupLessons, subscribePnuData, syncPnuData } from "@/shared/lib/pnu-schedule"
import type { PnuGroup } from "@/shared/types/types"

export function usePnuData() {
  return useSyncExternalStore(subscribePnuData, getPnuData)
}

export function useGroupLessons(group: PnuGroup | null) {
  const data = usePnuData()
  return useMemo(() => group ? groupLessons(data, group) : [], [data, group])
}

export function usePnuAutoSync(group: PnuGroup | null) {
  const key = group && groupKey(group)
  useEffect(() => {
    void syncPnuData(group)
  }, [key])
}
