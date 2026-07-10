# Deployment

## Local production check

Run these before deploying:

```bash
npm run lint
npm run build
```

## Environment variables

Required:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
CRON_SECRET=
```

Also supported/used:

```env
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is used when present, otherwise the app falls back to `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

`SUPABASE_SERVICE_ROLE_KEY` is server-only and required by `/api/cron/check-challenges`. Never expose it in client code.

## Supabase setup checklist

- Run `supabase/schema.sql` in the Supabase SQL Editor.
- Confirm Row Level Security policies are created.
- Confirm Auth email settings are configured.
- Confirm Storage buckets exist.

## Storage buckets

Create these buckets:

- `avatars`
- `progress-photos` if progress photo upload is used

Checklist:

- `avatars` bucket exists.
- `progress-photos` bucket exists if used.
- Storage policies from `supabase/schema.sql` exist.
- For development, `avatars` can be public.
- `progress-photos` is private and uses signed URLs.

## Supabase Auth redirect URLs

For local development:

Site URL:

```text
http://localhost:3000
```

Redirect URLs:

```text
http://localhost:3000/auth/callback
http://localhost:3000/auth/callback?next=/reset-password
http://localhost:3000/reset-password
```

For production:

Vercel Site URL:

```text
https://YOUR-VERCEL-DOMAIN.vercel.app
```

Vercel Redirect URLs:

```text
https://YOUR-VERCEL-DOMAIN.vercel.app/auth/callback
https://YOUR-VERCEL-DOMAIN.vercel.app/auth/callback?next=/reset-password
https://YOUR-VERCEL-DOMAIN.vercel.app/reset-password
https://YOUR-VERCEL-DOMAIN.vercel.app/login
https://YOUR-VERCEL-DOMAIN.vercel.app/register
```

Netlify Site URL:

```text
https://YOUR-NETLIFY-SITE.netlify.app
```

Netlify Redirect URLs:

```text
https://YOUR-NETLIFY-SITE.netlify.app/auth/callback
https://YOUR-NETLIFY-SITE.netlify.app/auth/callback?next=/reset-password
https://YOUR-NETLIFY-SITE.netlify.app/reset-password
```

## Cron endpoint

Endpoint:

```text
/api/cron/check-challenges
```

Header:

```text
Authorization: Bearer <CRON_SECRET>
```

Run once every night after midnight using Vercel Cron or another scheduler.

If using Vercel Cron, call:

```text
GET /api/cron/check-challenges
```

With this header:

```text
Authorization: Bearer YOUR_CRON_SECRET
```

If your Vercel plan does not support the desired cron setup, the app-open fallback still checks missed days when a user opens the app.

## Vercel deployment steps

1. Push project to GitHub.
2. Go to Vercel.
3. Import GitHub repository.
4. Use the Next.js framework preset.
5. Add environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
CRON_SECRET=
```

6. Add any optional env vars used by your deployment:

```env
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

7. Deploy.

## Netlify deployment steps

1. Push project to GitHub.
2. Go to Netlify.
3. Import the GitHub repository.
4. Let Netlify detect the Next.js framework.
5. Use this build command:

```bash
npm run build
```

6. Add environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
CRON_SECRET=
```

7. Add any optional env vars used by your deployment:

```env
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

8. Deploy.

No `netlify.toml` is required for the current app because Netlify detects Next.js and uses the Next.js runtime automatically.
