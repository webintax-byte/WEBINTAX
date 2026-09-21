import * as React from "react";
import { cn } from "@/lib/utils";
import { FileQuestion } from "lucide-react";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50",
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        {icon || <FileQuestion className="h-6 w-6" />}
      </div>
      <h4 className="text-base font-semibold text-charcoal-900">{title}</h4>
      <p className="mt-1 max-w-sm text-sm text-charcoal-600">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
