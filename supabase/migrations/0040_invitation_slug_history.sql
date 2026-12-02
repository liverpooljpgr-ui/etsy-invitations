-- When the host's name changes and the invitation is published again, its guest link is renewed from the new name ("christmas-with-dolly-parton"
-- -> "christmas-with-the-martins"). The old address is kept here, so every link already sent keeps opening the invitation (it goes to the new address).
create table if not exists public.invitation_slug_history (
  old_slug      text primary key,
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  created_at    timestamptz not null default now()
);
create index if not exists invitation_slug_history_invitation on public.invitation_slug_history (invitation_id);
-- only the server (service role) reads and writes it: no policies, nobody else gets in
alter table public.invitation_slug_history enable row level security;
