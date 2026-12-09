import { useEffect, useEffectEvent, useState } from "react";

export function useDeleteCountdown(onDelete: () => void, enabled = true) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const finish = useEffectEvent(onDelete);

  useEffect(() => {
    if (!enabled) {
      setRemaining(null);
      return;
    }
    if (remaining === null) return;
    const timer = window.setTimeout(() => {
      if (remaining === 1) {
        setRemaining(null);
        finish();
      } else {
        setRemaining(remaining - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, enabled]);

  function toggle() {
    setRemaining((value) => value === null ? 3 : null);
  }

  function cancel() {
    setRemaining(null);
  }

  return { remaining, toggle, cancel };
}
