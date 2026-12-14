import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingDetailClient } from "@/components/admin/BookingDetailClient";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { BookingRecord } from "@/lib/types/database";
import { isValidUuid } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Booking Details",
};

export const dynamic = "force-dynamic";

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    notFound();
  }

  const supabase = createServerSupabaseClient();
  const { data: booking, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !booking) {
    notFound();
  }

  return <BookingDetailClient initialBooking={booking as BookingRecord} />;
}
