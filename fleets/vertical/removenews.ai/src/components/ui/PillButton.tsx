"use client";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface PillButtonProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function PillButton({
  label,
  selected = false,
  onClick,
  className,
}: PillButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={twMerge(
        clsx(
          "inline-flex items-center px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 cursor-pointer select-none border",
          selected
            ? "bg-amber text-white border-amber shadow-sm"
            : "bg-white text-text-secondary border-card-border hover:border-amber/40 hover:bg-amber-light"
        ),
        className
      )}
    >
      {label}
    </button>
  );
}
