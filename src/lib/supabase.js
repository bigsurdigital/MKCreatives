import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
// Put the project's *publishable* key here (sb_publishable_...) or the legacy anon key.
// Both are safe in the browser: Row Level Security decides what they can do.
// NEVER put the secret / service_role key in the website.
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// null until .env.local (or the GitHub secrets) are filled in.
export const supabase = url && key ? createClient(url, key) : null;
