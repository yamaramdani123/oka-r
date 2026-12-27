-- ============================================================================
-- Oka R Personal Branding — Remove SMTP notification columns
-- Run after 0001/0002 on databases created before SMTP was removed.
-- ============================================================================

drop policy if exists "contact_messages_public_insert" on public.contact_messages;
create policy "contact_messages_public_insert" on public.contact_messages
  for insert to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 120
    and char_length(trim(email)) between 3 and 254
    and char_length(trim(message)) between 10 and 5000
    and status = 'unread'
  );

alter table public.contact_messages
  drop column if exists email_sent,
  drop column if exists email_error;
