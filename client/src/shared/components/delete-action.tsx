import { Trash2 } from "lucide-react";
import ActionTooltip from "./action-tooltip";
import DeleteCountdownButton from "./delete-countdown-button";
import { toast } from "sonner";

export default function DeleteAction({
  className,
  label,
  ariaLabel,
  errorMessage,
  onDelete,
  disabled,
}: {
  className: string;
  label: string;
  ariaLabel: string;
  errorMessage: string;
  onDelete: () => Promise<unknown>;
  disabled?: boolean;
}) {
  return (
    <div className={className}>
      <ActionTooltip label={label}>
        <DeleteCountdownButton
          variant="ghost"
          size="icon-sm"
          aria-label={ariaLabel}
          disabled={disabled}
          onDelete={async () => { try { await onDelete() } catch { toast.error(errorMessage) } }}
        >
          <Trash2 aria-hidden="true" />
        </DeleteCountdownButton>
      </ActionTooltip>
    </div>
  );
}
