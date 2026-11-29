export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * The public site and the admin preview must keep working without a Supabase
 * project. When these two variables are present, auth and route protection
 * switch on automatically.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
