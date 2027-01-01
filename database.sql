-- =============================================================
--  Bharty Reads – Database Schema
--  Run this in Supabase SQL Editor (project: kmsktvqbdvtrxibtooxr)
-- =============================================================

-- ─── Enable UUID extension (already enabled on Supabase) ───
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- =============================================================
--  TABLE: users
-- =============================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT        NOT NULL,
  email         TEXT        NOT NULL UNIQUE,
  password_hash TEXT        NOT NULL,
  role          TEXT        NOT NULL DEFAULT 'user'
                              CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast login lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);


-- =============================================================
--  TABLE: books
-- =============================================================
CREATE TABLE IF NOT EXISTS books (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT        NOT NULL,
  author       TEXT        NOT NULL,
  description  TEXT,
  price        NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  category     TEXT,
  language     TEXT        NOT NULL DEFAULT 'English',
  pages        INTEGER     CHECK (pages > 0),
  publish_date DATE,
  cover_url    TEXT,        -- public URL from "covers" storage bucket
  pdf_path     TEXT,        -- private storage path in "pdfs" bucket (NEVER expose to client)
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Full-text search index for title + author + category
CREATE INDEX IF NOT EXISTS idx_books_search
  ON books USING GIN (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(author, '') || ' ' || coalesce(category, ''))
  );


-- =============================================================
--  TABLE: purchases
-- =============================================================
CREATE TABLE IF NOT EXISTS purchases (
  id                   UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id              UUID        NOT NULL REFERENCES users(id)  ON DELETE CASCADE,
  book_id              UUID        NOT NULL REFERENCES books(id)  ON DELETE CASCADE,
  razorpay_order_id    TEXT,
  razorpay_payment_id  TEXT,
  amount               NUMERIC(10, 2) NOT NULL,
  status               TEXT        NOT NULL DEFAULT 'pending'
                                     CHECK (status IN ('pending', 'paid', 'failed')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- A user can only purchase each book once
  CONSTRAINT uq_user_book UNIQUE (user_id, book_id)
);

-- Indexes for the most common queries
CREATE INDEX IF NOT EXISTS idx_purchases_user_id   ON purchases (user_id);
CREATE INDEX IF NOT EXISTS idx_purchases_book_id   ON purchases (book_id);
CREATE INDEX IF NOT EXISTS idx_purchases_status    ON purchases (status);
CREATE INDEX IF NOT EXISTS idx_purchases_created   ON purchases (created_at);


-- =============================================================
--  ROW LEVEL SECURITY (RLS)
--  Supabase enables RLS on all tables by default.
--  Our Express server uses the service_role key so it bypasses
--  RLS entirely – these policies protect direct Supabase client
--  access from the browser (if ever used).
-- =============================================================

ALTER TABLE users     ENABLE ROW LEVEL SECURITY;
ALTER TABLE books     ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Users: each user can only read/update their own row
CREATE POLICY "users_select_own"
  ON users FOR SELECT
  USING (auth.uid()::text = id::text);

CREATE POLICY "users_update_own"
  ON users FOR UPDATE
  USING (auth.uid()::text = id::text);

-- Books: anyone can read; only service_role (backend) can write
CREATE POLICY "books_public_read"
  ON books FOR SELECT
  USING (true);

-- Purchases: users can only see their own purchases
CREATE POLICY "purchases_select_own"
  ON purchases FOR SELECT
  USING (auth.uid()::text = user_id::text);


-- =============================================================
--  SAMPLE DATA (optional – remove before production)
-- =============================================================
-- INSERT INTO books (title, author, description, price, category, language, pages, publish_date, cover_url)
-- VALUES
--   ('The Art of Clean Code', 'Robert Martin', 'Write code that humans can read.', 299.00, 'Technology', 'English', 320, '2020-01-15', 'https://placehold.co/300x400?text=Clean+Code'),
--   ('Atomic Habits', 'James Clear', 'Tiny changes, remarkable results.', 349.00, 'Self Help', 'English', 320, '2018-10-16', 'https://placehold.co/300x400?text=Atomic+Habits'),
--   ('Deep Work', 'Cal Newport', 'Rules for focused success in a distracted world.', 249.00, 'Productivity', 'English', 296, '2016-01-05', 'https://placehold.co/300x400?text=Deep+Work');


-- =============================================================
--  TABLE: cleanup_logs (written by the daily node-cron job)
-- =============================================================
CREATE TABLE IF NOT EXISTS cleanup_logs (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  ran_at            TIMESTAMPTZ NOT NULL,
  removed_pending   INTEGER     NOT NULL DEFAULT 0
);

ALTER TABLE cleanup_logs ENABLE ROW LEVEL SECURITY;


-- =============================================================
--  SINGLE-ADMIN ENFORCEMENT
--  Only bhartyonline@gmail.com (the ADMIN_EMAIL) may ever hold
--  role 'admin'. Any attempt to grant admin to another account,
--  from SQL or anywhere else, is rejected by the database.
-- =============================================================

CREATE OR REPLACE FUNCTION enforce_single_admin() RETURNS trigger AS $$
BEGIN
  -- The one permitted admin identity (keep in sync with ADMIN_EMAIL)
  IF NEW.role = 'admin' AND NEW.email <> 'bhartyonline@gmail.com' THEN
    RAISE EXCEPTION 'Only bhartyonline@gmail.com can be an admin.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_single_admin ON users;
CREATE TRIGGER trg_single_admin
  BEFORE INSERT OR UPDATE OF role ON users
  FOR EACH ROW EXECUTE FUNCTION enforce_single_admin();

-- Reset any stray admins, keeping only the main one
UPDATE users SET role = 'user'
  WHERE role = 'admin' AND email <> 'bhartyonline@gmail.com';
