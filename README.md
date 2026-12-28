# Arshdeep Rattan & Muskan — wedding invitation

A responsive wedding invitation and organizer portal built with React, Webpack, TypeScript, Tailwind CSS, Motion, and Supabase. The guest page is at `/`; the private organizer sign-in is at `/admin`.

## Local development

1. Install Node.js 20.19+ and npm.
2. Install project dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env` and fill in `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY`.
4. Start the frontend:

   ```sh
   npm run dev
   ```

   Webpack serves the invitation locally. Guest RSVPs are handled directly with the hosts; the site no longer accepts online submissions.

## Organizer portal

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
2. In Supabase Authentication, create an email/password user for each organizer and disable public sign-ups.
3. Add each organizer's Auth user to the allowlist from the SQL Editor:

   ```sql
   insert into public.wedding_organizers (user_id)
   select id from auth.users where email = 'organizer@example.com';
   ```

4. Add `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` to the frontend environment before building. The `/admin` portal uses Supabase authentication and row-level security to manage existing guest replies.

Guest replies are not submitted through the website. No Supabase service-role key is needed by the frontend.

## Wedding details and photographs

- Edit the names, date (ISO-8601 with timezone), invitation message, venue, address, and map link in [`src/config.ts`](./src/config.ts).
- Update the individual event dates/times and descriptions in the `events` array in that file.
- Replace the sample Unsplash URLs in `src/config.ts` and `src/HomePage.tsx` with your own optimized, appropriately licensed wedding photographs. The image descriptions (`alt`) should describe the replacement images.

## Quality checks

```sh
npm run build
npm run lint
```

The production build type-checks the browser app and generates Webpack's `dist/` output.
