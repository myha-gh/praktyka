import { useId, useState, type ReactNode } from "react"
import { Select } from "radix-ui"
import { Check, ChevronDown, ChevronUp, type LucideIcon } from "lucide-react"

export default function ChoiceSelect({ name, label, options, value, defaultValue = "", onValueChange, disabled = false }: {
  name?: string;
  label: string;
  options: { value: string; label: string; disabled?: boolean; icon?: LucideIcon; color?: string; leading?: ReactNode }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}) {
  const emptyValue = useId()
  const [internalValue, setInternalValue] = useState(defaultValue)
  const selected = value ?? internalValue
  const option = options.find(option => option.value === selected)
  const Icon = option?.icon

  return (
    <Select.Root value={selected || emptyValue} disabled={disabled} onValueChange={next => {
      const decoded = next === emptyValue ? "" : next
      if (value === undefined) setInternalValue(decoded)
      onValueChange?.(decoded)
    }}>
      {name && <input type="hidden" name={name} value={selected} disabled={disabled} />}
      <Select.Trigger className="choice-select flex items-center justify-between gap-3 w-full min-w-0 min-h-9 px-3 py-2 border border-border rounded-md bg-background text-foreground font-sans text-left cursor-pointer hover:bg-accent data-[state=open]:bg-accent focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-default *:last:text-muted-foreground [&_svg]:flex-none pointer-coarse:min-h-11" aria-label={label}>
        <span className="choice-select-value flex items-center gap-2 min-w-0 *:data-placeholder:text-muted-foreground [&>span]:truncate">
          {option?.leading}
          {Icon && <Icon size={16} style={{ color: option.color }} aria-hidden="true" />}
          <Select.Value placeholder="Оберіть…" />
        </span>
        <Select.Icon><ChevronDown size={16} aria-hidden="true" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="choice-select-menu z-80 w-(--radix-select-trigger-width) max-w-[calc(100vw-24px)] max-h-[min(320px,var(--radix-select-content-available-height))] overflow-hidden border border-border rounded-lg bg-card text-foreground shadow-[0_8px_25px_#0006]" position="popper" sideOffset={6} collisionPadding={12}>
          <Select.ScrollUpButton className="choice-select-scroll flex items-center justify-center h-6 text-muted-foreground"><ChevronUp size={14} aria-hidden="true" /></Select.ScrollUpButton>
          <Select.Viewport className="choice-select-options p-1">
            {options.map(({ value, label, disabled, icon: ItemIcon, color, leading }) => (
              <Select.Item key={value} value={value || emptyValue} disabled={disabled} className="choice-select-option flex items-center gap-2 min-h-9 px-2.5 py-2 rounded-sm text-sm outline-none cursor-pointer wrap-anywhere data-highlighted:bg-accent data-disabled:opacity-45 data-disabled:cursor-default [&>svg]:flex-none pointer-coarse:min-h-11">
                {leading}
                {ItemIcon && <ItemIcon size={16} style={{ color }} aria-hidden="true" />}
                <Select.ItemText>{label}</Select.ItemText>
                <Select.ItemIndicator className="choice-select-check flex ml-auto pl-2 text-(--green)"><Check size={16} aria-hidden="true" /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="choice-select-scroll flex items-center justify-center h-6 text-muted-foreground"><ChevronDown size={14} aria-hidden="true" /></Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  )
}
