import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center text-xs text-charcoal-500 py-3">
      <Link href="/" className="flex items-center hover:text-navy-900 transition-colors">
        <Home className="w-3.5 h-3.5 mr-1" />
        <span>Home</span>
      </Link>
      {items.map((item, index) => (
        <div key={index} className="flex items-center">
          <ChevronRight className="w-3.5 h-3.5 mx-1.5 text-slate-400" />
          {item.href ? (
            <Link href={item.href} className="hover:text-navy-900 transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-charcoal-800">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
