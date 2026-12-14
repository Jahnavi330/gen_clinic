import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Stethoscope } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceCard } from "@/components/ServiceCard";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";
import { AESTHETIC_SERVICES, DENTAL_SERVICES } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services & Treatments",
  description:
    "Explore comprehensive dental care and clinical skin & hair aesthetic treatments at GenClinic Dental & Aesthetic Clinic.",
  openGraph: {
    title: `Services & Treatments | ${CLINIC.name}`,
    description:
      "Painless root canals, dental implants, smile designing, HydraFacial, laser skin care, and PRP hair restoration.",
  },
};

export default function ServicesPage() {
  return (
    <>
      {/* Header */}
      <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center rounded-full bg-teal-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-900">
                Our Treatments
              </p>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Dental &amp; Aesthetic Services
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                From preventive check-ups and painless root canal therapy to
                dental implants and clinical skin &amp; hair rejuvenation, every
                treatment is tailored to your needs.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#dental-care"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  <Stethoscope className="h-4 w-4" aria-hidden="true" />
                  <span>Dental Care</span>
                </a>
                <a
                  href="#aesthetic-care"
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-5 py-2.5 text-sm font-semibold text-sky-900 hover:bg-sky-100"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Skin &amp; Hair Aesthetics</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-sky-100 bg-white p-4 shadow-lg">
                <Image
                  src="/images/aesthetic-care.svg"
                  alt="Dental and aesthetic treatments at GenClinic"
                  className="h-auto w-full rounded-2xl"
                  width={600}
                  height={400}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category A: Dental Care */}
      <section id="dental-care" className="scroll-mt-24 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="left"
            eyebrow="Category A"
            title="Dental Care"
            description="Gentle, modern dental treatments focused on saving natural teeth and restoring confident smiles."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {DENTAL_SERVICES.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* Category B: Skin, Hair & Aesthetics */}
      <section
        id="aesthetic-care"
        className="scroll-mt-24 bg-sky-50/50 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="left"
            eyebrow="Category B"
            title="Skin, Hair & Aesthetics"
            description="Clinically supervised aesthetic therapies using medical-grade protocols."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {AESTHETIC_SERVICES.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
            <p className="text-base font-semibold text-slate-900">
              Not sure which treatment is right for you?
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Book an initial consultation or view our transparent pricing guide.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link
                href="/pricing"
                className="rounded-xl border border-teal-700 px-5 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50"
              >
                View Consultation Pricing
              </Link>
              <Link
                href="/book"
                className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
