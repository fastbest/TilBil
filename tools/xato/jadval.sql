-- TilBil: xato xabarlari jadvali. Supabase > SQL Editor ga joylab, Run bosiladi.
create table public.tilbil_xato (
  id uuid primary key,
  kelgan timestamptz not null default now(),
  versiya text not null default '' check (char_length(versiya) <= 40),
  xabarlar jsonb not null check (jsonb_typeof(xabarlar) = 'array' and jsonb_array_length(xabarlar) between 1 and 200 and octet_length(xabarlar::text) <= 200000)
);
alter table public.tilbil_xato enable row level security;
revoke all on public.tilbil_xato from anon, authenticated;
grant insert (id, versiya, xabarlar) on public.tilbil_xato to anon;   -- ilova faqat yoza oladi, oʻqiy olmaydi
create policy "ilova yozadi" on public.tilbil_xato for insert to anon with check (true);
-- soxta xabarlar toʻlqinidan himoya: kuniga koʻpi bilan 3000 ta yuborish
create function public.tilbil_xato_chegara() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.tilbil_xato where kelgan > now() - interval '1 day') >= 3000 then raise exception 'chegara'; end if;
  return new;
end $$;
revoke all on function public.tilbil_xato_chegara() from public, anon, authenticated;
create trigger tilbil_xato_chegara before insert on public.tilbil_xato for each row execute function public.tilbil_xato_chegara();
create index on public.tilbil_xato (kelgan);
-- Oʻqish uchun qulay koʻrinish: har bir xabar alohida qator (faqat Supabase panelida koʻrinadi)
create view public.tilbil_xato_royxat with (security_invoker = true) as
select x.kelgan, x.versiya, e->>'kun' kun, e->>'kurs' kurs, e->>'til' til, e->>'id' soz_id, e->>'tur' muammo, e->>'asl' asl, e->>'tarjima' tarjima, e->>'izoh' izoh
from public.tilbil_xato x, jsonb_array_elements(x.xabarlar) e;
revoke all on public.tilbil_xato_royxat from anon, authenticated;
