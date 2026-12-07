# Audience Poll (React + Supabase)

Banner -> Start -> options A/B/C/D (radio) -> Submit. Live results page at `/results`.
Admin reset (PIN protected) starts a new round, reusable any number of times.
© All rights reserved AICC

## Setup
1. Create a project at https://supabase.com
2. Supabase Dashboard > SQL Editor > paste and run `supabase/schema.sql`
   (change the admin PIN `change-me-1234` first, or update it later).
3. Dashboard > Project Settings > API: copy the Project URL and the `anon` public key.
4. Open `.env` and paste them:
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
5. Run:
   npm install
   npm run dev

Voters open `/`. Show `/results` on a big screen.
Reset: on `/results` click "Reset poll", enter the admin PIN, confirm.

## Deploy
Netlify/Vercel work out of the box (`_redirects` / `vercel.json` included).
Add the same two env variables in the host's settings.

## Tables
- poll_state: current round (one row)
- votes: one vote per voter per round
- poll_admin: admin PIN (no public access)
Writes go only through the functions cast_vote and reset_poll; the anon key cannot edit tables directly.
