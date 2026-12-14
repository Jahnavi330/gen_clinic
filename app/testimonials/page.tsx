import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Phone, Star } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { TestimonialCard } from "@/components/TestimonialCard";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";
import { TESTIMONIALS } from "@/lib/testimonials";

export const metadata: Metadata = {
  title: "Patient Testimonials",
  description:
    "Read what patients say about their dental and aesthetic care experience at GenClinic Dental & Aesthetic Clinic.",
  openGraph: {
    title: `Patient Testimonials | ${CLINIC.name}`,
    description:
      "Patient stories and experiences at GenClinic Dental & Aesthetic Clinic.",
  },
};

export default function TestimonialsPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-sm font-bold text-teal-900 shadow-2xs">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>Patient Experiences</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              What Our Patients Say
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              We are proud to deliver gentle, transparent dental and aesthetic
              care that keeps our patients smiling with confidence.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <a
                href={CLINIC.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl border border-teal-700 bg-white px-6 py-3 text-sm font-semibold text-teal-800 hover:bg-teal-50"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {CLINIC.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Verified Reviews"
            title="Stories from Our Clinic"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((review) => (
              <TestimonialCard key={review.id} testimonial={review} />
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
