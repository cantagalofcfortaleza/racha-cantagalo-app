import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mtikqbdypgsryoxbqcea.supabase.co';
// IMPORTANTE: Aqui usamos a ANON KEY no frontend. NUNCA exponha a SERVICE_ROLE_KEY no frontend!
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im10aWtxYmR5cGdzcnlveGJxY2VhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNTQ4MzYsImV4cCI6MjA5NDYzMDgzNn0.wycP6YsmNol6Z2HmXKzCIzJ8ySwxsW-ypnAbLg-rOwg'; 
// A chave verdadeira foi inserida com sucesso.

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
