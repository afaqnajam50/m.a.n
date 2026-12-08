import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://mggrdkktgsehnmvjgbmp.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_hBgsT2YPMZY3Y9AB85vk2g_tDIVP_PC';

export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith('https://') &&
    !SUPABASE_URL.includes('PASTE_YOUR') &&
    Boolean(SUPABASE_PUBLISHABLE_KEY) &&
    !SUPABASE_PUBLISHABLE_KEY.includes('PASTE_YOUR')
  );
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient) {
    cachedClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }
  return cachedClient;
}
