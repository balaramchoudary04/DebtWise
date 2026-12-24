import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error("Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env");
}

// Used for sign-in only. All data goes through the DebtWise API.
export const supabase = createClient(url, key, { auth: { flowType: "pkce" } });
