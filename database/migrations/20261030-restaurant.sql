DO $$ BEGIN CREATE TYPE user_status AS ENUM ('active','inactive','suspended','deleted'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
CREATE TABLE IF NOT EXISTS public."user"(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),external_user_id text NOT NULL UNIQUE,email_verified boolean NOT NULL DEFAULT false,
 sso_status text NOT NULL DEFAULT 'active',name text NOT NULL DEFAULT '',username varchar(64),role varchar(32) NOT NULL DEFAULT 'user',
 status user_status NOT NULL DEFAULT 'active',email varchar(255) NOT NULL UNIQUE,image text,ban_expires timestamptz,banned_at timestamptz,deleted_at timestamptz,
 metadata jsonb NOT NULL DEFAULT '{}',last_seen_at timestamptz,synced_at timestamptz NOT NULL DEFAULT now(),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS user_username_lower_key ON public."user"(lower(username));
CREATE TABLE IF NOT EXISTS public.revocation(jti text PRIMARY KEY,sid text,subject text,expires_at timestamptz NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS revocation_sid_idx ON public.revocation(sid);
CREATE TABLE IF NOT EXISTS public.proof(key text PRIMARY KEY,expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS public.legacy_session(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),token_hash text NOT NULL UNIQUE,credentials text,sso_session_id text,user_id uuid NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,expires_at timestamptz NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS public.legacy_verification(state_hash text PRIMARY KEY,expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS public.dining_table(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),merchant_id uuid NOT NULL,store_id uuid NOT NULL,name text NOT NULL,seats integer NOT NULL CHECK(seats BETWEEN 1 AND 100),active integer NOT NULL DEFAULT 1 CHECK(active IN(0,1)),version integer NOT NULL DEFAULT 1 CHECK(version>0),UNIQUE(store_id,name));
CREATE INDEX IF NOT EXISTS dining_store_idx ON public.dining_table(merchant_id,store_id);
CREATE TABLE IF NOT EXISTS public.table_reservation(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),table_id uuid NOT NULL REFERENCES public.dining_table(id),user_id uuid NOT NULL REFERENCES public."user"(id),starts_at timestamptz NOT NULL,ends_at timestamptz NOT NULL,guests integer NOT NULL CHECK(guests>0),status text NOT NULL DEFAULT 'confirmed' CHECK(status IN('confirmed','cancelled','seated','completed','no_show')),version integer NOT NULL DEFAULT 1,CHECK(ends_at>starts_at));
CREATE INDEX IF NOT EXISTS reservation_overlap_idx ON public.table_reservation(table_id,starts_at,ends_at) WHERE status='confirmed';
CREATE TABLE IF NOT EXISTS public.kitchen_ticket(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),merchant_id uuid NOT NULL,store_id uuid NOT NULL,commerce_order_id uuid NOT NULL UNIQUE,table_id uuid REFERENCES public.dining_table(id),status text NOT NULL DEFAULT 'queued' CHECK(status IN('queued','preparing','ready','served','cancelled')),version integer NOT NULL DEFAULT 1 CHECK(version>0),created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS public.kitchen_event(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),ticket_id uuid NOT NULL REFERENCES public.kitchen_ticket(id) ON DELETE CASCADE,actor_id uuid NOT NULL REFERENCES public."user"(id),status text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),metadata jsonb NOT NULL DEFAULT '{}');
