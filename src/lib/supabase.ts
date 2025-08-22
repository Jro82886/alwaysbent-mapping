import { createClient } from '@supabase/supabase-js';

// Get Supabase configuration from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://kjnxbyrlkxramnbjlphr.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqbnhieXJsa3hyYW1uYmpscGhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwOTQwMjQsImV4cCI6MjA2OTY3MDAyNH0.bZOp_bLXrBPNBNGH9C6k3Ej4fVZGWjkXtBZGYEGKqCE';

// Initialize Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

export { supabase, supabaseUrl, supabaseKey };