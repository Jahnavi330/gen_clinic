"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  Save,
  UserCheck,
  UserX,
  XCircle,
} from "lucide-react";
import {
  BOOKING_STATUSES,
  type BookingRecord,
  type BookingStatus,
} from "@/lib/types/database";
import { BOOKING_TIME_SLOTS } from "@/lib/validation";
import {
  formatAdminDate,
  formatShortDate,
  PatientContactButtons,
} from "./ContactActions";
import { StatusBadge, formatLabel } from "./StatusBadge";

export function BookingDetailClient({
  initialBooking,
}: {
  initialBooking: BookingRecord;
}) {
  const [booking, setBooking] = useState<BookingRecord>(initialBooking);
  const [editStatus, setEditStatus] = useState<BookingStatus>(
    initialBooking.status
  );
  const [editNotes, setEditNotes] = useState(initialBooking.admin_notes ?? "");
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState(
    initialBooking.preferred_date
  );
  const [rescheduleTime, setRescheduleTime] = useState(
    initialBooking.preferred_time
  );

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "warning" | "error";
    text: string;
  } | null>(null);

  const refreshDetail = async () => {
    setBusyAction("refresh");
    try {
      const res = await fetch(`/api/admin/bookings/${booking.id}`);
      const json = (await res.json()) as {
        success?: boolean;
        data?: BookingRecord;
      };
      if (res.ok && json.success && json.data) {
        setBooking(json.data);
        setEditStatus(json.data.status);
        setEditNotes(json.data.admin_notes ?? "");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmBooking = async () => {
    setBusyAction("confirm");
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/bookings/${booking.id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ admin_notes: editNotes }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        data?: BookingRecord;
        message?: string;
      };

      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.message || "Unable to confirm booking.");
      }

      setBooking(json.data);
      setEditStatus(json.data.status);
      setFeedback({
        type: "success",
        text: "Booking confirmed successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Unable to confirm booking.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePatchBooking = async (
    payload: {
      status?: BookingStatus;
      admin_notes?: string;
      preferred_date?: string;
      preferred_time?: string;
    },
    successText: string,
    actionKey: string
  ) => {
    setBusyAction(actionKey);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        success?: boolean;
        data?: BookingRecord;
        message?: string;
      };

      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.message || "Unable to update booking.");
      }

      setBooking(json.data);
      setEditStatus(json.data.status);
      setEditNotes(json.data.admin_notes ?? "");
      setRescheduleDate(json.data.preferred_date);
      setRescheduleTime(json.data.preferred_time);
      setRescheduleOpen(false);
      setFeedback({ type: "success", text: successText });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Unable to update booking.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Bookings</span>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              {booking.full_name}
            </h1>
            <p className="text-xs text-slate-500">
              Requested {formatAdminDate(booking.created_at)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={booking.status} />
          <button
            type="button"
            onClick={() => void refreshDetail()}
            disabled={busyAction !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                busyAction === "refresh" ? "animate-spin" : ""
              }`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : feedback.type === "warning"
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Action Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
          Booking Actions
        </h2>

        <div className="flex flex-wrap gap-2.5">
          {booking.status !== "confirmed" && (
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleConfirmBooking()}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {busyAction === "confirm" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Confirm Booking</span>
            </button>
          )}

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => setRescheduleOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-3.5 py-2.5 text-sm font-semibold text-purple-800 hover:bg-purple-100 disabled:opacity-60"
          >
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
            <span>Reschedule Booking</span>
          </button>

          {booking.status !== "completed" && (
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() =>
                void handlePatchBooking(
                  { status: "completed" },
                  "Booking marked as completed.",
                  "completed"
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-100 disabled:opacity-60"
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              <span>Mark Completed</span>
            </button>
          )}

          {booking.status !== "no_show" && (
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() =>
                void handlePatchBooking(
                  { status: "no_show" },
                  "Booking marked as no-show.",
                  "no_show"
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
            >
              <UserX className="h-4 w-4" aria-hidden="true" />
              <span>Mark No-Show</span>
            </button>
          )}

          {booking.status !== "cancelled" && (
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => {
                if (
                  window.confirm(
                    `Cancel appointment request for ${booking.full_name}?`
                  )
                ) {
                  void handlePatchBooking(
                    { status: "cancelled" },
                    "Booking cancelled.",
                    "cancelled"
                  );
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              <span>Cancel Booking</span>
            </button>
          )}
        </div>

        {/* Inline Reschedule Panel */}
        {rescheduleOpen && (
          <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wide text-purple-900">
              Select New Appointment Slot
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reschedule-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  New Preferred Date
                </label>
                <input
                  id="reschedule-date"
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="reschedule-time"
                  className="block text-xs font-semibold text-slate-700"
                >
                  New Preferred Time Slot
                </label>
                <select
                  id="reschedule-time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {BOOKING_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() =>
                  void handlePatchBooking(
                    {
                      status: "rescheduled",
                      preferred_date: rescheduleDate,
                      preferred_time: rescheduleTime,
                    },
                    "Booking rescheduled.",
                    "reschedule"
                  )
                }
                className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
              >
                Save New Slot
              </button>
              <button
                type="button"
                onClick={() => setRescheduleOpen(false)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Details + Notes */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Patient &amp; Appointment Details
            </h2>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {booking.phone}
                </p>
                {booking.email && (
                  <p className="text-xs text-slate-600">{booking.email}</p>
                )}
              </div>
              <PatientContactButtons phone={booking.phone} />
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Service
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {booking.service_needed}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Preferred Date
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {formatShortDate(booking.preferred_date)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Preferred Time
                </dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {booking.preferred_time}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Confirmed At
                </dt>
                <dd className="mt-1 text-xs font-medium text-slate-800">
                  {booking.confirmed_at
                    ? formatAdminDate(booking.confirmed_at)
                    : "Not yet confirmed"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Confirmed By
                </dt>
                <dd className="mt-1 truncate text-xs font-medium text-slate-800">
                  {booking.confirmed_by || "—"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Email Automation Status
                </dt>
                <dd className="mt-1 flex items-center gap-2 text-xs font-medium text-slate-800">
                  <Mail className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <StatusBadge status={booking.email_delivery_status || "pending"} />
                  {booking.acknowledgement_email_sent_at && (
                    <span className="text-slate-500">
                      Sent {formatAdminDate(booking.acknowledgement_email_sent_at)}
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            {booking.message && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Patient Notes
                </p>
                <p className="mt-1 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                  {booking.message}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Manual Status & Admin Notes Editor */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Admin Notes &amp; Status
            </h2>
            <div>
              <label
                htmlFor="detail-booking-status"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Status
              </label>
              <select
                id="detail-booking-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {formatLabel(s)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="detail-admin-notes"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
              >
                Admin Notes
              </label>
              <textarea
                id="detail-admin-notes"
                rows={5}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Confirmed slot details, assigned doctor, or rescheduling notes..."
                className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() =>
                void handlePatchBooking(
                  { status: editStatus, admin_notes: editNotes },
                  "Booking notes and status saved.",
                  "save_notes"
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {busyAction === "save_notes" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
