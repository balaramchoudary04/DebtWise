import { createClient } from "@supabase/supabase-js";

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error("Set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in frontend/.env");
}

// Used for sign-in only. All data goes through the DebtWise API.
export const supabase = createClient(url, key, { auth: { flowType: "pkce" } });
