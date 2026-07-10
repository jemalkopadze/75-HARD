# Database Notes

## How to run the schema

1. Open your Supabase project.
2. Go to SQL Editor.
3. Copy the contents of `supabase/schema.sql`.
4. Paste it into a new SQL query.
5. Run the query.

The schema is written to be safe to rerun for tables, indexes, and policies.

## Environment variables

The app needs these variables in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
CRON_SECRET=your_random_cron_secret
SUPABASE_SERVICE_ROLE_KEY=your_server_only_service_role_key
```

`SUPABASE_SERVICE_ROLE_KEY` is only for the protected server cron route. Never expose it to client components.

## Auth URL settings

For password reset emails, configure Supabase Auth URL settings:

1. Open Supabase Dashboard.
2. Go to Authentication, then URL Configuration.
3. Set Site URL for local development:

```text
http://localhost:3000
```

4. Add these Redirect URLs:

```text
http://localhost:3000/auth/callback
http://localhost:3000/auth/callback?next=/reset-password
http://localhost:3000/reset-password
```

Password reset emails should use `/auth/callback?next=/reset-password` so Supabase can exchange the PKCE code before the reset form opens.

For production, also add the production site URL and matching production callback/reset-password redirect URLs.

### Auth email rate limits

If Supabase Auth returns `email rate limit exceeded`, it means the Supabase email sending limit was reached. This is not a database limit.

For development, email confirmation can be disabled in Supabase Auth settings. For production, configure custom SMTP so auth emails use your own email provider limits.

## Automatic missed-day restart

The app checks for missed days when protected pages load. This app-open fallback checks the authenticated user's active challenge and restarts it if a past day is incomplete.

A missed day means:

- The daily progress date is before today.
- `is_completed` is false.
- One or more required tasks are incomplete.

Required tasks are workout #1, workout #2, diet, water, and reading. Progress photo is optional and does not block day completion.

The old failed challenge and daily progress rows are kept for history. A new active challenge is created with `restart_count = previous restart_count + 1`.

Future improvement: store user timezone in `profiles` and calculate day boundaries per user timezone.

## Cron setup

The app includes this protected cron endpoint:

```text
/api/cron/check-challenges
```

Call it with:

```text
Authorization: Bearer your_random_cron_secret
```

In production, configure Vercel Cron or a Supabase scheduled function to call this endpoint once every night after midnight.

## Tables created

### `challenges`

Stores one 75 Hard challenge for a user, including start date, current day, status, and restart count.

Allowed `status` values:

- `active`
- `completed`
- `failed`

### `daily_progress`

Stores one daily progress row per challenge date, including task completion, water amount, pages read, optional weight, and optional progress photo URL.

There is a unique constraint on `challenge_id` and `date` so each challenge can only have one progress row for a specific day.

### `profiles`

Stores editable user profile data for Settings:

- `id`
- `display_name`
- `avatar_url`
- `created_at`
- `updated_at`

The `id` references the authenticated Supabase user id.

## Row Level Security

Row Level Security is enabled for all app tables.

Users can only select, insert, update, and delete challenge/progress rows where `user_id` matches their authenticated Supabase user id.

Users can only select, insert, update, and delete profile rows where `profiles.id` matches their authenticated Supabase user id.

## Storage

The schema also creates Supabase Storage buckets:

- `progress-photos` private
- `avatars` public for development

Progress photos are uploaded to this path format:

```text
{user_id}/{challenge_id}/{date}.{extension}
```

Storage policies allow users to select, insert, update, and delete only objects where the first path folder matches their authenticated user id.

The app creates a signed URL after upload and saves it to `daily_progress.progress_photo_url`.

Avatars are uploaded to this path format:

```text
{user_id}/avatar-{timestamp}.{extension}
```

Do not include the bucket name in the object path. The app already uploads through the `avatars` bucket.

Avatar setup steps:

1. Go to Supabase Storage.
2. Create a bucket named `avatars`.
3. For development, make the bucket public.
4. Run `supabase/schema.sql` in the SQL Editor to add policies.

Avatar storage policies allow authenticated users to read avatars, and allow users to upload, update, and delete only objects where the first path folder matches their authenticated user id.

The app saves the avatar object path in `profiles.avatar_url` and creates a fresh signed URL when the Settings page loads.
