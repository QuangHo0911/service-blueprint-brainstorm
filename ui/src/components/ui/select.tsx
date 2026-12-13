import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cn } from "@/lib/utils";
import { SvgIcon } from "@/components/blueprint/SvgIcon";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  options: SelectOption[];
  onValueChange: (val: string) => void;
  ariaLabel: string;
  compact?: boolean;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  value,
  options,
  onValueChange,
  ariaLabel,
  compact = false,
  className,
}) => {
  const [open, setOpen] = React.useState(false);
  const current = options.find((opt) => opt.value === value) || options[0];

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={cn(
            "inline-flex items-center justify-between gap-2 rounded-md border border-[var(--select-border)] bg-[var(--select-bg)] text-foreground cursor-pointer transition-colors touch-target hover-surface",
            compact ? "h-8 px-2.5 text-caption font-semibold" : "h-8 px-3 text-caption font-medium min-w-[148px]",
            className,
          )}
        >
          <span className="truncate">{current ? current.label : ""}</span>
          <SvgIcon name="chevron-down" className="text-muted-foreground" />
        </button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          className="z-40 min-w-[190px] max-h-[280px] overflow-y-auto rounded-md border border-[var(--select-border)] bg-[var(--select-bg)] p-1 text-foreground"
        >
          <ul role="listbox" aria-label={ariaLabel} className="m-0 list-none p-0 flex flex-col gap-0.5">
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      onValueChange(opt.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-caption cursor-pointer transition-colors touch-target",
                      selected
                        ? "bg-[var(--select-item-active-bg)] text-[var(--select-item-active-fg)] font-semibold"
                        : "text-foreground hover-surface",
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    {selected ? <SvgIcon name="check" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};
