import { CheckCircle2 } from "lucide-react";
import type { PatientExperienceItem } from "@/lib/testimonials";

interface TestimonialCardProps {
  item: PatientExperienceItem;
}

export function TestimonialCard({ item }: TestimonialCardProps) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            <span>{item.highlight}</span>
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
          {item.description}
        </p>
      </div>
    </article>
  );
}
