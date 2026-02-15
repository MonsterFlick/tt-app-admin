import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-key';

// Server-only — uses service role key (never exposed to client)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
