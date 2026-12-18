-- Patient-initiated WhatsApp consent verification (zero-cost click-to-chat)
alter table public.bookings
  add column if not exists whatsapp_verification_code text null,
  add column if not exists whatsapp_verification_expires_at timestamptz null,
  add column if not exists whatsapp_verified_at timestamptz null,
  add column if not exists whatsapp_verified_phone text null;

create unique index if not exists idx_bookings_whatsapp_verification_code
  on public.bookings (whatsapp_verification_code)
  where whatsapp_verification_code is not null;
