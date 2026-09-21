import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary-red" | "navy" | "primary-navy" | "outline-navy" | "outline-white" | "green" | "ghost" | "secondary";
  size?: "sm" | "md" | "lg" | "xl";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary-red", size = "md", isLoading = false, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none disabled:active:scale-100 cursor-pointer select-none";

    const variants = {
      "primary-red":
        "bg-brand-red-600 hover:bg-brand-red-700 text-white shadow-sm hover:shadow-md focus:ring-brand-red-500",
      navy: "bg-navy-900 hover:bg-navy-800 text-white shadow-sm hover:shadow-md focus:ring-navy-600",
      "primary-navy": "bg-navy-900 hover:bg-navy-800 text-white shadow-sm hover:shadow-md focus:ring-navy-600",
      "outline-navy":
        "border border-navy-900 text-navy-900 hover:bg-navy-50 focus:ring-navy-800 bg-transparent",

      "outline-white":
        "border border-white/80 text-white hover:bg-white/10 focus:ring-white bg-transparent",
      green:
        "bg-brand-green-600 hover:bg-brand-green-700 text-white shadow-sm hover:shadow-md focus:ring-brand-green-500",
      ghost: "text-charcoal-700 hover:text-navy-900 hover:bg-slate-100 focus:ring-slate-300",
      secondary: "bg-slate-100 hover:bg-slate-200 text-charcoal-900 focus:ring-slate-400",
    };

    const sizes = {
      sm: "text-xs px-3 py-1.5 gap-1.5 font-medium",
      md: "text-sm px-4 py-2.5 gap-2 font-medium",
      lg: "text-base px-6 py-3 gap-2.5 font-semibold",
      xl: "text-lg px-7 py-3.5 gap-3 font-semibold",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
