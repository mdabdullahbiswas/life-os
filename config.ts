// The project address and the "publishable" key are meant to be public:
// they are visible in every browser, and Supabase's own rules keep the data safe.
// To point the app at another Supabase project, set VITE_SUPABASE_URL and
// VITE_SUPABASE_PUBLISHABLE_KEY in Vercel instead of editing this file.
export const SUPABASE_URL: string =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ??
  "https://cqvuebkhbyhmffbcihls.supabase.co";

export const SUPABASE_KEY: string =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
  "sb_publishable_ZcztpVrsOcRv8DAzQCNxNQ_fzr7i0ZH";
