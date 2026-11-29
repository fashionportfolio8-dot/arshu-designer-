import './config.js';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.0';
const config = typeof window !== 'undefined' ? window : {};
export const SUPABASE_URL = config.ARSHU_SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = config.ARSHU_SUPABASE_ANON_KEY || '';
export const isConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && /^https:\/\//.test(SUPABASE_URL));
export const supabase = isConfigured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
