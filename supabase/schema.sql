-- NkemboSaúde: executar uma vez no SQL Editor do Supabase (projeto novo).

-- Perfis: uma conta (titular/cuidador) gere várias pessoas
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  relation text not null default 'Titular',
  birth_date date,
  blood_type text not null default '',
  allergies text not null default '',
  conditions text not null default '',
  contact_name text not null default '',
  contact_phone text not null default '',
  is_elderly boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  dose_time time not null,
  stock integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now()
);

-- Uma linha por dose confirmada por dia: no dia seguinte volta a "pendente"
create table public.medication_intakes (
  medication_id uuid not null references public.medications(id) on delete cascade,
  taken_on date not null,
  stock_deducted boolean not null,
  taken_at timestamptz not null default now(),
  primary key (medication_id, taken_on)
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  type text not null check (type in ('Receita', 'Exame')),
  doctor text not null default '',
  doc_date date not null default current_date,
  storage_path text not null unique,
  created_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  location text not null default '',
  scheduled_on date not null,
  created_at timestamptz not null default now()
);

create index on public.profiles (owner_id);
create index on public.medications (profile_id);
create index on public.documents (profile_id);
create index on public.appointments (profile_id);

-- Segurança: cada conta só acede aos seus próprios dados
alter table public.profiles enable row level security;
alter table public.medications enable row level security;
alter table public.medication_intakes enable row level security;
alter table public.documents enable row level security;
alter table public.appointments enable row level security;

create policy "own profiles" on public.profiles for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "own medications" on public.medications for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = (select auth.uid())));

-- A subconsulta a medications respeita a RLS acima
create policy "own intakes" on public.medication_intakes for all to authenticated
  using (exists (select 1 from public.medications m where m.id = medication_id))
  with check (exists (select 1 from public.medications m where m.id = medication_id));

create policy "own documents" on public.documents for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = (select auth.uid())))
  with check (
    exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = (select auth.uid()))
    and split_part(storage_path, '/', 1) = (select auth.uid())::text
  );

create policy "own appointments" on public.appointments for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.profiles p where p.id = profile_id and p.owner_id = (select auth.uid())));

revoke all on public.profiles, public.medications, public.medication_intakes,
  public.documents, public.appointments from anon;
grant select, insert, update, delete on public.profiles, public.medications,
  public.medication_intakes, public.documents, public.appointments to authenticated;

-- Confirmar / anular dose numa única transação (evita stock errado com cliques repetidos)
create function public.set_intake(p_medication_id uuid, p_date date, p_taken boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_stock integer;
  v_deducted boolean;
begin
  select stock into v_stock from public.medications where id = p_medication_id for update;
  if not found then
    raise exception 'Medicamento não encontrado';
  end if;

  if p_taken then
    insert into public.medication_intakes (medication_id, taken_on, stock_deducted)
    values (p_medication_id, p_date, v_stock > 0)
    on conflict do nothing;
    if found and v_stock > 0 then
      update public.medications set stock = stock - 1 where id = p_medication_id;
    end if;
  else
    delete from public.medication_intakes
    where medication_id = p_medication_id and taken_on = p_date
    returning stock_deducted into v_deducted;
    if v_deducted then
      update public.medications set stock = stock + 1 where id = p_medication_id;
    end if;
  end if;
end;
$$;

revoke execute on function public.set_intake(uuid, date, boolean) from public, anon;
grant execute on function public.set_intake(uuid, date, boolean) to authenticated;

-- Arquivo clínico: bucket privado, ficheiros em {user_id}/{profile_id}/ficheiro
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('clinical-documents', 'clinical-documents', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);

create policy "read own files" on storage.objects for select to authenticated
  using (bucket_id = 'clinical-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "upload own files" on storage.objects for insert to authenticated
  with check (bucket_id = 'clinical-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own files" on storage.objects for delete to authenticated
  using (bucket_id = 'clinical-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
