import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://gdxwfnnktulujdxahzln.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

if (!SUPABASE_PUBLISHABLE_KEY || SUPABASE_PUBLISHABLE_KEY === "YOUR_SUPABASE_ANON_KEY") {
  console.warn("Supabase VITE_SUPABASE_PUBLISHABLE_KEY is not configured. Please add it to your .env file.");
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

console.log("Supabase Client initialized with URL:", SUPABASE_URL);

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});