import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Phone } from "lucide-react";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = {
  title: "Appointment Request Received",
  description:
    "Thank you for requesting an appointment with GenClinic Dental & Aesthetic Clinic.",
  robots: {
    index: false,
    follow: true,
  },
};

type ThankYouPageProps = {
  searchParams?: Promise<{
    emailStatus?: string | string[];
  }>;
};

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const rawEmailStatus = resolvedParams?.emailStatus;
  const emailStatus = Array.isArray(rawEmailStatus)
    ? rawEmailStatus[0]
    : rawEmailStatus;

  const isEmailSent = emailStatus === "sent";
  const isEmailFailedOrSkipped =
    emailStatus === "failed" || emailStatus === "skipped";

  return (
    <section className="bg-gradient-to-b from-teal-50/80 to-white py-20 sm:py-28">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-teal-200 bg-white p-8 text-center shadow-lg sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700 ring-8 ring-teal-50/60">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Appointment request received.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Thank you for choosing {CLINIC.name}. Your appointment request is{" "}
            <strong>pending until confirmed by the clinic</strong>.{" "}
            {isEmailSent
              ? "If you provided an email address, an acknowledgement has been sent to your inbox, and our team will follow up shortly to confirm your slot."
              : isEmailFailedOrSkipped
                ? "Your request has been saved, though we could not send an email acknowledgement right now. Our team will follow up with you shortly by phone to confirm your slot."
                : "Our team has received your request and will follow up shortly to confirm your slot."}
          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-800">{CLINIC.name}</p>
            <p className="mt-1">{CLINIC.hours.summary}</p>
            <p className="mt-1">
              <a
                href={CLINIC.phoneHref}
                className="font-medium text-teal-800 hover:underline"
              >
                {CLINIC.phone}
              </a>{" "}
              •{" "}
              <a
                href={CLINIC.emailHref}
                className="font-medium text-teal-800 hover:underline"
              >
                {CLINIC.email}
              </a>
            </p>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={CLINIC.phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call {CLINIC.phone}</span>
            </a>

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
