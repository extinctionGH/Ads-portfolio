begin;

create table if not exists public.portfolio_profile (
    id integer primary key default 1 check (id = 1),
    name varchar(120) not null check (length(trim(name)) > 0),
    subtitle varchar(255) not null default '',
    photo varchar(255) not null default '' check (
        photo = '' or photo ~* '^(?:[a-z0-9_-]+/)*[a-z0-9_-]+\.(png|jpe?g|webp|gif)$'
    ),
    about_text text not null default '' check (length(about_text) <= 10000),
    skills_text text not null default '' check (length(skills_text) <= 10000),
    contact_text text not null default '' check (length(contact_text) <= 10000)
);

create table if not exists public.portfolio_projects (
    id integer generated always as identity primary key,
    title varchar(160) not null check (length(trim(title)) > 0),
    description text not null default '' check (length(description) <= 10000),
    project_url varchar(500) not null default '' check (project_url = '' or project_url ~* '^https?://[^[:space:]]+$'),
    thumbnail varchar(255) not null default '' check (
        thumbnail = '' or thumbnail ~* '^(?:[a-z0-9_-]+/)*[a-z0-9_-]+\.(png|jpe?g|webp|gif|svg)$'
    ),
    sort_order integer not null default 0 check (sort_order >= 0)
);

create index if not exists portfolio_projects_order
    on public.portfolio_projects (sort_order, id);

create table if not exists public.portfolio_editors (
    user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.portfolio_profile enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.portfolio_editors enable row level security;

revoke all on public.portfolio_profile, public.portfolio_projects, public.portfolio_editors from public, anon, authenticated;
grant select on public.portfolio_profile, public.portfolio_projects to anon, authenticated;
grant update on public.portfolio_profile to authenticated;
grant insert, update, delete on public.portfolio_projects to authenticated;
grant usage on sequence public.portfolio_projects_id_seq to authenticated;
grant select on public.portfolio_editors to authenticated;

create policy "Read public profile" on public.portfolio_profile for select to anon, authenticated using (true);
create policy "Read public projects" on public.portfolio_projects for select to anon, authenticated using (true);
create policy "Read own editor membership" on public.portfolio_editors for select to authenticated using (user_id = (select auth.uid()));

create policy "Editors update profile" on public.portfolio_profile for update to authenticated
    using (exists (select 1 from public.portfolio_editors where user_id = (select auth.uid())))
    with check (exists (select 1 from public.portfolio_editors where user_id = (select auth.uid())));
create policy "Editors create projects" on public.portfolio_projects for insert to authenticated
    with check (exists (select 1 from public.portfolio_editors where user_id = (select auth.uid())));
create policy "Editors update projects" on public.portfolio_projects for update to authenticated
    using (exists (select 1 from public.portfolio_editors where user_id = (select auth.uid())))
    with check (exists (select 1 from public.portfolio_editors where user_id = (select auth.uid())));
create policy "Editors delete projects" on public.portfolio_projects for delete to authenticated
    using (exists (select 1 from public.portfolio_editors where user_id = (select auth.uid())));

commit;
