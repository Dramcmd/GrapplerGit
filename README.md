# Grappler

**Grappler helps Brazilian Jiu-Jitsu athletes organize their jiu-jitsu life:** training, techniques, goals and competitions in one place.

It's personal first. The social side exists to help athletes find training partners, join sessions with people they're connected to, and organize the events they want to see, like a women's open mat.

## Features

- **Dashboard:** your active goals, recent training and technique library at a glance.
- **Sessions:** post a 1-on-1 session (sparring, drilling, positional, open mat, technique study) or join someone else's to find a training partner.
- **Techniques:** a personal technique library with position, category, video link, proficiency, times drilled and tags.
- **Goals:** track milestones like belt promotions, competitions, fitness and consistency, with progress.
- **Highlights:** your competition record (event, result, division, weight class, gi or no-gi, photos). You can hide it from your public profile.
- **Events:** upcoming competitions and events. You can add your own.
- **Community and Feed:** find and follow athletes, join teams, and share posts with likes and comments.
- **Profile:** belt and stripes, academy, years training, weight class and social links, with a public profile page.

## Getting started

Requires Node.js 20+.

```bash
npm install      # first time only: downloads dependencies
npm run dev      # starts the dev server at http://localhost:5173 (Ctrl+C to stop)
```

Other scripts: `npm run build` (production build into `dist/`), `npm run preview` (serve that build), `npm run lint`.

## Data and auth (local mode)

`src/api/db.js` is a drop-in replacement for the Base44 SDK client. It keeps the same API (`db.auth`, `db.entities.<Name>.list/filter/get/create/update/delete`, `db.integrations.Core`), but:

- **Storage:** records are saved in the browser's `localStorage` (keys prefixed `grappler:`). To reset all data, clear site data for `localhost:5173`.
- **Auth:** a single local user (`Local Athlete`) is always signed in.
- **Schemas:** entity definitions live in `src/api/entities/*.json`. Their `default` values are applied on create.
- **File uploads** (`UploadFile`) are stored inline as data URLs. Keep them small, because `localStorage` holds about 5 MB.
- **`InvokeLLM`** (school lookup, events news feed) has no local backend and returns an empty result.

To move to a real backend, re-implement `src/api/db.js` with the same method signatures. No page code needs to change.

## Roadmap

- **Real backend and accounts:** so users share data and can actually connect, match for sessions and follow each other. Right now data lives only in your browser.
- **Community events:** let users create and organize events like open mats (for example, a women's open mat) that others can find and join.
- **Competition timeline:** past results, upcoming registrations and future targets in one view.
- **AI features:** bring back the BJJ news feed and school lookup.
- **Deployment:** host the app publicly.

## Notes

- Originally built on Base44 and exported. The Base44 SDK has been replaced by the local data layer described above.
- `src/components/sessions/CreateSessionModal.jsx` was missing from the export and was rebuilt.

## Project layout

```
src/
  api/db.js            local data layer (replaces the Base44 SDK)
  api/entities/        entity schemas
  pages/               routed pages (registered in pages.config.js)
  components/          feature components + components/ui (shadcn)
  lib/AuthContext.jsx  local auth provider
  Layout.jsx           app shell / navigation
```
