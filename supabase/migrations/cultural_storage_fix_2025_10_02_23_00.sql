-- Crear bucket para almacenamiento de archivos (si no existe)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('cultural-media', 'cultural-media', true)
ON CONFLICT (id) DO NOTHING;

-- Eliminar políticas existentes si existen
DROP POLICY IF EXISTS "Users can upload their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own files" ON storage.objects;

-- Crear nuevas políticas para el bucket
CREATE POLICY "cultural_users_can_upload" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'cultural-media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "cultural_users_can_view" ON storage.objects
    FOR SELECT USING (bucket_id = 'cultural-media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "cultural_users_can_delete" ON storage.objects
    FOR DELETE USING (bucket_id = 'cultural-media' AND auth.uid()::text = (storage.foldername(name))[1]);