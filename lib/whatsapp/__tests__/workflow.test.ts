import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  authorizeLiveRecipient,
  enqueueWhatsAppNotification,
} from "../provider";
import { buildMinimalAppointmentConfirmedMessage } from "../templates";

type MockBooking = {
  id: string;
  phone: string;
  whatsapp_number: string | null;
  whatsapp_consent: boolean;
  whatsapp_verified_at: string | null;
  whatsapp_verified_phone: string | null;
  status: string;
};

function createMockSupabase(options: {
  booking?: MockBooking | null;
  optedOut?: boolean;
}) {
  const insertedJobs: Record<string, unknown>[] = [];
  const insertedMessages: Record<string, unknown>[] = [];

  const client = {
    from(table: string) {
      if (table === "bookings") {
        return {
          select() {
            return this;
          },
          eq() {
            return this;
          },
          neq() {
            return this;
          },
          or() {
            return this;
          },
          order() {
            return this;
          },
          limit() {
            return this;
          },
          update() {
            return {
              async eq() {
                return { data: null, error: null };
              },
            };
          },
          async maybeSingle() {
            return { data: options.booking ?? null, error: null };
          },
        };
      }

      if (table === "whatsapp_conversations") {
        return {
          select() {
            return this;
          },
          eq() {
            return this;
          },
          async upsert() {
            return { data: null, error: null };
          },
          async maybeSingle() {
            return {
              data: options.optedOut ? { opted_out: true } : { opted_out: false },
              error: null,
            };
          },
        };
      }

      if (table === "notification_jobs") {
        return {
          upsert(row: Record<string, unknown>) {
            insertedJobs.push(row);
            return {
              select() {
                return {
                  async maybeSingle() {
                    return { data: { id: "job-1", ...row }, error: null };
                  },
                };
              },
            };
          },
        };
      }

      if (table === "whatsapp_messages") {
        return {
          async insert(row: Record<string, unknown>) {
            insertedMessages.push(row);
            return { data: row, error: null };
          },
        };
      }

      return {
        select() {
          return this;
        },
        eq() {
          return this;
        },
        async maybeSingle() {
          return { data: null, error: null };
        },
      };
    },
  };

  return { client: client as never, insertedJobs, insertedMessages };
}

