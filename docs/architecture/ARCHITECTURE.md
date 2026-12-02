# LiveCast architecture

LiveCast is a monorepo with a Next.js web app, an Express API, and a shared UI
package. PostgreSQL holds accounts and stream data. Socket.IO delivers chat
and presence events to the browser.

| Component | Responsibility |
| --- | --- |
| Next.js | Discovery, profiles, accounts, Creator Studio, and demo chat rooms |
| Express | Authentication, authorization, stream lifecycle, discovery, and history |
| PostgreSQL and Prisma | Accounts, drafts, stream status, and durable chat data |
| Socket.IO and Redis | Chat events, presence, rate limits, and metadata caching |
| Caddy | Public HTTPS and routing for hosted deployments |

The demo uses one API replica. Chat moderation and ordering depend on local
room membership and queues. See the [operations guide](../operations/PRODUCTION.md).

The planned Creator Studio browser will publish video to MediaMTX over WebRTC.
MediaMTX will serve viewers and write recordings to a persistent volume. The
API will manage who can publish or watch and save recording metadata in
PostgreSQL so creator profiles can link to available replays.

See the [browser streaming plan](./BROWSER_STREAMING.md) for the lifecycle and
local and cloud demo setups.
