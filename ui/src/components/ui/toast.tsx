import React from "react";
import { cn } from "@/lib/utils";

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => (
  <div
    role="status"
    aria-live="polite"
    className={cn(
      "fixed bottom-5 right-5 z-50 rounded-[var(--toast-radius)] bg-[var(--toast-bg)] px-4 py-2 text-[length:var(--toast-fs)] leading-[var(--toast-lh)] font-[var(--fw-semibold)] text-[var(--toast-fg)] transition-opacity no-print",
      message ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
    )}
  >
    {message || ""}
  </div>
);
