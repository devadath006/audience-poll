import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configured = Boolean(url && key && !url.includes("YOUR_") && !key.includes("YOUR_"));
export const supabase = configured ? createClient(url, key) : null;

// Anonymous, per-browser voter id (one vote per browser per round).
export function getVoterId() {
  let id = localStorage.getItem("poll_voter_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("poll_voter_id", id);
  }
  return id;
}
