# Daily-practice reminders: setup

These steps turn on the reminder sender for Hub 2 (`sqafoiohncxdamlwgatn`). Run them in order.

## 1. Run the migration

Paste `drizzle/migrations/0008_push_reminders.sql` into the Hub 2 SQL Editor and run it.

## 2. Create the VAPID key pair (once)

On your computer:

```bash
npx web-push generate-vapid-keys
```

Keep the output private. You'll paste the public key into Vercel and the private key into Supabase.

## 3. Set the public key for the website

In Vercel, for the `covenantcompazz` project, add this environment variable to Production and Preview, then redeploy:

- `VITE_VAPID_PUBLIC_KEY` = the public key from step 2

## 4. Set the function secrets in Supabase

Use a long random string for `CRON_SECRET`, for example the output of `openssl rand -hex 32`. Use the same value in step 6.

```bash
supabase secrets set --project-ref sqafoiohncxdamlwgatn \
  VAPID_PUBLIC_KEY="<public key>" \
  VAPID_PRIVATE_KEY="<private key>" \
  VAPID_SUBJECT="mailto:<your admin email>" \
  CRON_SECRET="<random string>"
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to functions automatically.

## 5. Deploy the function

```bash
supabase functions deploy send-reminders --project-ref sqafoiohncxdamlwgatn --no-verify-jwt
```

`--no-verify-jwt` lets the scheduler call it. The function still refuses any request without the `CRON_SECRET`.

## 6. Store the shared secret in Vault

In the Hub 2 SQL Editor, using the same value as `CRON_SECRET`:

```sql
select vault.create_secret('<random string>', 'reminder_cron_secret');
```

## 7. Schedule the sender

Paste `supabase/setup/schedule-reminders.sql` into the SQL Editor and run it. Check it with:

```sql
select jobname, schedule, active from cron.job where jobname = 'send-practice-reminders';
```

## Checking it works

- Turn reminders on for a device on `/practice`, set the time a few minutes ahead, and wait.
- Each run returns a JSON summary (`due`, `sent`, `skippedCheckedIn`, `removed`, `failed`). Check the function logs in the Supabase dashboard.