describe("WhatsApp workflow authorization & minimal message protection", () => {
  it("authorizes unverified consented recipient for APPOINTMENT_CONFIRMED on exact confirmed booking", async () => {
    const { client } = createMockSupabase({
      booking: {
        id: "booking-1",
        phone: "+919876543210",
        whatsapp_number: "+919876543210",
        whatsapp_consent: true,
        whatsapp_verified_at: null,
        whatsapp_verified_phone: null,
        status: "confirmed",
      },
    });

    const res = await authorizeLiveRecipient(client, {
      phone: "919876543210",
      bookingId: "booking-1",
      eventType: "APPOINTMENT_CONFIRMED",
      modeOverride: "production",
    });

    assert.equal(res.allowed, true);
    assert.equal(res.isVerified, false);
    assert.equal(res.resolvedBookingId, "booking-1");
  });

  it("blocks unverified consented recipient for sensitive event types", async () => {
    const { client } = createMockSupabase({
      booking: {
        id: "booking-1",
        phone: "+919876543210",
        whatsapp_number: "+919876543210",
        whatsapp_consent: true,
        whatsapp_verified_at: null,
        whatsapp_verified_phone: null,
        status: "confirmed",
      },
    });

    const res = await authorizeLiveRecipient(client, {
      phone: "919876543210",
      bookingId: "booking-1",
      eventType: "APPOINTMENT_RESCHEDULED",
      modeOverride: "production",
    });

    assert.equal(res.allowed, false);
  });

  it("rejects missing consent", async () => {
    const { client } = createMockSupabase({
      booking: {
        id: "booking-2",
        phone: "+919876543210",
        whatsapp_number: "+919876543210",
        whatsapp_consent: false,
        whatsapp_verified_at: null,
        whatsapp_verified_phone: null,
        status: "confirmed",
      },
    });

    const res = await authorizeLiveRecipient(client, {
      phone: "919876543210",
      bookingId: "booking-2",
      eventType: "APPOINTMENT_CONFIRMED",
      modeOverride: "production",
    });

    assert.equal(res.allowed, false);
  });

  it("rejects recipient phone mismatch", async () => {
    const { client } = createMockSupabase({
      booking: {
        id: "booking-3",
        phone: "+919876543210",
        whatsapp_number: "+919876543210",
        whatsapp_consent: true,
        whatsapp_verified_at: "2026-12-28T10:00:00.000Z",
        whatsapp_verified_phone: "919876543210",
        status: "confirmed",
      },
    });

    const res = await authorizeLiveRecipient(client, {
      phone: "919999999999",
      bookingId: "booking-3",
      eventType: "APPOINTMENT_CONFIRMED",
      modeOverride: "production",
    });

    assert.equal(res.allowed, false);
  });

  it("rejects invalid phone numbers", async () => {
    const { client } = createMockSupabase({});
    const res = await authorizeLiveRecipient(client, {
      phone: "123",
      bookingId: "booking-1",
      eventType: "APPOINTMENT_CONFIRMED",
      modeOverride: "production",
    });

    assert.equal(res.allowed, false);
  });

  it("preserves APPOINTMENT_CANCELLED for verified recipients on cancelled bookings", async () => {
    const { client } = createMockSupabase({
      booking: {
        id: "booking-4",
        phone: "+919876543210",
        whatsapp_number: "+919876543210",
        whatsapp_consent: true,
        whatsapp_verified_at: "2026-12-28T10:00:00.000Z",
        whatsapp_verified_phone: "919876543210",
        status: "cancelled",
      },
    });

    const cancelRes = await authorizeLiveRecipient(client, {
      phone: "919876543210",
      bookingId: "booking-4",
      eventType: "APPOINTMENT_CANCELLED",
      modeOverride: "production",
    });
    assert.equal(cancelRes.allowed, true);

    const confirmRes = await authorizeLiveRecipient(client, {
      phone: "919876543210",
      bookingId: "booking-4",
      eventType: "APPOINTMENT_CONFIRMED",
      modeOverride: "production",
    });
    assert.equal(confirmRes.allowed, false);
  });

  it("enforces minimal non-sensitive message content when enqueueing for unverified recipient", async () => {
    const prevProvider = process.env.WHATSAPP_PROVIDER;
    const prevLive = process.env.WHATSAPP_LIVE_ENABLED;
    const prevMode = process.env.WHATSAPP_RECIPIENT_MODE;
    process.env.WHATSAPP_PROVIDER = "whatsmeow";
    process.env.WHATSAPP_LIVE_ENABLED = "true";
    process.env.WHATSAPP_RECIPIENT_MODE = "production";

    try {
      const { client, insertedJobs } = createMockSupabase({
        booking: {
          id: "booking-5",
          phone: "+919876543210",
          whatsapp_number: "+919876543210",
          whatsapp_consent: true,
          whatsapp_verified_at: null,
          whatsapp_verified_phone: null,
          status: "confirmed",
        },
      });

      const res = await enqueueWhatsAppNotification(client, {
        eventType: "APPOINTMENT_CONFIRMED",
        idempotencyKey: "confirmed:booking-5:2026-12-30:Morning",
        bookingId: "booking-5",
        recipientPhone: "919876543210",
        recipientName: "Sensitive Patient Name",
        messageBody: "Hello Sensitive Patient Name, your Root Canal is on 2026-12-30",
      });

      assert.equal(res.status, "queued");
      assert.equal(insertedJobs.length, 1);
      assert.equal(insertedJobs[0].recipient_name, null);
      assert.equal(
        insertedJobs[0].message_body,
        buildMinimalAppointmentConfirmedMessage({})
      );
      assert.equal(
        String(insertedJobs[0].message_body).includes("Sensitive Patient Name"),
        false
      );
    } finally {
      process.env.WHATSAPP_PROVIDER = prevProvider;
      process.env.WHATSAPP_LIVE_ENABLED = prevLive;
      process.env.WHATSAPP_RECIPIENT_MODE = prevMode;
    }
  });
});
