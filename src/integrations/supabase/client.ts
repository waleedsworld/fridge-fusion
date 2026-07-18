// Supabase browser client.
// Configure via .env (see .env.example). The anon/publishable key is safe to
// ship in the client — row-level security governs what it can actually touch —
// but we read it from the environment so each deploy can point at its own project.
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ?? "https://rnxkknyghjfaetynbyaz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJueGtrbnlnaGpmYWV0eW5ieWF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDIxMjgwOTUsImV4cCI6MjA1NzcwNDA5NX0.6-3UnEMsC5wlkSHmsMuZ8DbXQ31wLhQMvX1Q4UbcH4A";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);