# Deployment

Lys is deployed on Vercel at `https://divijganjoo.me`, and also acts as the
gateway for the other public portfolios. See [ARCHITECTURE.md](./ARCHITECTURE.md)
for the application itself.

## Environment

The project intentionally avoids leaking secrets. The contact API uses the
Resend REST API. Add `.env.local` with the required keys (not included here):

```env
RESEND_API_KEY=your_resend_api_key
```

If `RESEND_API_KEY` is missing, builds still succeed but `POST /api/contact`
returns `503` until it is configured. `SITE_URL` is optional and defaults to
`https://divijganjoo.me`.

## Vercel

- Runtime: Bun `1.4.x` (`bunVersion` in `vercel.json`), Node `^26` declared in
  `package.json`.
- `vercel.json` sets `installCommand`, `buildCommand`, the contact function's
  `maxDuration`, the gateway rewrites and the rewrite-cache opt-out.
- Analyze the bundle with `bun run analyze`.

## Portfolio gateway

`divijganjoo.me` is the public entry point for several independently deployed
portfolios. Lys owns the domain and proxies the others by path:

| Prefix     | Origin                                            |
| ---------- | ------------------------------------------------- |
| `/arcadia` | `arcadia-web.divijganjoo2003.workers.dev/arcadia` |
| `/verse`   | `verse.divijganjoo2003.workers.dev/verse`         |

The downstream apps are built for the same prefix they are reached at, so the
prefix is preserved rather than stripped - their absolute asset URLs would
otherwise resolve against Lys. Rewrites are matched in order, and there is an
exact `/verse` rewrite before the `/verse/:path*` wildcard: an empty wildcard
expands to `/verse/`, which the Worker normalises back to `/verse`, producing a
self-redirect. Arcadia's root is the opposite case (it wants the trailing
slash), so it needs no exact rule. Verse's directory routes are also handled by
the wildcard because the Worker serves them at the slashless URL.

External rewrites are explicitly opted out of gateway caching
(`x-vercel-enable-rewrite-caching: 0`): Vercel honours upstream cache headers by
default on recent projects, and separately published HTML must not be held by
the gateway. The origins own their cache policy.

The `www` redirect is configured on the Vercel domain, not in this repository.
The private Verse authoring app is a separate origin and is never referenced
from this site.

Exegesis and Iris are not routed yet; their prefixes are reserved.
