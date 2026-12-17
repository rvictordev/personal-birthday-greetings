# Personal Birthday Greetings

A small birthday experience built with Astro, with a Payload CMS app in the same pnpm workspace.

## Requirements

- Node.js 22.23.5 or newer
- pnpm 11 (the workspace declares pnpm 11.25.0)

## Getting started

From this project directory, install the workspace dependencies:

```sh
pnpm install
```

The Payload app needs a local environment file. Copy the example:

```powershell
Copy-Item cms/.env.example cms/.env
```

Set a long, random value for `PAYLOAD_SECRET` in `cms/.env`. The example uses a local SQLite database at `cms/cms.db`.

Public birthday wishes and photo uploads use Upstash rate limits in production. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in the CMS environment, or use the Vercel integration names `UPSTASH_REDIS_PERSONAL_BIRTHDAY_GREETINGS_KV_REST_API_URL` and `UPSTASH_REDIS_PERSONAL_BIRTHDAY_GREETINGS_KV_REST_API_TOKEN`. The token must allow writes; a read-only token cannot run the rate limiter. The limits are 3 wishes and 15 photo uploads per hour per IP. Local development skips these limits when the Upstash variables are absent.

Media uploads use Vercel Blob in production. Create a Blob store for the Vercel project and set its `BLOB_READ_WRITE_TOKEN` environment variable. The Payload adapter stays disabled in local development unless this token is present, so local uploads continue to use the local filesystem.

Start both apps from the project directory:

```sh
pnpm dev
```

- Birthday experience (Astro): <http://localhost:4321>
- Payload CMS: <http://localhost:3000>
- Payload admin: <http://localhost:3000/admin>

The birthday experience is a static Astro page. The Payload app currently runs alongside it as a separate CMS application.

## Useful commands

Run these from the project directory:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Astro site and Payload app together |
| `pnpm --filter web dev` | Start only the Astro site |
| `pnpm --filter cms dev` | Start only the Payload app |
| `pnpm --filter web build` | Build the Astro site into `web/dist/` |
| `pnpm --filter cms build` | Build the Payload/Next.js app |

## Birthday site assets

- Gallery and slider images: `web/public/images/`
- Background music: `web/public/audio/`
- Main experience and interactions: `web/src/components/BirthdayExperience.astro`
- Experience styles: `web/src/styles/birthday-experience.css`

Files in `web/public` are served from the site root. For example, `web/public/images/photo.webp` is referenced in the site as `/images/photo.webp`.

The final-screen photo ribbon loops its images. To add a photo, add its WebP file to `web/public/images/` and add a matching `<figure>` to both `.memory-ribbon__set` elements in `BirthdayExperience.astro`, keeping the image order the same in each set.

## Environment and local files

Keep secrets in `cms/.env`; do not commit it. Local databases, generated build output, dependencies, and local Payload uploads are ignored by Git. The project-level `.gitignore` documents these rules.
