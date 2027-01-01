-- migrations/000_schema.sql — הסכימה החיה של הנהלה גשמית
-- בפרויקט המשותף עם הנהלה רוחנית, שכר לימוד ויומן העבודה; טבלאות sh_ ופונקציותיהן — בקובץ הסכימה של הנהלה רוחנית.

create table if not exists public.hg_donors (
  client_id text not null,
  name text not null,
  phone text,
  notes text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  role text,
  birth_date date,
  affiliations text[] not null default '{}'::text[],
  ambassador text,
  starred boolean not null default false,
  is_general boolean not null default false,
  -- מסך התצוגה — כרטיס VIP ששוחרר ל«לזכות השותפים»; ברירת המחדל — מושהה
  screen_on boolean not null default false,
  constraint hg_donors_pkey PRIMARY KEY (client_id),
  constraint hg_donors_name_req CHECK ((COALESCE(deleted, false) OR (name <> ''::text)))
);

create table if not exists public.hg_lookups (
  client_id text not null,
  kind text not null,
  label text not null,
  sort integer default 0,
  created_at timestamp with time zone default now(),
  updated_at bigint not null,
  deleted boolean default false,
  deleted_at timestamp with time zone,
  deleted_by text,
  constraint hg_lookups_pkey PRIMARY KEY (client_id),
  constraint hg_lookups_label_req CHECK ((COALESCE(deleted, false) OR (label <> ''::text)))
);

create table if not exists public.hg_notes (
  client_id text not null,
  title text not null default ''::text,
  color text,
  body text not null default ''::text,
  sort integer not null default 0,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  constraint hg_notes_pkey PRIMARY KEY (client_id)
);

