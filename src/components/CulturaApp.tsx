import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { CulturalFilter } from '@/integrations/supabase/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload, 
  Play, 
  Save, 
  Share, 
  Download, 
  Link, 
  Settings, 
  Star,
  Video,
  Globe,
  FolderOpen,
  MapPin
} from 'lucide-react';

const CulturaApp = () => {
  const [filters, setFilters] = useState<CulturalFilter[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>(['asia', 'europa']);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['arte', 'historia']);
  const [selectedTones, setSelectedTones] = useState<string[]>(['calido', 'vibrante']);
  const [culturalTheme, setCulturalTheme] = useState('');
  const [region, setRegion] = useState('');
  const [description, setDescription] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentProject, setCurrentProject] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadFilters();
  }, []);

  const loadFilters = async () => {
    try {
      const { data, error } = await supabase
        .from('cultural_filters_v2_2025_10_02_23_00')
        .select('*')
        .eq('is_active', true)
        .order('filter_type', { ascending: true });

      if (error) throw error;
      setFilters(data || []);
    } catch (error) {
      console.error('Error loading filters:', error);
    }
  };

  const toggleFilter = (filterType: string, filterName: string) => {
    switch (filterType) {
      case 'region':
        setSelectedRegions(prev => 
          prev.includes(filterName) 
            ? prev.filter(r => r !== filterName)
            : [...prev, filterName]
        );
        break;
      case 'category':
        setSelectedCategories(prev => 
          prev.includes(filterName) 
            ? prev.filter(c => c !== filterName)
            : [...prev, filterName]
        );
        break;
      case 'tone':
        setSelectedTones(prev => 
          prev.includes(filterName) 
            ? prev.filter(t => t !== filterName)
            : [...prev, filterName]
        );
        break;
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileUrls = Array.from(files).map(file => URL.createObjectURL(file));
      setUploadedImages(prev => [...prev, ...fileUrls]);
    }
  };

  const generateVideo = async () => {
    if (!culturalTheme || !region) {
      toast({
        title: "Campos requeridos",
        description: "Por favor completa el tema cultural y la región",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate_cultural_video_2025_10_02_23_00', {
        body: {
          culturalTheme,
          region,
          description,
          selectedRegions,
          selectedCategories,
          selectedTones,
          uploadedImages
        }
      });

      if (error) throw error;

      setCurrentProject(data.project);
      setVideoTitle(data.generatedContent.title);
      
      toast({
        title: "Video generado exitosamente",
        description: "Tu video cultural ha sido creado"
      });
    } catch (error: any) {
      toast({
        title: "Error al generar video",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const saveToGoogleDrive = async () => {
    if (!currentProject) {
      toast({
        title: "No hay proyecto",
        description: "Primero genera un video",
        variant: "destructive"
      });
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('save_to_google_drive_2025_10_02_23_00', {
        body: {
          projectId: currentProject.id,
          fileName: `${videoTitle || 'video_cultural'}.mp4`,
          fileUrl: currentProject.video_url
        }
      });

      if (error) throw error;

      toast({
        title: "Guardado en Google Drive",
        description: "El video se ha guardado exitosamente"
      });
    } catch (error: any) {
      toast({
        title: "Error al guardar",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const getFiltersByType = (type: string) => {
    return filters.filter(f => f.filter_type === type);
  };

  const isFilterSelected = (filterType: string, filterName: string) => {
    switch (filterType) {
      case 'region':
        return selectedRegions.includes(filterName);
      case 'category':
        return selectedCategories.includes(filterName);
      case 'tone':
        return selectedTones.includes(filterName);
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Globe className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">Cultura</span>
            </div>

            {/* Navigation */}
            <nav className="flex items-center space-x-8">
              <a href="#" className="text-foreground hover:text-primary transition-colors">Inicio</a>
              <a href="#" className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">Explorar</a>
              <a href="#" className="text-foreground hover:text-primary transition-colors">Crear</a>
              <a href="#" className="text-foreground hover:text-primary transition-colors">Perfil</a>
            </nav>

            {/* Upload Button */}
            <Button className="cultural-button-primary">
              <Upload className="w-4 h-4 mr-2" />
              Subir
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Cultural Filters */}
          <div className="cultural-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Filtros culturales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Regions */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Regiones</h3>
                <div className="flex flex-wrap gap-2">
                  {getFiltersByType('region').map((filter) => (
                    <Badge
                      key={filter.id}
                      variant={isFilterSelected('region', filter.name) ? "default" : "secondary"}
                      className={`cultural-filter-button cursor-pointer ${
                        isFilterSelected('region', filter.name) ? 'active' : ''
                      }`}
                      onClick={() => toggleFilter('region', filter.name)}
                    >
                      {filter.name === 'global' && <Globe className="w-3 h-3 mr-1" />}
                      {filter.display_name}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Categorías</h3>
                <div className="flex flex-wrap gap-2">
                  {getFiltersByType('category').map((filter) => (
                    <Badge
                      key={filter.id}
                      variant={isFilterSelected('category', filter.name) ? "default" : "secondary"}
                      className={`cultural-filter-button cursor-pointer ${
                        isFilterSelected('category', filter.name) ? 'active' : ''
                      }`}
                      onClick={() => toggleFilter('category', filter.name)}
                    >
                      {filter.display_name}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Tones */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Tonos</h3>
                <div className="flex flex-wrap gap-2">
                  {getFiltersByType('tone').map((filter) => (
                    <Badge
                      key={filter.id}
                      variant={isFilterSelected('tone', filter.name) ? "default" : "secondary"}
                      className={`cultural-filter-button cursor-pointer ${
                        isFilterSelected('tone', filter.name) ? 'active' : ''
                      }`}
                      onClick={() => toggleFilter('tone', filter.name)}
                    >
                      {filter.display_name}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </div>

          {/* Center Column - Video Creation */}
          <div className="cultural-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Creación de video</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Image Upload Area */}
              <div className="cultural-upload-area">
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-16 h-16 bg-secondary rounded-lg flex items-center justify-center">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground mb-1">
                      Arrastra y suelta tus imágenes
                    </p>
                    <p className="text-xs text-muted-foreground mb-4">
                      o usa el botón para seleccionar archivos
                    </p>
                    <label htmlFor="file-upload">
                      <Button variant="secondary" className="cursor-pointer">
                        <FolderOpen className="w-4 h-4 mr-2" />
                        Elegir archivos
                      </Button>
                    </label>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      PNG, JPG • hasta 10 imágenes
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div>
                  <Input
                    placeholder="Elige un tema (p.ej. 'Fiestas tradicionales')"
                    value={culturalTheme}
                    onChange={(e) => setCulturalTheme(e.target.value)}
                    className="bg-input"
                  />
                  <label className="text-xs text-muted-foreground mt-1 block">Tema cultural</label>
                </div>

                <div>
                  <Input
                    placeholder="Selecciona una región"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="bg-input"
                  />
                  <label className="text-xs text-muted-foreground mt-1 block">Región o país</label>
                </div>

                <div>
                  <Textarea
                    placeholder="Describe el enfoque cultural, narrativa, música, ritmo..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="bg-input min-h-[100px]"
                  />
                  <label className="text-xs text-muted-foreground mt-1 block">Descripción / guía creativa</label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4">
                <div className="flex space-x-2">
                  <Button variant="secondary" size="sm">
                    <Settings className="w-4 h-4 mr-2" />
                    Ajustes
                  </Button>
                  <Button variant="secondary" size="sm">
                    <Star className="w-4 h-4 mr-2" />
                    Vista previa
                  </Button>
                </div>
                <Button 
                  className="cultural-button-primary"
                  onClick={generateVideo}
                  disabled={isGenerating}
                >
                  <Video className="w-4 h-4 mr-2" />
                  {isGenerating ? 'Generando...' : 'Generar Video'}
                </Button>
              </div>
            </CardContent>
          </div>

          {/* Right Column - Preview */}
          <div className="cultural-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Vista previa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Video/Map Preview */}
              <div className="relative aspect-video bg-secondary rounded-lg overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-background/80 rounded-full flex items-center justify-center">
                    <Play className="w-8 h-8 text-foreground ml-1" />
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 flex items-center space-x-2 text-xs text-foreground bg-background/80 px-2 py-1 rounded">
                  <MapPin className="w-3 h-3" />
                  <span>San Francisco</span>
                </div>
                <div className="absolute bottom-4 right-4 text-xs text-foreground bg-background/80 px-2 py-1 rounded">
                  00:38 / 02:10
                </div>
              </div>

              {/* Video Title */}
              <div>
                <Input
                  placeholder="Introduce un título"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className="bg-input"
                />
                <label className="text-xs text-muted-foreground mt-1 block">Título del video</label>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm">
                  <Save className="w-4 h-4 mr-2" />
                  Guardar
                </Button>
                <Button variant="secondary" size="sm">
                  <Share className="w-4 h-4 mr-2" />
                  Compartir
                </Button>
                <Button variant="secondary" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Descargar
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={saveToGoogleDrive}
                  disabled={!currentProject}
                >
                  <Link className="w-4 h-4 mr-2" />
                  Google Drive
                </Button>
              </div>
            </CardContent>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CulturaApp;