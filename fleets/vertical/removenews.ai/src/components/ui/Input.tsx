"use client";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

interface BaseInputProps {
  label?: string;
  error?: string;
  helperText?: string;
}

interface InputFieldProps
  extends BaseInputProps,
    InputHTMLAttributes<HTMLInputElement> {
  multiline?: false;
}

interface TextareaFieldProps
  extends BaseInputProps,
    TextareaHTMLAttributes<HTMLTextAreaElement> {
  multiline: true;
}

type InputProps = InputFieldProps | TextareaFieldProps;

const Input = forwardRef<HTMLInputElement | HTMLTextAreaElement, InputProps>(
  (props, ref) => {
    const { label, error, helperText, className, multiline, ...rest } = props;

    const baseStyles = twMerge(
      clsx(
        "w-full rounded-xl border bg-white px-4 py-3 text-text-primary placeholder:text-text-muted",
        "outline-none transition-all duration-200",
        "focus:border-amber focus:ring-2 focus:ring-amber/20",
        error
          ? "border-red-400 focus:border-red-400 focus:ring-red-400/20"
          : "border-card-border",
        className
      )
    );

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label className="text-sm font-medium text-text-secondary">
            {label}
          </label>
        )}
        {multiline ? (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            className={twMerge(baseStyles, "min-h-[100px] resize-y")}
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <input
            ref={ref as React.Ref<HTMLInputElement>}
            className={baseStyles}
            {...(rest as InputHTMLAttributes<HTMLInputElement>)}
          />
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}
        {helperText && !error && (
          <p className="text-sm text-text-muted">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
