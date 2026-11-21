import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://burhugaferwbmkpnbwyp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1cmh1Z2FmZXJ3Ym1rcG5id3lwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MzQ4NzEsImV4cCI6MjExMDExMDg3MX0.p0AoLzXN5YPtyCWoiOHSNSchtg6_qpQnPxnCahJBfRU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);