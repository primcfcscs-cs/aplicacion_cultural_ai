import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hbahzdmqsmbqhtozwnuc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhiYWh6ZG1xc21icWh0b3p3bnVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0Mzk3NTMsImV4cCI6MjA3NTAxNTc1M30.l-_mDSf-E0WL4nbtY387XqshgS1GUZYDQBK99iXVsJs'

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";
