import { createClient } from '@supabase/supabase-js';

/*
  Same project settings as the original index.html.
  Only the Project URL and the publishable key belong in browser code.
  Never put a service_role/secret key here.
*/
export const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL || 'https://mggrdkktgsehnmvjgbmp.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY: string =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_hBgsT2YPMZY3Y9AB85vk2g_tDIVP_PC';

export const configured =
  SUPABASE_URL.startsWith('https://') &&
  !SUPABASE_URL.includes('PASTE_YOUR') &&
  !!SUPABASE_PUBLISHABLE_KEY &&
  !SUPABASE_PUBLISHABLE_KEY.includes('PASTE_YOUR');

export const sb = configured ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;

export const safeName = (n: string) => n.replace(/[^a-zA-Z0-9._-]/g, '_');
export const timeLabel = (s: string) => {
  try {
    return new Date(s).toLocaleString();
  } catch {
    return '';
  }
};
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

export type Asset = { id: string; title: string | null; asset_type: string; public_url: string; storage_path?: string; created_at: string };
export type DbProject = { id: string; title: string; description: string | null; live_url: string; image_url: string; tags: string | null; created_at: string; storage_path?: string };
export type Software = { id: string; title: string; description: string | null; version: string | null; live_url: string | null; file_name: string; storage_path: string; created_at: string };
export type Conversation = { id: string; visitor_id: string; subject: string | null; created_at: string };
export type Message = { id: string; sender_id: string; body: string | null; created_at: string; attachment_name: string | null; attachment_path: string | null };
