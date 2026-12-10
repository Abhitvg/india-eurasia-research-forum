# India Eurasia Research Forum (IERF)

Website of the India Eurasia Research Forum, live at https://www.indiaeurasia.org.

Next.js (App Router), React, TypeScript, Tailwind CSS, hosted on Vercel.

## Run it

Needs Node.js 22 or newer.

```bash
npm ci
cp .env.example .env.local   # fill in what you need
npm run dev                  # http://localhost:3000
npm run check                # lint, type check, tests, production build
```

## How content works

All text lives in `src/data/content.json`. Editors sign in at `/admin`; saving commits that file to the
repository and Vercel redeploys the site.

- Sign-in is checked on the server. The session lasts 8 hours and ends for everyone if the password changes.
- Two people editing different things at once are merged. Editing the same field is reported, not overwritten.
- Article HTML is cleaned, and the content is validated, before anything is committed.
- Uploads accept JPG, PNG, GIF and WebP up to 4 MB.

## Layout

| Path | Contents |
| --- | --- |
| `app/` | Pages and API routes |
| `lib/` | Sessions, GitHub access, validation, merging, sanitising |
| `src/components/` | Page components (`admin/` is the editor) |
| `src/data/` | Site content and map data |
| `tests/` | Unit tests (`npm test`) |

## Environment variables

See `.env.example`. Never commit real values.
