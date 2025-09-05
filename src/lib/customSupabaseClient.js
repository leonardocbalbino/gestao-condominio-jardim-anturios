import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dgaciwwkxqcdomsbwfgh.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRnYWNpd3dreHFjZG9tc2J3ZmdoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5MjgyNzQsImV4cCI6MjA3MjUwNDI3NH0.C804ETG2DJ1tYcPwZsmQX-gWUaXmtMCR7PNPeP0q0yc';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);