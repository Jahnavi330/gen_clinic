import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { BookingForm } from "@/components/BookingForm";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "Book Appointment",
  description:
    "Request an appointment at GenClinic Dental & Aesthetic Clinic. Receive an immediate email acknowledgement while our team confirms your slot.",
  openGraph: {
    title: `Book Appointment | ${CLINIC.name}`,
    description:
      "Request your preferred appointment date and time slot online.",
  },
};

export default function BookPage() {
  return (
    <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Online Scheduling"
          title="Book Appointment"
          description="Choose your preferred treatment, date, and time slot below. Your appointment request remains pending until confirmed by our clinic team via email or phone."
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Booking Form Card */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Patient Appointment Request
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Fields marked with <span className="text-red-600">*</span> are
                required. You will receive an email acknowledgement once
                submitted; your slot is pending until confirmed by the clinic.
              </p>

              <div className="mt-8">
                <BookingForm />
              </div>
            </div>
          </div>

          {/* Sidebar Info */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-teal-200 bg-teal-50/60 p-6 sm:p-7">
              <h2 className="text-lg font-bold text-slate-900">
                Need Urgent Assistance?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                For same-day dental pain or urgent enquiries, please call our
                clinic desk directly during working hours or send us an email.
              </p>

              <div className="mt-5 flex flex-col gap-3">
                <a
                  href={CLINIC.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call {CLINIC.phone}</span>
                </a>
                <a
                  href={CLINIC.emailHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-700 bg-white px-4 py-3 text-sm font-semibold text-teal-800 hover:bg-teal-50"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Email Clinic</span>
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <span>General Enquiry Form</span>
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
              <h3 className="text-base font-bold text-slate-900">
                Clinic Hours &amp; Confirmation
              </h3>

              <div className="mt-4 space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>{CLINIC.hours.summary}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <a
                    href={CLINIC.emailHref}
                    className="break-all font-medium text-teal-800 hover:underline"
                  >
                    {CLINIC.email}
                  </a>
                </div>
              </div>

              <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>Instant email acknowledgement on submission</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>Requests remain pending until clinic confirmation</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>Your patient information is kept strictly private</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
