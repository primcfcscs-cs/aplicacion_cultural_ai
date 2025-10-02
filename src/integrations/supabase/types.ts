export interface CulturalProject {
  id: string;
  user_id: string;
  title: string | null;
  cultural_theme: string | null;
  region: string | null;
  description: string | null;
  selected_regions: string[] | null;
  selected_categories: string[] | null;
  selected_tones: string[] | null;
  uploaded_images: string[] | null;
  video_url: string | null;
  video_duration: number | null;
  map_location: any | null;
  created_at: string;
  updated_at: string;
}

export interface CulturalFilter {
  id: string;
  filter_type: 'region' | 'category' | 'tone';
  name: string;
  display_name: string;
  icon: string | null;
  is_active: boolean;
  created_at: string;
}

export interface MapLocation {
  name: string;
  lat: number;
  lng: number;
  description: string;
}

export interface GeneratedContent {
  title: string;
  script: string;
  duration: number;
  musicSuggestions: string[];
  visualEffects: string[];
  mapLocations: MapLocation[];
  scenes: Array<{
    time: string;
    description: string;
    visuals: string;
  }>;
}