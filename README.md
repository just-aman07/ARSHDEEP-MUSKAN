# Arshdeep Rattan & Muskan — wedding invitation

A responsive wedding invitation and organizer portal built with React, Vite, TypeScript, Tailwind CSS, Motion, and Supabase. The guest page is at `/`; the private organizer sign-in is at `/admin`.

## Local development

1. Install Node.js 20.19+ and npm.
2. Install project dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env.local` and fill in the two public Supabase values. Add the private server values only to your local serverless-function environment (for example, Vercel CLI environment variables); do not add the service-role key to any `VITE_` variable.
4. Start the frontend:

   ```sh
   npm run dev
   ```

   Vite serves the invitation at `http://localhost:5173`. To exercise RSVP submission locally, run the app with Vercel CLI (`vercel dev`) or Netlify CLI (`netlify dev`) so the `/api/submit-rsvp` function is available.

## Connect Supabase

1. Create a Supabase project and copy its project URL and public anon/publishable key to `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql). This creates the RSVP table, organizer access function and policies, and a **private** audio bucket.
3. In Supabase Authentication, create an email/password user for each organizer. Disable public sign-ups in Authentication settings.
4. Add each organizer's Auth user to the allowlist from the SQL Editor:

   ```sql
   insert into public.wedding_organizers (user_id)
   select id from auth.users where email = 'organizer@example.com';
   ```

5. Set the same `SUPABASE_URL` and the project's **service-role** key as server-side environment variables in the deployment provider. `SUPABASE_AUDIO_BUCKET` is optional and defaults to `voice-messages`.
6. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as frontend build environment variables. Redeploy after setting environment variables.
7. Check `/admin` after deploying. A logged-in account not present in `wedding_organizers` receives no access to RSVP records, even if it is an authenticated Supabase user.

The public RSVP function validates input server-side and talks to Supabase using its server-only service key. Guest browsers cannot read, change, or enumerate RSVP records. Voice messages are size/type checked, stored in the private bucket, associated with their RSVP, and only served to allowlisted organizers through short-lived signed URLs. The Supabase service key bypasses RLS, so only the narrowly scoped serverless handler should ever use it.

## Wedding details and photographs

- Edit the names, date (ISO-8601 with timezone), invitation message, venue, address, and map link in [`src/config.ts`](./src/config.ts).
- Update the individual function dates/times and descriptions in the `events` array in that file. Adjust the RSVP reply-by text in `src/HomePage.tsx`.
- Replace the sample Unsplash URLs in `src/config.ts` and `src/HomePage.tsx` with your own optimized, appropriately licensed wedding photographs. The image descriptions (`alt`) should describe the replacement images.
- Change the sample contact email in `src/HomePage.tsx` before publishing.

## Deploy to Vercel

1. Import the project folder into Vercel (or run `vercel` from this directory).
2. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in Project Settings → Environment Variables. `SUPABASE_AUDIO_BUCKET` is optional.
3. Vercel detects the Vite frontend and the TypeScript handler in `api/submit-rsvp.ts`; `vercel.json` sends SPA routes to `index.html` without rewriting `/api/*`.
4. Deploy. Confirm the build passes, then test a guest reply and organizer login on the deployed URL.

## Deploy to Netlify

1. Import the project folder into Netlify, or run `netlify init`.
2. Use `npm run build` as the build command and `dist` as the publish directory. `netlify.toml` configures these settings and the serverless-function directory.
3. Set the same four required environment variables in Site configuration → Environment variables. `SUPABASE_AUDIO_BUCKET` is optional.
4. Deploy. Netlify routes `/api/submit-rsvp` to `netlify/functions/submit-rsvp.ts`; the final redirect serves the SPA routes.
5. Test a guest reply and organizer login on the deployed URL.

## Quality checks

```sh
npm run build
npm run lint
```

The production build type-checks the browser app and the Vercel/Netlify serverless handlers before generating the Vite `dist/` output.
