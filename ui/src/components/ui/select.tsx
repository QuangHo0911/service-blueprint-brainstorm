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
  variant?: "default" | "compact";
  compact?: boolean;
  disabled?: boolean;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  value,
  options,
  onValueChange,
  ariaLabel,
  variant,
  compact = false,
  disabled = false,
  className,
}) => {
  const [open, setOpen] = React.useState(false);
  const [focusedIndex, setFocusedIndex] = React.useState<number>(() =>
    Math.max(0, options.findIndex((opt) => opt.value === value)),
  );
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const isCompact = variant === "compact" || compact;
  const current = options.find((opt) => opt.value === value) || options[0];
  const selectedIndex = Math.max(0, options.findIndex((opt) => opt.value === value));

  React.useEffect(() => {
    if (!open || !options.length) return;
    const idx = Math.min(options.length - 1, Math.max(0, focusedIndex));
    const timer = window.requestAnimationFrame(() => {
      optionRefs.current[idx]?.focus();
    });
    return () => window.cancelAnimationFrame(timer);
  }, [open, focusedIndex, options.length]);

  const openAt = (idx: number) => {
    if (!options.length || disabled) return;
    setFocusedIndex(Math.min(options.length - 1, Math.max(0, idx)));
    setOpen(true);
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || !options.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openAt(open ? (selectedIndex + 1) % options.length : selectedIndex);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openAt(open ? (selectedIndex - 1 + options.length) % options.length : selectedIndex);
    } else if (e.key === "Home") {
      e.preventDefault();
      openAt(0);
    } else if (e.key === "End") {
      e.preventDefault();
      openAt(options.length - 1);
    }
  };

  const handleOptionKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (!options.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((idx + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((idx - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusedIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocusedIndex(options.length - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onValueChange(options[idx].value);
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setFocusedIndex(selectedIndex);
        setOpen(nextOpen);
      }}
    >
      <PopoverPrimitive.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            "inline-flex items-center justify-between gap-2 rounded-[var(--select-radius)] border border-[var(--select-border)] bg-[var(--select-bg)] text-[length:var(--select-fs)] leading-[var(--select-lh)] text-foreground cursor-pointer transition-colors disabled:pointer-events-none disabled:opacity-45 touch-target hover-surface",
            isCompact ? "h-8 px-2 font-[var(--fw-semibold)]" : "h-8 px-3 font-[var(--fw-medium)] min-w-40 max-w-56",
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
          sideOffset={8}
          className="z-40 min-w-48 max-h-72 overflow-y-auto rounded-[var(--select-radius)] border border-[var(--select-border)] bg-[var(--select-bg)] p-1 text-foreground"
        >
          <ul role="listbox" aria-label={ariaLabel} className="m-0 list-none p-0 flex flex-col gap-1">
            {options.map((opt, idx) => {
              const selected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={selected}>
                  <button
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    tabIndex={idx === focusedIndex ? 0 : -1}
                    onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                    onClick={() => {
                      onValueChange(opt.value);
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-[var(--select-item-radius)] px-3 py-2 text-left text-[length:var(--select-fs)] leading-[var(--select-lh)] cursor-pointer transition-colors touch-target",
                      selected
                        ? "bg-[var(--select-item-active-bg)] text-[var(--select-item-active-fg)] font-[var(--fw-semibold)]"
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
