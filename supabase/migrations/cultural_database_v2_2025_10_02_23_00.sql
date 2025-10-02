-- Crear tablas con nombres únicos para evitar conflictos
CREATE TABLE IF NOT EXISTS cultural_projects_v2_2025_10_02_23_00 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title VARCHAR(255),
    cultural_theme VARCHAR(255),
    region VARCHAR(255),
    description TEXT,
    selected_regions TEXT[],
    selected_categories TEXT[],
    selected_tones TEXT[],
    uploaded_images TEXT[],
    video_url TEXT,
    video_duration INTEGER,
    map_location JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cultural_filters_v2_2025_10_02_23_00 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    filter_type VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar filtros predefinidos
INSERT INTO cultural_filters_v2_2025_10_02_23_00 (filter_type, name, display_name, icon) VALUES
-- Regiones
('region', 'global', 'Global', 'globe'),
('region', 'america_latina', 'América Latina', 'map'),
('region', 'africa', 'África', 'map'),
('region', 'asia', 'Asia', 'map'),
('region', 'europa', 'Europa', 'map'),

-- Categorías
('category', 'gastronomia', 'Gastronomía', 'utensils'),
('category', 'danza', 'Danza', 'music'),
('category', 'arte', 'Arte', 'palette'),
('category', 'historia', 'Historia', 'book'),
('category', 'musica', 'Música', 'music-note'),

-- Tonos
('tone', 'calido', 'Cálido', 'sun'),
('tone', 'vibrante', 'Vibrante', 'zap'),
('tone', 'documental', 'Documental', 'film')
ON CONFLICT DO NOTHING;

-- Habilitar RLS
ALTER TABLE cultural_projects_v2_2025_10_02_23_00 ENABLE ROW LEVEL SECURITY;
ALTER TABLE cultural_filters_v2_2025_10_02_23_00 ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para proyectos culturales
DROP POLICY IF EXISTS "Users can view own projects v2" ON cultural_projects_v2_2025_10_02_23_00;
DROP POLICY IF EXISTS "Users can insert own projects v2" ON cultural_projects_v2_2025_10_02_23_00;
DROP POLICY IF EXISTS "Users can update own projects v2" ON cultural_projects_v2_2025_10_02_23_00;
DROP POLICY IF EXISTS "Users can delete own projects v2" ON cultural_projects_v2_2025_10_02_23_00;

CREATE POLICY "Users can view own projects v2" ON cultural_projects_v2_2025_10_02_23_00
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects v2" ON cultural_projects_v2_2025_10_02_23_00
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects v2" ON cultural_projects_v2_2025_10_02_23_00
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects v2" ON cultural_projects_v2_2025_10_02_23_00
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas RLS para filtros
DROP POLICY IF EXISTS "Authenticated users can view filters v2" ON cultural_filters_v2_2025_10_02_23_00;

CREATE POLICY "Authenticated users can view filters v2" ON cultural_filters_v2_2025_10_02_23_00
    FOR SELECT USING (auth.role() = 'authenticated' OR auth.role() = 'anon');