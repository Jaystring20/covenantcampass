-- Schedules the daily-practice reminder sender every 15 minutes.
-- Run once in the Hub 2 SQL Editor AFTER:
--   1. migration 0008 has run,
--   2. the send-reminders function is deployed,
--   3. the vault secret 'reminder_cron_secret' exists (see supabase/setup/REMINDERS.md).
-- The shared secret is read from Vault at run time, so it never appears in this file.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Replace any earlier version of this job, then schedule it.
select cron.unschedule(jobid) from cron.job where jobname = 'send-practice-reminders';

select cron.schedule(
  'send-practice-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://sqafoiohncxdamlwgatn.supabase.co/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'reminder_cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
