import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  HeartHandshake,
  Phone,
  Smartphone,
  Wallet,
} from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "Pricing & Consultations",
  description:
    "Transparent consultation fees and treatment pricing guidance at GenClinic Dental & Aesthetic Clinic.",
  openGraph: {
    title: `Pricing & Consultations | ${CLINIC.name}`,
    description:
      "Clear consultation fees, community concessions, and treatment cost guidance.",
  },
};

const TREATMENT_FACTORS = [
  {
    title: "Root Canal Treatment (RCT)",
    detail:
      "Depends on the tooth position (anterior vs. molar), number of canals, and whether laser-assisted disinfection or a crown is required.",
  },
  {
    title: "Crowns & Restorations",
    detail:
      "Varies by material choice such as PFM (porcelain-fused-to-metal), all-ceramic, or high-translucency zirconia.",
  },
  {
    title: "Dental Implants & Orthodontics",
    detail:
      "Based on implant system, bone support, or aligner/braces duration—shared as a complete multi-visit plan before starting.",
  },
  {
    title: "Skin & Hair Aesthetic Sessions",
    detail:
      "Depends on skin/hair assessment and recommended number of sessions for HydraFacial, laser pigmentation, or PRP therapy.",
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Transparent Care"
            title="Consultation & Treatment Pricing"
            description="Clear, upfront guidance with no hidden charges. A written treatment estimate is always shared before any procedure begins."
          />

          {/* Main Pricing Cards */}
          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {/* Community Care Tier */}
            <article className="flex flex-col rounded-3xl border border-teal-200 bg-teal-50/60 p-8 shadow-sm">
              <div className="flex items-center gap-2 text-teal-800">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Community Support
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-slate-900">
                Community Care Check-up
              </h2>
              <p className="mt-4 text-4xl font-extrabold text-teal-800">₹0</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                Complimentary basic oral screening for eligible community
                members:
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                {CLINIC.communitySupport.groups.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Standard Consultation */}
            <article className="flex flex-col rounded-3xl border-2 border-teal-700 bg-white p-8 shadow-lg">
              <span className="inline-block w-fit rounded-full bg-teal-700 px-3 py-1 text-xs font-semibold text-white">
                Most Common
              </span>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Initial Specialist Consultation
              </h2>
              <p className="mt-4 text-4xl font-extrabold text-slate-900">
                ₹200
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Comprehensive oral or skin/hair evaluation with our specialist
                doctor and a personalized treatment plan.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>One-on-one specialist examination</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>Clear diagnosis &amp; upfront cost breakdown</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>Instant email booking confirmation</span>
                </li>
              </ul>

              <div className="mt-auto pt-8 flex flex-col gap-2.5">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Book Consultation</span>
                </Link>
              </div>
            </article>

            {/* Custom Treatment Estimates */}
            <article className="flex flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <span className="inline-block w-fit rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
                Personalized Plan
              </span>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                Procedure Estimates
              </h2>
              <p className="mt-4 text-2xl font-extrabold text-teal-800">
                Tailored to Your Case
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Every patient&apos;s clinical needs are unique. After your
                evaluation, we provide an itemized estimate before any
                procedure begins.
              </p>

              <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">
                  Have a question about treatment costs?
                </p>
                <p className="mt-1">
                  Call our front desk at{" "}
                  <a
                    href={CLINIC.phoneHref}
                    className="font-semibold text-teal-800 hover:underline"
                  >
                    {CLINIC.phone}
                  </a>{" "}
                  or send us a message on the Contact page.
                </p>
                <a
                  href={CLINIC.phoneHref}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Call {CLINIC.phone}</span>
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* What Affects Pricing */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Cost Breakdown"
            title="What Determines Treatment Cost"
            description="Key clinical factors we review with you during your consultation."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {TREATMENT_FACTORS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6"
              >
                <h3 className="text-lg font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Accepted Payments */}
          <div className="mt-12 rounded-3xl border border-slate-200 bg-slate-50 p-8">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Accepted Payment Methods
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Convenient payment options accepted at the clinic reception.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800">
                  <Wallet className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>Cash</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800">
                  <Smartphone
                    className="h-4 w-4 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>UPI / QR</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800">
                  <CreditCard
                    className="h-4 w-4 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>Debit &amp; Credit Cards</span>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Note */}
          <div
            role="note"
            className="mt-8 flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-5 text-sm text-teal-950"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700"
              aria-hidden="true"
            />
            <p>
              <strong>Note:</strong> Final treatment recommendations and exact
              charges are confirmed by our specialist following clinical
              examination and any required diagnostics.
            </p>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
