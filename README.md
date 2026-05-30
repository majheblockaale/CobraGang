# CobraGang

A personal, security-isolated media discovery and streaming front-end.
Next.js (App Router) + TypeScript + Tailwind. TMDB-powered metadata.
Playback is rendered inside a strictly sandboxed `<iframe>` so the host page
never executes third-party scripts and cannot be hijacked by pop-unders, ad
redirects, or `window.open` shenanigans.

> Intended for personal use. You are responsible for the legality of the
> content you stream through configured providers in your jurisdiction.

---

## 1. Quick start

```bash
# 1. install
npm install

# 2. configure
cp .env.example .env.local
# edit .env.local and paste your TMDB v3 API key OR v4 bearer token

# 3. run
npm run dev
# open http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

Type-check the whole project: `npm run typecheck`.

---

## 2. Environment configuration

`.env.local` (never committed):

| Variable           | Required | Notes                                                                                             |
|--------------------|----------|---------------------------------------------------------------------------------------------------|
| `TMDB_API_KEY`     | yes      | Either a v3 API key (≤ 40 chars) or a v4 bearer read-access token. Detected automatically.        |
| `EMBED_PROVIDERS`  | no       | Comma-separated allow-list of provider ids. Defaults to all built-ins. Ids: `vidsrc_to`, `vidsrc_xyz`, `twoembed`. |
| `EMBED_DEFAULT`    | no       | The provider id chosen first when the user opens the player. Defaults to the first allowed provider. |

Provider URL builders live in `src/lib/stream-sources.ts`. Add or remove a
provider in one place; the CSP `frame-src` allow-list in `next.config.ts` is
generated from this registry automatically.

The TMDB key is read **only** in server code (`src/lib/tmdb.ts`,
imported by route handlers and server components). It is never sent to the
client bundle.

---

## 3. Project layout

```
src/
├── app/
│   ├── layout.tsx              # global shell, header/footer
│   ├── page.tsx                # discover / search landing
│   ├── globals.css
│   ├── error.tsx               # client error boundary
│   ├── not-found.tsx
│   ├── watch/[type]/[id]/page.tsx   # server-rendered detail + player
│   └── api/
│       ├── search/route.ts     # GET /api/search?q=…
│       ├── details/route.ts    # GET /api/details?type=&id=
│       ├── episodes/route.ts   # GET /api/episodes?id=&season=
│       └── stream/route.ts     # GET /api/stream?type=&id=&season=&episode=&provider=
├── components/
│   ├── SearchClient.tsx        # debounced search input
│   ├── MediaGrid.tsx / MediaCard.tsx / SkeletonGrid.tsx
│   ├── SandboxedPlayer.tsx     # strict-sandbox iframe player
│   ├── NativeVideoPlayer.tsx   # HTML5 <video> + custom controls + HLS via hls.js
│   ├── EpisodeSelector.tsx     # TV season/episode picker
│   ├── PlayerShell.tsx         # picks embed vs direct stream, provider toggle
│   └── ErrorAlert.tsx
├── hooks/useDebounce.ts
└── lib/
    ├── env.ts                  # typed env access, fails loud on missing vars
    ├── types.ts                # MediaCard, MediaDetails, StreamResolution, …
    ├── tmdb.ts                 # server-only TMDB client
    └── stream-sources.ts       # embed-provider registry
```

---

## 4. Security breakdown

This project takes a hard line on isolating the host page from the ad-laden
ecosystems most streaming aggregators ship inside their embeds.

### 4.1 No client-side third-party JavaScript

The host page imports zero third-party tracking, analytics, or ad scripts.
The only optional third-party module is `hls.js`, which is bundled from npm
and runs entirely from the same origin — there is no remote script tag.

### 4.2 Strict iframe sandbox

`SandboxedPlayer` sets:

```html
sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
```

Specifically **omitted**:

- `allow-popups` — `window.open(...)` calls and `target="_blank"` clicks
  inside the embed are blocked by the browser. This neutralises the
  pop-under technique that ad networks use to deliver redirect pages.
- `allow-popups-to-escape-sandbox` — even if a popup were somehow created,
  it would inherit the sandbox restrictions and could not run scripts
  freely.
- `allow-top-navigation` — the embed cannot navigate the host tab. Ad
  scripts inside the embed cannot redirect the user away from CobraGang.
- `allow-modals` — `alert/confirm/prompt` from the embed is blocked.

`referrerPolicy="no-referrer"` is set on both the iframe and the route
fetches, so the third-party origin does not learn what page the user is
viewing.

### 4.3 Backend source isolation

All discovery traffic flows through Next.js route handlers
(`/api/search`, `/api/details`, `/api/stream`). The user's browser never
queries TMDB or the embed provider's discovery endpoints directly — it only
contacts the provider when it finally renders the player iframe. This keeps
the TMDB key off the client and means no third party sees the user's
search queries.

### 4.4 Content Security Policy

`next.config.ts` ships a strict CSP applied to every response:

- `default-src 'self'`
- `frame-src` allow-list generated from the embed-provider registry —
  unknown origins cannot be loaded as frames.
- `frame-ancestors 'none'` — this app cannot be embedded by anyone else.
- `connect-src 'self' https://api.themoviedb.org` — the client cannot
  exfiltrate XHR/fetch to arbitrary hosts.
- `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.

Additional headers: `X-Content-Type-Options: nosniff`,
`Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`,
`Permissions-Policy: camera=(), microphone=(), geolocation=()`.

### 4.5 Input validation

All API routes parse `type`, `id`, `season`, `episode`, and `provider`
through strict whitelists / `Number.parseInt` with finite-and-positive
checks before touching upstream services. Unknown provider ids fall back
to the default rather than constructing an arbitrary URL.

### 4.6 Failure modes

- TMDB outage → search/details return a 502 with a friendly message in
  the UI banner.
- Provider can't resolve a given title → `/api/stream` returns 404 with a
  visible inline alert in the player area; the rest of the UI keeps
  working.
- HLS stream incompatible with the browser → `NativeVideoPlayer` surfaces
  the error inside the player frame; the page does not crash.

---

## 5. Adding a new embed provider

Open `src/lib/stream-sources.ts` and add an `EmbedProvider`:

```ts
const myProvider: EmbedProvider = {
  id: "my_provider",
  label: "My Provider",
  host: "embed.example.com",
  build: ({ type, tmdbId, imdbId, season, episode }) => {
    if (type === "movie") return `https://embed.example.com/m/${tmdbId}`;
    if (season == null || episode == null) return null;
    return `https://embed.example.com/t/${tmdbId}/${season}/${episode}`;
  },
};
```

Append it to `ALL_PROVIDERS`. The CSP `frame-src` list and the in-UI
provider switcher pick it up automatically.

---

## 6. Direct-source playback

`PlayerShell` accepts either:

- `{ kind: "embed", url, provider }` — rendered with `SandboxedPlayer`.
- `{ kind: "direct", url, mime, provider }` — rendered with
  `NativeVideoPlayer` (HLS via `hls.js`, MP4 natively).

The default `/api/stream` implementation returns `embed`. If you wire up a
server-side extractor that yields a direct `.m3u8` / `.mp4` URL for a given
title, return a `direct` resolution and the front-end will use the custom
native player with full controls (play/pause, volume, seek, theater,
fullscreen). Extractors are intentionally not bundled — they are
provider-specific and brittle.
