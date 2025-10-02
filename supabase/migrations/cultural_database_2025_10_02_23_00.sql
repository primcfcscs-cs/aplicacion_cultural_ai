-- Tabla para proyectos culturales
CREATE TABLE cultural_projects_2025_10_02_23_00 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title VARCHAR(255),
    cultural_theme VARCHAR(255),
    region VARCHAR(255),
    description TEXT,
    selected_regions TEXT[], -- Array de regiones seleccionadas
    selected_categories TEXT[], -- Array de categorías seleccionadas  
    selected_tones TEXT[], -- Array de tonos seleccionados
    uploaded_images TEXT[], -- Array de URLs de imágenes
    video_url TEXT,
    video_duration INTEGER, -- Duración en segundos
    map_location JSONB, -- Coordenadas y datos del mapa
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla para filtros culturales predefinidos
CREATE TABLE cultural_filters_2025_10_02_23_00 (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    filter_type VARCHAR(50) NOT NULL, -- 'region', 'category', 'tone'
    name VARCHAR(100) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insertar filtros predefinidos
INSERT INTO cultural_filters_2025_10_02_23_00 (filter_type, name, display_name, icon) VALUES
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
('tone', 'documental', 'Documental', 'film');

-- Habilitar RLS
ALTER TABLE cultural_projects_2025_10_02_23_00 ENABLE ROW LEVEL SECURITY;
ALTER TABLE cultural_filters_2025_10_02_23_00 ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para proyectos culturales
CREATE POLICY "Users can view own projects" ON cultural_projects_2025_10_02_23_00
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own projects" ON cultural_projects_2025_10_02_23_00
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects" ON cultural_projects_2025_10_02_23_00
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects" ON cultural_projects_2025_10_02_23_00
    FOR DELETE USING (auth.uid() = user_id);

-- Políticas RLS para filtros (solo lectura para todos los usuarios autenticados)
CREATE POLICY "Authenticated users can view filters" ON cultural_filters_2025_10_02_23_00
    FOR SELECT USING (auth.role() = 'authenticated');

-- Crear bucket para almacenamiento de archivos
INSERT INTO storage.buckets (id, name, public) VALUES ('cultural-media', 'cultural-media', true);

-- Políticas para el bucket
CREATE POLICY "Users can upload their own files" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'cultural-media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own files" ON storage.objects
    FOR SELECT USING (bucket_id = 'cultural-media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own files" ON storage.objects
    FOR DELETE USING (bucket_id = 'cultural-media' AND auth.uid()::text = (storage.foldername(name))[1]);