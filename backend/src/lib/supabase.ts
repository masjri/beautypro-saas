import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY!; // service key for backend
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

// Service client (backend only — bypasses RLS)
export const supabaseAdmin = createClient(supabaseUrl, supabaseKey);

// Public client (for auth operations)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export { supabaseUrl, supabaseAnonKey };
