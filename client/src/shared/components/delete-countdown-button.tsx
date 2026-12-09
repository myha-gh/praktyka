import { toast } from "sonner";
import { useState, type ComponentProps } from "react";
import { Button } from "@/shared/components/ui/button";
import { useDeleteCountdown } from "@/shared/hooks/use-delete-countdown";

type Props = Omit<ComponentProps<typeof Button>, "onClick"> & {
  onDelete: () => void | Promise<unknown>;
  onStart?: () => void;
};

export default function DeleteCountdownButton({ onDelete, onStart, children, variant, size, ...props }: Props) {
  const [deleting, setDeleting] = useState(false);
  const { remaining, toggle } = useDeleteCountdown(() => {
    setDeleting(true);
    Promise.resolve().then(onDelete).catch(error => toast.error(error instanceof Error ? error.message : "Не вдалося видалити запис.")).finally(() => setDeleting(false));
  }, !props.disabled && !deleting);

  return (
    <Button
      type="button"
      {...props}
      disabled={props.disabled || deleting}
      size={size}
      data-delete-pending={remaining !== null ? "" : undefined}
      variant={remaining !== null ? "destructive" : variant}
      aria-label={remaining !== null ? `Скасувати видалення: залишилось ${remaining} с` : props["aria-label"]}
      onClick={() => {
        if (remaining === null) onStart?.();
        toggle();
      }}
    >
      <span aria-live="polite" aria-atomic="true" className="inline-flex items-center gap-2">
        {remaining !== null ? (size?.startsWith("icon") ? remaining : `${remaining} · Скасувати`) : children}
      </span>
    </Button>
  );
}
