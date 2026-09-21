import Link from "next/link";
import { Home, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-20 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-navy-50 text-navy-900 border border-navy-200 flex items-center justify-center mx-auto shadow-sm">
          <FileQuestion className="w-8 h-8 text-brand-red-600" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-brand-red-600 uppercase tracking-widest">
            Error 404
          </span>
          <h1 className="text-3xl font-extrabold text-navy-950 tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-charcoal-600">
            The service page or resource you are looking for might have been moved or does not exist.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/" className="w-full sm:w-auto">
            <Button variant="navy" size="md" className="w-full sm:w-auto gap-2">
              <Home className="w-4 h-4" />
              <span>Return Home</span>
            </Button>
          </Link>
          <Link href="/services" className="w-full sm:w-auto">
            <Button variant="outline-navy" size="md" className="w-full sm:w-auto">
              Browse Services
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
