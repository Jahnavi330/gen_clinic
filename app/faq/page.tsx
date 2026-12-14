import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Phone } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { FAQAccordion } from "@/components/FAQAccordion";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";
import { FAQS } from "@/lib/faqs";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about GenClinic Dental & Aesthetic Clinic — appointments, treatments, hours, and location.",
  openGraph: {
    title: `Frequently Asked Questions | ${CLINIC.name}`,
    description:
      "Answers to common questions about visiting GenClinic Dental & Aesthetic Clinic.",
  },
};

export default function FAQPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Patient Guide"
            title="Frequently Asked Questions"
            description={`Find quick answers about appointments, treatments, and visiting ${CLINIC.name}.`}
          />

          <div className="mt-12">
            <FAQAccordion items={FAQS} />
          </div>

          <div className="mt-12 rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center">
            <h2 className="text-xl font-bold text-slate-900">
              Still have a question?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Call our reception desk, send us an enquiry, or book your
              consultation online.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <a
                href={CLINIC.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Phone className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>Call {CLINIC.phone}</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-teal-700 bg-white px-5 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
