# AHHio

AHHio is an Arabic, RTL marketplace built with React, Vite, and Supabase.

## Requirements

- Node.js 20.6 or newer
- npm
- A Supabase project

## Local development

Copy `.env.example` to `.env` and fill in the values for your services. Vite reads the
`VITE_` settings for the website; keep service-role and WhatsApp credentials server-side
and never add the `VITE_` prefix to them.

Use the Supabase anon/publishable key in `VITE_SUPABASE_ANON_KEY` only. Never expose a
service-role key or WhatsApp token in a `VITE_` variable.

```bash
npm install
npm run dev
```

## WhatsApp worker

The WhatsApp worker sends queued order messages through the WhatsApp Cloud API. Configure
`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `REDIS_URL`, and `WHATSAPP_API_VERSION` in
`.env`, then run it as a separate, continuously running process:

```bash
npm run worker:whatsapp
```

For Vercel, configure the server-only credentials in the project's environment settings.
The worker itself must run on a host that supports a continuously running Node.js process.

On Windows PowerShell, if package scripts are blocked, run the project with:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
npm run dev
```

You can also use:

```powershell
npm.cmd run dev
```

## Production build

```bash
npm run build
npm run preview
```

Vite writes the production site to `dist/`. Vercel can deploy this repository with the Vite preset, `npm run build` as the build command, and `dist` as the output directory. The rewrite in `vercel.json` supports React Router routes.

## Supabase deployment

1. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel for every environment you deploy (Preview and Production).
2. Run `supabase/rls.sql` in the Supabase SQL Editor.
3. Set the production site URL and allowed authentication redirect URLs in Supabase Auth settings.
4. Verify customer and vendor registration, checkout, and order status updates against the deployed project before opening traffic.
