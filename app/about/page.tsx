import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Smile,
  Wallet,
} from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { CTASection } from "@/components/CTASection";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about GenClinic Dental & Aesthetic Clinic — our patient-first approach, hygiene standards, and dental & aesthetic care.",
  openGraph: {
    title: `About | ${CLINIC.name}`,
    description:
      "Patient-first dental and aesthetic care focused on comfort, clarity, and oral health.",
  },
};

const VALUES = [
  {
    title: "Comfort-First Dentistry",
    description:
      "Gentle techniques and unhurried consultations designed to help every patient feel relaxed.",
    icon: Smile,
  },
  {
    title: "Strict Hygiene & Safety",
    description:
      "Clean treatment rooms, careful sterilization, and single-use consumables for patient safety.",
    icon: ShieldCheck,
  },
  {
    title: "Dental & Aesthetic Care",
    description:
      "Preventive, restorative, and cosmetic dental services alongside skin and hair aesthetic treatments.",
    icon: Sparkles,
  },
  {
    title: "Transparent Guidance",
    description:
      "Clear explanations of treatment options and fee guidance shared before any procedure begins.",
    icon: Wallet,
  },
  {
    title: "Attentive Follow-Up",
    description:
      "Prompt email acknowledgements, appointment confirmation updates, and post-visit care guidance.",
    icon: HeartHandshake,
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Page Hero */}
      <section className="bg-gradient-to-b from-teal-50/80 to-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center rounded-full bg-teal-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-900">
                {CLINIC.alternateName}
              </p>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                About {CLINIC.name}
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
                At {CLINIC.name}, we focus on personalized dental and aesthetic
                care built around patient comfort, clear communication, and
                thoughtful treatment planning.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800"
                >
                  Book Appointment
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Explore Treatments
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-teal-100 bg-white p-4 shadow-lg">
                <Image
                  src="/images/clinic-care.svg"
                  alt="GenClinic Dental and Aesthetic Clinic care"
                  className="h-auto w-full rounded-2xl"
                  width={600}
                  height={400}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clinic Values */}
      <section className="bg-slate-50/80 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Commitment"
            title="How We Care for Every Patient"
            description="Designed around clinical hygiene, comfort, and clear communication."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
                >
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700"
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-slate-900">
                    {val.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Accessible Care */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-teal-200 bg-teal-50/60 p-8 sm:p-12">
            <div className="flex items-center gap-2 text-teal-800">
              <HeartHandshake className="h-6 w-6" aria-hidden="true" />
              <span className="text-sm font-bold uppercase tracking-wider">
                Patient Support
              </span>
            </div>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {CLINIC.communitySupport.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              {CLINIC.communitySupport.summary}
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {CLINIC.communitySupport.groups.map((group) => (
                <li
                  key={group}
                  className="flex items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-2xs"
                >
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>{group}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}
