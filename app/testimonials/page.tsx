import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Mail, MessageSquareText, Phone } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { TestimonialCard } from "@/components/TestimonialCard";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";
import { PATIENT_EXPERIENCES } from "@/lib/testimonials";

export const metadata: Metadata = {
  title: "Patient Feedback",
  description:
    "Learn about our patient-first care standards and how to share feedback with GenClinic Dental & Aesthetic Clinic.",
  openGraph: {
    title: `Patient Feedback | ${CLINIC.name}`,
    description:
      "Patient-focused care standards and feedback at GenClinic Dental & Aesthetic Clinic.",
  },
};

export default function TestimonialsPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-sm font-bold text-teal-900 shadow-2xs">
              <MessageSquareText className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>Patient Feedback</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Focused on Your Comfort &amp; Care
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Your feedback helps us continually improve every consultation and
              treatment experience at {CLINIC.name}.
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
                <span>Call Now</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Care Standards"
            title="What You Can Expect"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PATIENT_EXPERIENCES.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </div>

          <div className="mt-12 rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              Visited us recently? Share your feedback
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              We welcome your thoughts on your visit, comfort, and follow-up
              care.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <span>Send Feedback</span>
              </Link>
              <a
                href={CLINIC.emailHref}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                <Mail className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{CLINIC.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
