-- Multi-tenancy, step 1: organizations + membership.
-- Preparing for multiple companies later without changing how the app
-- behaves today — see CLAUDE.md-adjacent plan agreed with the user on
-- 2026-12-19. One organization is seeded for all of today's data, and
-- every existing auth user (today: one shared login) becomes its owner.

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_organizations_updated_at
  before update on organizations
  for each row execute function set_updated_at();

create table organization_members (
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'staff', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create index idx_organization_members_user on organization_members(user_id);

-- Seed the one org that owns all of today's data.
insert into organizations (name) values ('GTech Distribution');

-- Every existing auth user becomes owner of that org. With the app's
-- single shared login this is exactly one row; written generically so it
-- stays correct if more users ever get added to auth before this runs.
insert into organization_members (organization_id, user_id, role)
select
  (select id from organizations where name = 'GTech Distribution'),
  u.id,
  'owner'
from auth.users u;

-- ---------------------------------------------------------------------
-- RLS on the new tables themselves.
-- get_current_org_id() is created in the later RLS migration (it needs
-- organization_members to exist first); these policies are added there
-- too, once the helper exists. Enable RLS now so the tables are never
-- briefly open.
-- ---------------------------------------------------------------------

alter table organizations enable row level security;
alter table organization_members enable row level security;

-- Membership policy does not use the helper function (it would be
-- self-referential / recursive): a user can only ever see their own
-- membership row(s).
create policy "own_membership" on organization_members
  for select to authenticated
  using (user_id = auth.uid());