create table if not exists public.hg_plan_items (
  client_id text not null,
  donor_client_id text not null,
  plan_month text not null,
  kind text not null default 'גבייה'::text,
  expected numeric(14,2),
  ambassador text,
  care_date date,
  note text,
  irrelevant boolean not null default false,
  sort integer not null default 0,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  section text,
  constraint hg_plan_items_pkey PRIMARY KEY (client_id),
  constraint hg_plan_items_donor_fk FOREIGN KEY (donor_client_id) REFERENCES hg_donors(client_id) ON DELETE RESTRICT,
  constraint hg_plan_items_kind_check CHECK ((kind = ANY (ARRAY['גבייה'::text, 'התרמה'::text]))),
  constraint hg_plan_items_plan_month_check CHECK ((plan_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'::text))
);

create table if not exists public.hg_pledges (
  client_id text not null,
  donor_client_id text not null,
  amount numeric(14,2) not null default 0,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  section text,
  pledge_type text,
  detail text,
  ambassador text,
  constraint hg_pledges_pkey PRIMARY KEY (client_id),
  constraint hg_pledges_donor_fk FOREIGN KEY (donor_client_id) REFERENCES hg_donors(client_id) ON DELETE RESTRICT,
  constraint hg_pledges_amb_req CHECK ((deleted OR ((ambassador IS NOT NULL) AND (ambassador <> ''::text)))),
  constraint hg_pledges_amount_check CHECK (((amount IS NULL) OR (amount >= (0)::numeric))),
  constraint hg_pledges_section_req CHECK ((deleted OR ((section IS NOT NULL) AND (section <> ''::text)))),
  constraint hg_pledges_type_req CHECK ((deleted OR ((pledge_type IS NOT NULL) AND (pledge_type <> ''::text))))
);

create table if not exists public.hg_settings (
  key text not null,
  value text,
  updated_at bigint not null,
  client_id text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  deleted_by text,
  constraint hg_settings_pkey PRIMARY KEY (key),
  constraint hg_settings_value_json CHECK (((value IS NULL) OR ((value)::jsonb IS NOT NULL)))
);

create table if not exists public.hg_tasks (
  client_id text not null,
  title text not null,
  stage text not null default 'בעבודה'::text,
  assignee text,
  domain text,
  due_date date,
  due_time text,
  repeat jsonb,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  note text,
  sort integer not null default 0,
  starred boolean not null default false,
  subtasks jsonb not null default '[]'::jsonb,
  constraint hg_tasks_pkey PRIMARY KEY (client_id),
  constraint hg_tasks_stage_check CHECK ((stage = ANY (ARRAY['בעבודה'::text, 'הושלם'::text, 'לא רלוונטי'::text]))),
  constraint hg_tasks_title_req CHECK ((COALESCE(deleted, false) OR (title <> ''::text)))
);

create table if not exists public.hg_txns (
  client_id text not null,
  donor_client_id text not null,
  pledge_client_id text not null,
  amount numeric(14,2) not null default 0,
  txn_date date,
  note text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  method text,
  txn_month text,
  installments integer,
  parts jsonb,
  constraint hg_txns_pkey PRIMARY KEY (client_id),
  constraint hg_txns_donor_fk FOREIGN KEY (donor_client_id) REFERENCES hg_donors(client_id) ON DELETE RESTRICT,
  constraint hg_txns_pledge_fk FOREIGN KEY (pledge_client_id) REFERENCES hg_pledges(client_id) ON DELETE RESTRICT,
  constraint hg_txns_amount_check CHECK ((amount <> (0)::numeric)),
  constraint hg_txns_parts_check CHECK (((parts IS NULL) OR ((jsonb_typeof(parts) = 'array'::text) AND (jsonb_array_length(parts) = installments)))),
  constraint hg_txns_installments_check CHECK (((installments IS NULL) OR (installments >= 2))),
  constraint hg_txns_txn_month_check CHECK (((txn_month IS NULL) OR (txn_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'::text))),
  constraint hg_txns_when_req CHECK ((deleted OR ((txn_month IS NOT NULL) AND (txn_date IS NOT NULL))))
);

create table if not exists public.hg_users (
  client_id text not null,
  login text not null,
  full_name text not null,
  role text not null,
  active boolean not null default true,
  notify boolean not null default true,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  constraint hg_users_pkey PRIMARY KEY (client_id),
  constraint hg_users_login_key UNIQUE (login),
  constraint hg_users_login_check CHECK ((login = lower(login))),
  constraint hg_users_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'manager'::text, 'junior'::text])))
);

create index if not exists hg_donors_deleted_name_idx ON public.hg_donors USING btree (deleted, name);
create index if not exists hg_lookups_kind_sort_idx ON public.hg_lookups USING btree (kind, sort);
create index if not exists hg_plan_items_deleted_plan_month_idx ON public.hg_plan_items USING btree (deleted, plan_month);
create index if not exists hg_plan_items_donor_client_id_idx ON public.hg_plan_items USING btree (donor_client_id);
create index if not exists hg_pledges_donor_client_id_idx ON public.hg_pledges USING btree (donor_client_id);
create index if not exists hg_txns_deleted_txn_month_idx ON public.hg_txns USING btree (deleted, txn_month);
create index if not exists hg_txns_donor_client_id_idx ON public.hg_txns USING btree (donor_client_id);
create index if not exists hg_txns_pledge_client_id_idx ON public.hg_txns USING btree (pledge_client_id);

CREATE OR REPLACE FUNCTION public.hg_is_user()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select exists (select 1 from public.hg_users u where u.login = lower(auth.jwt() ->> 'email') and u.active) $function$;
revoke all on function public.hg_is_user() from public, anon, authenticated, service_role;
grant execute on function public.hg_is_user() to authenticated, service_role;

CREATE OR REPLACE FUNCTION public.hg_is_admin()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $f$ select exists (select 1 from public.hg_users u where u.login = lower(auth.jwt() ->> 'email') and u.active and u.role = 'admin') $f$;
revoke all on function public.hg_is_admin() from public, anon, authenticated, service_role;
grant execute on function public.hg_is_admin() to authenticated, service_role;

-- revoke לפני grant — GRANT מוסיף ואינו מחליף, וטבלה חדשה ב-Supabase נולדת עם DELETE ו-TRUNCATE ל-anon.
revoke all on table public.hg_donors from anon, authenticated;
grant select, insert, update on table public.hg_donors to authenticated;
grant all on table public.hg_donors to service_role;
revoke all on table public.hg_lookups from anon, authenticated;
grant select, insert, update on table public.hg_lookups to authenticated;
grant all on table public.hg_lookups to service_role;
revoke all on table public.hg_notes from anon, authenticated;
grant select, insert, update on table public.hg_notes to authenticated;
grant all on table public.hg_notes to service_role;
revoke all on table public.hg_plan_items from anon, authenticated;
grant select, insert, update on table public.hg_plan_items to authenticated;
grant all on table public.hg_plan_items to service_role;
revoke all on table public.hg_pledges from anon, authenticated;
grant select, insert, update on table public.hg_pledges to authenticated;
grant all on table public.hg_pledges to service_role;
revoke all on table public.hg_settings from anon, authenticated;
grant select, insert, update on table public.hg_settings to authenticated;
grant all on table public.hg_settings to service_role;
revoke all on table public.hg_tasks from anon, authenticated;
grant select, insert, update on table public.hg_tasks to authenticated;
grant all on table public.hg_tasks to service_role;
revoke all on table public.hg_txns from anon, authenticated;
grant select, insert, update on table public.hg_txns to authenticated;
grant all on table public.hg_txns to service_role;
revoke all on table public.hg_users from anon, authenticated;
grant select on table public.hg_users to authenticated;
grant all on table public.hg_users to service_role;

alter table public.hg_donors enable row level security;
drop policy if exists hg_donors_users on public.hg_donors;
create policy hg_donors_users on public.hg_donors as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
alter table public.hg_lookups enable row level security;
-- הרשימות וההגדרות — הכתיבה למנהל בלבד, כמו מסך ההגדרות; ומה שנערך מחוץ לו נשאר לכל משתמש: מסך התצוגה (screen_cfg · screen_code).
drop policy if exists hg_lookups_users on public.hg_lookups;
drop policy if exists hg_lookups_read on public.hg_lookups;
drop policy if exists hg_lookups_ins on public.hg_lookups;
drop policy if exists hg_lookups_upd on public.hg_lookups;
create policy hg_lookups_read on public.hg_lookups as permissive for select to authenticated using ((select hg_is_user()));
create policy hg_lookups_ins on public.hg_lookups as permissive for insert to authenticated with check ((select hg_is_admin()));
create policy hg_lookups_upd on public.hg_lookups as permissive for update to authenticated using ((select hg_is_user())) with check ((select hg_is_admin()));
alter table public.hg_notes enable row level security;
drop policy if exists hg_notes_users on public.hg_notes;
create policy hg_notes_users on public.hg_notes as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
alter table public.hg_plan_items enable row level security;
drop policy if exists hg_plan_items_users on public.hg_plan_items;
create policy hg_plan_items_users on public.hg_plan_items as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
alter table public.hg_pledges enable row level security;
drop policy if exists hg_pledges_users on public.hg_pledges;
create policy hg_pledges_users on public.hg_pledges as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
alter table public.hg_settings enable row level security;
drop policy if exists hg_settings_users on public.hg_settings;
drop policy if exists hg_settings_read on public.hg_settings;
drop policy if exists hg_settings_ins on public.hg_settings;
drop policy if exists hg_settings_upd on public.hg_settings;
create policy hg_settings_read on public.hg_settings as permissive for select to authenticated using ((select hg_is_user()));
create policy hg_settings_ins on public.hg_settings as permissive for insert to authenticated with check ((select hg_is_user()) and (key in ('last_changed', 'data_era', 'screen_cfg', 'screen_code') or (select hg_is_admin())));
create policy hg_settings_upd on public.hg_settings as permissive for update to authenticated using ((select hg_is_user())) with check ((select hg_is_user()) and (key in ('last_changed', 'data_era', 'screen_cfg', 'screen_code') or (select hg_is_admin())));
alter table public.hg_tasks enable row level security;
drop policy if exists hg_tasks_users on public.hg_tasks;
create policy hg_tasks_users on public.hg_tasks as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
alter table public.hg_txns enable row level security;
drop policy if exists hg_txns_users on public.hg_txns;
create policy hg_txns_users on public.hg_txns as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
alter table public.hg_users enable row level security;
drop policy if exists hg_users_select on public.hg_users;
create policy hg_users_select on public.hg_users as permissive for select to authenticated using ((select hg_is_user()) and login = lower((select auth.jwt()) ->> 'email'));

drop trigger if exists hg_donors_history on public.hg_donors;
create trigger hg_donors_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_donors FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_donors;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_donors FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_lookups_history on public.hg_lookups;
create trigger hg_lookups_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_lookups FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_lookups;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_lookups FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_notes_history on public.hg_notes;
create trigger hg_notes_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_notes FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_notes;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_notes FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_plan_items_history on public.hg_plan_items;
create trigger hg_plan_items_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_plan_items FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_plan_items;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_plan_items FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_pledges_history on public.hg_pledges;
create trigger hg_pledges_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_pledges FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_pledges;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_pledges FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_settings_history on public.hg_settings;
create trigger hg_settings_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_settings FOR EACH ROW EXECUTE FUNCTION sh_history_log('key');
drop trigger if exists a_lww_guard on public.hg_settings;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_settings FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_tasks_history on public.hg_tasks;
create trigger hg_tasks_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_tasks FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_tasks;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_tasks FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_txns_history on public.hg_txns;
create trigger hg_txns_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_txns FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_txns;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_txns FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
drop trigger if exists hg_users_history on public.hg_users;
create trigger hg_users_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_users FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_users;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_users FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- תאריכים נוספים של הכרטיסים — ימי הולדת במשפחה, יארצייטים, ימי נישואין ותאריכים אחרים. תאריך של כמה כרטיסים (זוג, אחים) — שורה אחת, ובה המזהים של כולם.
create table if not exists public.hg_dates (
  client_id text not null,
  kind text not null,
  label text,
  show text,
  ddate date not null,
  donor_ids text[] not null,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  deleted_by text,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  constraint hg_dates_pkey PRIMARY KEY (client_id),
  constraint hg_dates_kind CHECK (kind in ('family','yahrzeit','wed','other')),
  constraint hg_dates_donors CHECK (cardinality(donor_ids) > 0)
);
revoke all on table public.hg_dates from anon, authenticated;
grant select, insert, update on table public.hg_dates to authenticated;
grant all on table public.hg_dates to service_role;
alter table public.hg_dates enable row level security;
drop policy if exists hg_dates_users on public.hg_dates;
create policy hg_dates_users on public.hg_dates as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
drop trigger if exists hg_dates_history on public.hg_dates;
create trigger hg_dates_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_dates FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_dates;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_dates FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- היומן אישי — כל משתמש קורא וכותב את שלו, והמנהל קורא את כולם (hg_is_admin)
create table if not exists public.hg_journal (
  client_id text not null,
  owner text not null,
  jday date not null,
  section text not null,
  body text not null default ''::text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  deleted_by text,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  constraint hg_journal_pkey PRIMARY KEY (client_id)
);
create unique index if not exists hg_journal_day_section ON public.hg_journal USING btree (owner, jday, section) WHERE (NOT deleted);
revoke all on table public.hg_journal from anon, authenticated;
grant select, insert, update on table public.hg_journal to authenticated;
grant all on table public.hg_journal to service_role;
alter table public.hg_journal enable row level security;
drop policy if exists hg_journal_select on public.hg_journal;
drop policy if exists hg_journal_insert on public.hg_journal;
drop policy if exists hg_journal_update on public.hg_journal;
create policy hg_journal_select on public.hg_journal as permissive for select to authenticated
  using ((select hg_is_user()) and (owner = lower((select auth.jwt()) ->> 'email') or (select hg_is_admin())));
create policy hg_journal_insert on public.hg_journal as permissive for insert to authenticated
  with check ((select hg_is_user()) and owner = lower((select auth.jwt()) ->> 'email'));
create policy hg_journal_update on public.hg_journal as permissive for update to authenticated
  using ((select hg_is_user()) and owner = lower((select auth.jwt()) ->> 'email'))
  with check ((select hg_is_user()) and owner = lower((select auth.jwt()) ->> 'email'));
drop trigger if exists hg_journal_history on public.hg_journal;
create trigger hg_journal_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_journal FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_journal;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_journal FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- מסך התצוגה («יש קונה עולמו»): הקדשות ידניות (ded) והתערבות באירוע אוטומטי של יום (ev — הסתרה או שעות); השאר נגזר מהכרטיסים.
create table if not exists public.hg_screen (
  client_id text not null,
  kind text not null,
  sday date not null,
  all_day boolean not null default true,
  t_from text,
  t_to text,
  head text not null default ''::text,
  body text not null default ''::text,
  donor_client_id text,
  ev_key text,
  hidden boolean not null default false,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  deleted_by text,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  constraint hg_screen_pkey PRIMARY KEY (client_id),
  constraint hg_screen_kind CHECK (kind in ('ded','ev')),
  constraint hg_screen_ev_key CHECK (kind <> 'ev' OR ev_key IS NOT NULL),
  constraint hg_screen_times CHECK (all_day OR (t_from ~ '^[0-2][0-9]:[0-5][0-9]$' AND t_to ~ '^[0-2][0-9]:[0-5][0-9]$' AND t_from < t_to)),
  constraint hg_screen_donor_fk FOREIGN KEY (donor_client_id) REFERENCES public.hg_donors(client_id) ON DELETE RESTRICT
);
revoke all on table public.hg_screen from anon, authenticated;
grant select, insert, update on table public.hg_screen to authenticated;
grant all on table public.hg_screen to service_role;
alter table public.hg_screen enable row level security;
drop policy if exists hg_screen_users on public.hg_screen;
create policy hg_screen_users on public.hg_screen as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
drop trigger if exists hg_screen_history on public.hg_screen;
create trigger hg_screen_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_screen FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_screen;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_screen FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
create index if not exists hg_screen_sday on public.hg_screen (sday) where not deleted;

-- הו״ק — סגירת יגל וקארדקום: השמות בארבע רשימות, ומה שהיה במקור ב-info.
create table if not exists public.hg_so_people (
  client_id text not null,
  list text not null,
  name text not null,
  phone text,
  email text,
  address text,
  ambassador text,
  donor_client_id text,
  info jsonb not null default '{}'::jsonb,
  note text,
  sort integer not null default 0,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  constraint hg_so_people_donor_fk FOREIGN KEY (donor_client_id) REFERENCES public.hg_donors(client_id) ON DELETE RESTRICT,
  constraint hg_so_people_list_check CHECK ((list = ANY (ARRAY['so'::text, 'once'::text, 'alumni'::text, 'parents'::text]))),
  constraint hg_so_people_name_req CHECK ((deleted OR (name <> ''::text))),
  constraint hg_so_people_pkey PRIMARY KEY (client_id)
);
CREATE index if not exists hg_so_people_donor_idx ON public.hg_so_people USING btree (donor_client_id);
revoke all on table public.hg_so_people from anon, authenticated;
grant select, insert, update on table public.hg_so_people to authenticated;
grant all on table public.hg_so_people to service_role;
alter table public.hg_so_people enable row level security;
drop policy if exists hg_so_people_users on public.hg_so_people;
create policy hg_so_people_users on public.hg_so_people as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
drop trigger if exists hg_so_people_history on public.hg_so_people;
create trigger hg_so_people_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_so_people FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_so_people;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_so_people FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- הו״ק — השיחות; המצב של כל איש נגזר מהאחרונה.
create table if not exists public.hg_so_calls (
  client_id text not null,
  person_client_id text not null,
  called_on date,
  caller text,
  result text not null,
  back_on date,
  note text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  constraint hg_so_calls_person_fk FOREIGN KEY (person_client_id) REFERENCES public.hg_so_people(client_id) ON DELETE RESTRICT,
  constraint hg_so_calls_pkey PRIMARY KEY (client_id)
);
CREATE index if not exists hg_so_calls_person_idx ON public.hg_so_calls USING btree (person_client_id);
revoke all on table public.hg_so_calls from anon, authenticated;
grant select, insert, update on table public.hg_so_calls to authenticated;
grant all on table public.hg_so_calls to service_role;
alter table public.hg_so_calls enable row level security;
drop policy if exists hg_so_calls_users on public.hg_so_calls;
create policy hg_so_calls_users on public.hg_so_calls as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
drop trigger if exists hg_so_calls_history on public.hg_so_calls;
create trigger hg_so_calls_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_so_calls FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_so_calls;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_so_calls FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- המשכורות — הצוות; למנהל בלבד, כמו ארבע הטבלאות שאחריה.
create table if not exists public.hg_staff (
  client_id text not null,
  name text not null,
  role text,
  section integer not null,
  agreed numeric(14,2),
  travel numeric(14,2),
  pay_type text,
  transfer text,
  days_week numeric,
  days_month numeric,
  hours_day numeric,
  hour_base numeric(14,2),
  sort numeric not null default 0,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  constraint hg_staff_name_req CHECK ((deleted OR (name <> ''::text))),
  constraint hg_staff_pkey PRIMARY KEY (client_id),
  constraint hg_staff_section_check CHECK ((section = ANY (ARRAY[1, 2, 3])))
);
revoke all on table public.hg_staff from anon, authenticated;
grant select, insert, update on table public.hg_staff to authenticated;
grant all on table public.hg_staff to service_role;
alter table public.hg_staff enable row level security;
drop policy if exists hg_staff_users on public.hg_staff;
create policy hg_staff_users on public.hg_staff as permissive for all to authenticated using ((select hg_is_admin())) with check ((select hg_is_admin()));
drop trigger if exists hg_staff_history on public.hg_staff;
create trigger hg_staff_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_staff FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_staff;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_staff FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- המשכורות — חודשי השכר ועלויות המעסיק; המזהה — החודש.
create table if not exists public.hg_pay_months (
  client_id text not null,
  fund numeric(14,2),
  inst numeric(14,2),
  reported boolean not null default false,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  constraint hg_pay_months_month_check CHECK ((client_id ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'::text)),
  constraint hg_pay_months_pkey PRIMARY KEY (client_id)
);
revoke all on table public.hg_pay_months from anon, authenticated;
grant select, insert, update on table public.hg_pay_months to authenticated;
grant all on table public.hg_pay_months to service_role;
alter table public.hg_pay_months enable row level security;
drop policy if exists hg_pay_months_users on public.hg_pay_months;
create policy hg_pay_months_users on public.hg_pay_months as permissive for all to authenticated using ((select hg_is_admin())) with check ((select hg_is_admin()));
drop trigger if exists hg_pay_months_history on public.hg_pay_months;
create trigger hg_pay_months_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_pay_months FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_pay_months;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_pay_months FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- המשכורות — שורה לכל איש צוות בחודש.
create table if not exists public.hg_pay_rows (
  client_id text not null,
  month text not null,
  staff_client_id text,
  name text not null,
  section integer not null,
  agreed numeric(14,2),
  gross numeric(14,2),
  gross_mode text not null default 'auto'::text,
  detail text,
  travel numeric(14,2),
  bonus numeric(14,2),
  opt_ded numeric(14,2),
  opt_detail text,
  paid boolean not null default false,
  paid_amount numeric(14,2),
  mand numeric(14,2),
  net_override numeric(14,2),
  pay_override numeric(14,2),
  pay_type text,
  transfer text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  constraint hg_pay_rows_mode_check CHECK ((gross_mode = ANY (ARRAY['auto'::text, 'manual'::text]))),
  constraint hg_pay_rows_month_check CHECK ((month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'::text)),
  constraint hg_pay_rows_pkey PRIMARY KEY (client_id)
);
CREATE index if not exists hg_pay_rows_month_idx ON public.hg_pay_rows USING btree (month);
revoke all on table public.hg_pay_rows from anon, authenticated;
grant select, insert, update on table public.hg_pay_rows to authenticated;
grant all on table public.hg_pay_rows to service_role;
alter table public.hg_pay_rows enable row level security;
drop policy if exists hg_pay_rows_users on public.hg_pay_rows;
create policy hg_pay_rows_users on public.hg_pay_rows as permissive for all to authenticated using ((select hg_is_admin())) with check ((select hg_is_admin()));
drop trigger if exists hg_pay_rows_history on public.hg_pay_rows;
create trigger hg_pay_rows_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_pay_rows FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_pay_rows;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_pay_rows FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- המשכורות — ההיעדרויות; משפיעות על הברוטו האוטומטי של חודש השכר.
create table if not exists public.hg_absences (
  client_id text not null,
  staff_client_id text,
  name text,
  adate date,
  heb_date text,
  reason text,
  approved boolean not null default false,
  action text not null,
  kind text not null default 'none'::text,
  qty numeric,
  amount numeric(14,2),
  rate_used numeric,
  hours_used numeric,
  pay_month text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  deleted_by text,
  constraint hg_absences_kind_check CHECK ((kind = ANY (ARRAY['none'::text, 'hours'::text, 'days'::text, 'amount'::text]))),
  constraint hg_absences_month_check CHECK ((pay_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'::text)),
  constraint hg_absences_pkey PRIMARY KEY (client_id)
);
revoke all on table public.hg_absences from anon, authenticated;
grant select, insert, update on table public.hg_absences to authenticated;
grant all on table public.hg_absences to service_role;
alter table public.hg_absences enable row level security;
drop policy if exists hg_absences_users on public.hg_absences;
create policy hg_absences_users on public.hg_absences as permissive for all to authenticated using ((select hg_is_admin())) with check ((select hg_is_admin()));
drop trigger if exists hg_absences_history on public.hg_absences;
create trigger hg_absences_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_absences FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_absences;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_absences FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- פרנס היום — תאריך שחוזר בכל שנה עברית, ומה נתרם בכל שנה (years — לפי השנה העברית).
create table if not exists public.hg_parnas (
  client_id text not null,
  ddate date not null,
  details text not null,
  kind text not null default 'יארצייט'::text,
  donor text,
  responsible text,
  years jsonb not null default '{}'::jsonb,
  note text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  deleted_by text,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  constraint hg_parnas_pkey PRIMARY KEY (client_id),
  constraint hg_parnas_details_req CHECK (deleted OR details <> '')
);
revoke all on table public.hg_parnas from anon, authenticated;
grant select, insert, update on table public.hg_parnas to authenticated;
grant all on table public.hg_parnas to service_role;
alter table public.hg_parnas enable row level security;
drop policy if exists hg_parnas_users on public.hg_parnas;
create policy hg_parnas_users on public.hg_parnas as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
drop trigger if exists hg_parnas_history on public.hg_parnas;
create trigger hg_parnas_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_parnas FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_parnas;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_parnas FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();

-- פרנס היום — התעודות שהונפקו.
create table if not exists public.hg_certs (
  client_id text not null,
  cday date not null,
  head text not null,
  act text not null,
  intro text,
  name text not null,
  tail text,
  parnas_client_id text,
  deleted boolean not null default false,
  deleted_at timestamp with time zone,
  deleted_by text,
  created_at timestamp with time zone not null default now(),
  updated_at bigint not null,
  constraint hg_certs_pkey PRIMARY KEY (client_id),
  constraint hg_certs_name_req CHECK (deleted OR name <> ''),
  constraint hg_certs_parnas_fk FOREIGN KEY (parnas_client_id) REFERENCES public.hg_parnas(client_id) ON DELETE RESTRICT
);
create index if not exists hg_certs_parnas_idx on public.hg_certs (parnas_client_id);
revoke all on table public.hg_certs from anon, authenticated;
grant select, insert, update on table public.hg_certs to authenticated;
grant all on table public.hg_certs to service_role;
alter table public.hg_certs enable row level security;
drop policy if exists hg_certs_users on public.hg_certs;
create policy hg_certs_users on public.hg_certs as permissive for all to authenticated using ((select hg_is_user())) with check ((select hg_is_user()));
drop trigger if exists hg_certs_history on public.hg_certs;
create trigger hg_certs_history AFTER INSERT OR DELETE OR UPDATE ON public.hg_certs FOR EACH ROW EXECUTE FUNCTION sh_history_log('client_id');
drop trigger if exists a_lww_guard on public.hg_certs;
create trigger a_lww_guard BEFORE UPDATE ON public.hg_certs FOR EACH ROW EXECUTE FUNCTION sh_lww_guard();
