-- =====================================================================
-- SIIT Web Portal — Supabase Setup SQL
-- Ejecutar en: Supabase Dashboard → SQL Editor → New Query
-- =====================================================================

-- 1. TABLA: projects
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.projects (
    id          TEXT PRIMARY KEY,
    line        TEXT NOT NULL,          -- 'auto' | 'comm' | 'it'
    status      TEXT NOT NULL,          -- 'active' | 'completed'
    authors     TEXT NOT NULL,
    date        DATE NOT NULL,
    title_es    TEXT NOT NULL,
    desc_es     TEXT NOT NULL,
    title_en    TEXT NOT NULL,
    desc_en     TEXT NOT NULL,
    file_name   TEXT DEFAULT '',
    file_size   BIGINT DEFAULT 0,
    image_name  TEXT DEFAULT '',
    image_size  BIGINT DEFAULT 0,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Nota: el campo 'fileName' en JS se guarda como 'file_name' en BD.
-- db.js envía los objetos tal como están (camelCase), Supabase los acepta.
-- Si prefieres snake_case en BD, actualiza los objetos en data.js.
-- Para mantener compatibilidad, usamos los mismos nombres que en JS:

-- Alternativa: usar exactamente los mismos nombres que en el objeto JS
DROP TABLE IF EXISTS public.projects CASCADE;
CREATE TABLE IF NOT EXISTS public.projects (
    id          TEXT PRIMARY KEY,
    line        TEXT NOT NULL,
    status      TEXT NOT NULL,
    authors     TEXT NOT NULL,
    date        TEXT NOT NULL,
    title_es    TEXT NOT NULL,
    desc_es     TEXT NOT NULL,
    title_en    TEXT NOT NULL,
    desc_en     TEXT NOT NULL,
    "fileName"  TEXT DEFAULT '',
    "fileSize"  BIGINT DEFAULT 0,
    "imageName" TEXT DEFAULT '',
    "imageSize" BIGINT DEFAULT 0
);

-- 2. TABLA: publications
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.publications (
    id          TEXT PRIMARY KEY,
    title_es    TEXT NOT NULL,
    title_en    TEXT NOT NULL,
    authors     TEXT NOT NULL,
    date        TEXT NOT NULL,
    journal     TEXT NOT NULL,
    link        TEXT DEFAULT '#'
);

-- 3. TABLA: activities
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.activities (
    id          TEXT PRIMARY KEY,
    title_es    TEXT NOT NULL,
    title_en    TEXT NOT NULL,
    desc_es     TEXT NOT NULL,
    desc_en     TEXT NOT NULL,
    date        TEXT NOT NULL,
    image       TEXT DEFAULT ''
);

-- =====================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- Portal público: lectura libre, escritura libre (admin protegido por
-- contraseña en el frontend). Para mayor seguridad en producción,
-- considera usar Supabase Auth con JWT.
-- =====================================================================

ALTER TABLE public.projects     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities   ENABLE ROW LEVEL SECURITY;

-- Política: cualquiera puede leer
CREATE POLICY "public_read_projects"     ON public.projects     FOR SELECT USING (true);
CREATE POLICY "public_read_publications" ON public.publications FOR SELECT USING (true);
CREATE POLICY "public_read_activities"  ON public.activities   FOR SELECT USING (true);

-- Política: cualquiera puede escribir (anon key) — protegido por contraseña en el frontend
CREATE POLICY "public_write_projects"     ON public.projects     FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_write_publications" ON public.publications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_write_activities"  ON public.activities   FOR ALL USING (true) WITH CHECK (true);

-- =====================================================================
-- 5. STORAGE BUCKETS
-- Crear en: Supabase Dashboard → Storage → New Bucket
-- O ejecutar con la API de management (no disponible en SQL Editor).
--
-- Pasos manuales:
--   a) Ir a Storage → New Bucket
--   b) Nombre: "project-files"   → marcar como Public
--   c) Nombre: "project-images"  → marcar como Public
--
-- Política de storage (ejecutar después de crear los buckets):
-- =====================================================================

-- Permitir subida anónima al bucket project-files
INSERT INTO storage.buckets (id, name, public) VALUES ('project-files',  'project-files',  true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('project-images', 'project-images', true) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "public_read_files"   ON storage.objects FOR SELECT USING (bucket_id IN ('project-files', 'project-images'));
CREATE POLICY "public_upload_files" ON storage.objects FOR INSERT WITH CHECK (bucket_id IN ('project-files', 'project-images'));
CREATE POLICY "public_update_files" ON storage.objects FOR UPDATE USING (bucket_id IN ('project-files', 'project-images'));
CREATE POLICY "public_delete_files" ON storage.objects FOR DELETE USING (bucket_id IN ('project-files', 'project-images'));
