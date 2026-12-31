-- ============================================================
-- CinePro Permanent Database Schema (Supabase PostgreSQL)
-- Supabase Dashboard -> SQL Editor -> New Query -> Paste -> RUN
-- ============================================================

-- 1. Single key-value state table + normalized tables for easy inspection in Supabase UI
CREATE TABLE IF NOT EXISTS public.studio_roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#38bdf8',
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.studio_users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role_id TEXT NOT NULL REFERENCES public.studio_roles(id) ON UPDATE CASCADE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.viewer_users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.studio_items (
  id TEXT PRIMARY KEY,
  module TEXT NOT NULL,
  module_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  year INTEGER NOT NULL DEFAULT 2025,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.studio_overrides (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.studio_deleted (
  id TEXT PRIMARY KEY,
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast catalog & auth lookups
CREATE INDEX IF NOT EXISTS idx_studio_items_module ON public.studio_items(module);
CREATE INDEX IF NOT EXISTS idx_studio_users_username ON public.studio_users(username);
CREATE INDEX IF NOT EXISTS idx_viewer_users_email ON public.viewer_users(email);

-- Enable Row Level Security (Service Role key used on server bypasses RLS safely; public anon cannot read password hashes!)
ALTER TABLE public.studio_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.viewer_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_deleted ENABLE ROW LEVEL SECURITY;

-- Public Storage bucket for posters, backdrops & uploaded studio media
INSERT INTO storage.buckets (id, name, public)
VALUES ('cinepro-media', 'cinepro-media', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to uploaded posters/media in cinepro-media bucket
DROP POLICY IF EXISTS "Public read cinepro-media" ON storage.objects;
CREATE POLICY "Public read cinepro-media"
ON storage.objects FOR SELECT
USING (bucket_id = 'cinepro-media');
