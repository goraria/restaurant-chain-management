CREATE TABLE IF NOT EXISTS recipe(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),merchant_id uuid NOT NULL,dish_variant_id uuid NOT NULL,name text NOT NULL,description text,instructions text,cook_minutes integer,prep_minutes integer,
 servings integer NOT NULL DEFAULT 1 CHECK(servings>0),version integer NOT NULL DEFAULT 1 CHECK(version>0),active boolean NOT NULL DEFAULT false,
 created_by_user_id uuid REFERENCES public."user"(id),created_at timestamptz NOT NULL DEFAULT now(),UNIQUE(merchant_id,dish_variant_id,version),
 CONSTRAINT recipe_time_check CHECK((cook_minutes IS NULL OR cook_minutes>=0) AND (prep_minutes IS NULL OR prep_minutes>=0))
);
CREATE UNIQUE INDEX IF NOT EXISTS recipe_active_dish_idx ON recipe(merchant_id,dish_variant_id) WHERE active;
CREATE TABLE IF NOT EXISTS recipe_ingredient(recipe_id uuid NOT NULL REFERENCES recipe(id) ON DELETE CASCADE,ingredient_variant_id uuid NOT NULL,quantity numeric(18,6) NOT NULL CHECK(quantity>0),unit text NOT NULL,notes text,PRIMARY KEY(recipe_id,ingredient_variant_id));
CREATE TABLE IF NOT EXISTS staff_schedule(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),merchant_id uuid NOT NULL,store_id uuid NOT NULL,member_user_id uuid NOT NULL,starts_at timestamptz NOT NULL,ends_at timestamptz NOT NULL,
 status text NOT NULL DEFAULT 'scheduled' CHECK(status IN('scheduled','confirmed','completed','cancelled')),notes text,created_by_user_id uuid REFERENCES public."user"(id),version integer NOT NULL DEFAULT 1,
 CONSTRAINT staff_schedule_interval_check CHECK(ends_at>starts_at),UNIQUE(merchant_id,member_user_id,starts_at)
);
CREATE INDEX IF NOT EXISTS staff_schedule_store_date_idx ON staff_schedule(store_id,starts_at);
CREATE TABLE IF NOT EXISTS staff_attendance(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),merchant_id uuid NOT NULL,store_id uuid NOT NULL,member_user_id uuid NOT NULL,schedule_id uuid REFERENCES staff_schedule(id),
 work_date date NOT NULL,checked_in_at timestamptz,checked_out_at timestamptz,break_minutes integer NOT NULL DEFAULT 0 CHECK(break_minutes BETWEEN 0 AND 1440),notes text,recorded_by_user_id uuid REFERENCES public."user"(id),
 CONSTRAINT staff_attendance_interval_check CHECK(checked_out_at IS NULL OR (checked_in_at IS NOT NULL AND checked_out_at>=checked_in_at)),UNIQUE(store_id,member_user_id,work_date)
);
CREATE TABLE IF NOT EXISTS dining_session(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),table_id uuid NOT NULL REFERENCES dining_table(id),opened_by_user_id uuid REFERENCES public."user"(id),status text NOT NULL DEFAULT 'open' CHECK(status IN('open','closed','cancelled')),
 opened_at timestamptz NOT NULL DEFAULT now(),closed_at timestamptz,version integer NOT NULL DEFAULT 1,CONSTRAINT dining_session_interval_check CHECK(closed_at IS NULL OR closed_at>=opened_at)
);
CREATE UNIQUE INDEX IF NOT EXISTS dining_session_open_table_idx ON dining_session(table_id) WHERE status='open';
CREATE TABLE IF NOT EXISTS dining_order(session_id uuid NOT NULL REFERENCES dining_session(id) ON DELETE CASCADE,commerce_order_id uuid NOT NULL UNIQUE,added_by_user_id uuid REFERENCES public."user"(id),PRIMARY KEY(session_id,commerce_order_id));
