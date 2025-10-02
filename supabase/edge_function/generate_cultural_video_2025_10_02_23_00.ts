import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, X-Client-Info, apikey, Content-Type, X-Application-Name',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { 
      culturalTheme, 
      region, 
      description, 
      selectedRegions, 
      selectedCategories, 
      selectedTones,
      uploadedImages 
    } = await req.json()

    // Obtener API key de OpenAI desde secrets
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not found')
    }

    // Crear cliente Supabase con service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Obtener usuario autenticado
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      throw new Error('Usuario no autenticado')
    }

    // Generar prompt para OpenAI basado en los filtros culturales
    const prompt = `Crea un guión detallado para un video cultural sobre "${culturalTheme}" en la región "${region}".

Contexto cultural:
- Regiones seleccionadas: ${selectedRegions?.join(', ') || 'No especificado'}
- Categorías: ${selectedCategories?.join(', ') || 'No especificado'}  
- Tonos: ${selectedTones?.join(', ') || 'No especificado'}
- Descripción adicional: ${description || 'No especificado'}

El guión debe incluir:
1. Introducción cultural contextual
2. Narrativa principal con elementos visuales
3. Música y efectos de sonido sugeridos
4. Transiciones entre escenas
5. Duración estimada del video
6. Ubicaciones geográficas relevantes para el mapa

Formato de respuesta en JSON:
{
  "title": "Título del video",
  "script": "Guión completo del video",
  "duration": 120,
  "musicSuggestions": ["tipo de música 1", "tipo de música 2"],
  "visualEffects": ["efecto 1", "efecto 2"],
  "mapLocations": [{"name": "Ubicación", "lat": 0, "lng": 0, "description": "Descripción"}],
  "scenes": [{"time": "00:00-00:30", "description": "Descripción de la escena", "visuals": "Elementos visuales"}]
}`

    // Llamar a OpenAI API
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'Eres un experto en contenido cultural y creación de videos educativos. Respondes siempre en formato JSON válido.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7
      })
    })

    if (!openaiResponse.ok) {
      throw new Error(`OpenAI API error: ${openaiResponse.status}`)
    }

    const openaiResult = await openaiResponse.json()
    const generatedContent = JSON.parse(openaiResult.choices[0].message.content)

    // Simular URL de video generado (en una implementación real, aquí se generaría el video)
    const videoUrl = `https://example.com/videos/${user.id}/${Date.now()}.mp4`

    // Guardar proyecto en la base de datos
    const { data: project, error: dbError } = await supabase
      .from('cultural_projects_v2_2025_10_02_23_00')
      .insert({
        user_id: user.id,
        title: generatedContent.title,
        cultural_theme: culturalTheme,
        region: region,
        description: description,
        selected_regions: selectedRegions,
        selected_categories: selectedCategories,
        selected_tones: selectedTones,
        uploaded_images: uploadedImages,
        video_url: videoUrl,
        video_duration: generatedContent.duration,
        map_location: { locations: generatedContent.mapLocations }
      })
      .select()
      .single()

    if (dbError) {
      throw new Error(`Database error: ${dbError.message}`)
    }

    return new Response(
      JSON.stringify({
        success: true,
        project: project,
        generatedContent: generatedContent,
        videoUrl: videoUrl
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error generating cultural video:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})