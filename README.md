# GenClinic

GenClinic is a dental and aesthetic clinic website with appointment requests, an admin dashboard, and email automation. It uses Next.js, TypeScript, Tailwind CSS, Supabase, and Google Apps Script.

Development has reached the email automation stage. Real delivery depends on the deployed configuration and must be tested end to end: a successful deployment or saved booking alone does not prove an email arrived.

## Features

- Responsive pages for services, pricing, testimonials, FAQs, and contact information.
- Appointment and contact forms with server-side validation, rate limiting, and a honeypot field.
- Supabase storage for bookings, linked leads, and contact messages.
- An authenticated dashboard for managing bookings, leads, and messages.
- Google Apps Script notifications for the clinic and, when an email address is supplied, patient acknowledgements. Appointment requests remain pending until confirmed.
- A follow-up digest function that can be scheduled through Apps Script.
- Simulated email mode and optional developer test-inbox routing.

## Email workflow

The booking or contact API validates and saves the request in Supabase, then calls the server-side email dispatcher. In live mode, the dispatcher sends it to a Google Apps Script web app, which checks a shared secret before sending notifications. The app records an email delivery status. A booking can be saved even when email fails, so check delivery separately.

Set `EMAIL_MODE` explicitly:

- `mock` simulates email without sending to the patient or clinic. With `DEMO_EMAIL_SEND_ENABLED=true`, a valid `DEMO_TEST_EMAIL`, and Apps Script credentials, it attempts to route test email to that inbox.
- `live` sends through the configured Apps Script web app; its URL and shared secret are required.

If `EMAIL_MODE` is missing or unrecognized, the current dispatcher selects live mode when both Apps Script settings exist, and mock mode otherwise. Explicit configuration avoids surprises.

## Local setup

1. Install dependencies and create a local environment file:

   ```bash
   npm install
   cp .env.example .env.local
   ```

   In PowerShell, use `Copy-Item .env.example .env.local`.

2. Configure Supabase in `.env.local`. For local testing, set `EMAIL_MODE=mock` and `DEMO_EMAIL_SEND_ENABLED=false`.
3. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

Never commit `.env.local` or credentials. The example environment file retains historical WhatsApp settings; they are not required by the current email workflow.

## Database and admin setup

Create a Supabase project and run the migrations in order in the Supabase SQL editor:

1. [Base schema](./supabase/migrations/20261129_001_phase2_schema.sql) — tables, indexes, triggers, and row-level security.
2. [Email automation](./supabase/migrations/20261129_002_phase3_email_automation.sql) — email tracking fields.
3. [Phase 4 historical migration](./supabase/migrations/20261201_003_phase4_whatsapp_automation.sql).
4. [Phase 4.1 historical migration](./supabase/migrations/20261201_004_phase4_1_whatsapp_demo_mode.sql).

The last two migrations also supply booking confirmation and email simulation fields used by the current app. Do not skip them in a fresh database without replacing those dependencies. Existing data is not removed by this documentation update.

Create an admin user in Supabase Authentication, then sign in at `/admin/login`. The protected dashboard contains bookings, leads, and contact messages.

## Environment variables

Set these in `.env.local` or the appropriate Vercel environment. Keep server-only values private.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public website URL used for metadata and links. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for database operations. |
| `SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key used for authentication. |
| `EMAIL_MODE` | Explicitly select `mock` or `live`. |
| `APPS_SCRIPT_WEB_APP_URL` | Server-only Apps Script web app URL ending in `/exec`. |
| `APPS_SCRIPT_SHARED_SECRET` | Server-only secret matching the Apps Script property exactly. |
| `ADMIN_DASHBOARD_URL` | Admin dashboard link included in notifications. |
| `DEMO_EMAIL_SEND_ENABLED`, `DEMO_TEST_EMAIL` | Optional test-inbox routing in mock mode. |

Production and Preview can have different values in Vercel. A variable change requires a new deployment to take effect.

## Google Apps Script setup

1. Create or open the intended Apps Script project. The repository contains [apps-script/Code.gs](./apps-script/Code.gs) and a root [Code.gs](./Code.gs) copy. Check the version already deployed before replacing an existing script.
2. In **Project Settings → Script Properties**, configure `APPS_SCRIPT_SHARED_SECRET` and `CLINIC_OWNER_EMAIL`. The follow-up digest also needs `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`), and `ADMIN_DASHBOARD_URL` as appropriate.
3. Deploy the intended version as a web app, authorize the required Google services, and set its `/exec` URL in Vercel. The Apps Script property and Vercel's Production shared secret must match. Never publish their values in GitHub, chat, or screenshots.
4. For the follow-up digest, add a time-driven trigger for `sendDailyFollowUpDigest`, checking the project time zone and trigger schedule.
5. When script code changes, update the web app deployment to the intended version; saving editor code alone does not update a versioned deployment.

## Deploying to Vercel

Connect Vercel to the intended repository and production branch, configure Production variables, and deploy. A fork is a separate repository: changes pushed to the original do not automatically update the fork. Sync or merge the original branch into the fork before expecting a Git-triggered deployment from it. A redeploy rebuilds the selected deployment's source, so check its **Source** commit as well as its status.

## Testing and troubleshooting

1. Submit a test booking using an inbox you control. Confirm that it appears in the admin dashboard and remains pending until confirmed.
2. Check the admin inbox and test patient inbox, including spam. An acknowledgement is not an appointment confirmation.
3. Check `email_delivery_status` and, when applicable, `acknowledgement_email_sent_at` in Supabase. `simulated`, `skipped`, and `failed` do not mean real delivery; even `sent` should be verified in both inboxes.
4. If delivery fails, inspect Vercel runtime logs for `/api/booking` or `/api/contact` and Apps Script **Executions**. An `Invalid shared secret` error means the deployed app's secret does not match the property expected by the web app, or that property is missing. Verify the intended script deployment and update the Production value privately, then redeploy Vercel.
5. If the admin email is missing, check the deployed script's recipient configuration and authorization. If the patient email is missing, verify the supplied address and inspect the script execution. Use test data rather than real patient information when troubleshooting.

## Development checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Historical migration names and sample settings still mention WhatsApp; they do not indicate an active WhatsApp automation workflow in the current application.
