# Buddy Script

A full-stack conversion of the static "Buddy Script" HTML/CSS template (Login, Registration, Feed) into a working Next.js application with real authentication, a protected social feed, posts with public/private visibility, comments, one level of replies, and likes (with "who liked" visibility) at the post/comment/reply level.

## Tech stack

- **Next.js 16** (App Router, TypeScript) — single full-stack app, Route Handlers for the API
- **PostgreSQL + Prisma ORM** — relational schema for users/posts/comments/replies/likes
- **JWT session cookie** (`jose` + `bcryptjs`) — httpOnly, signed, no external auth provider
- **Cloudflare R2** — post image uploads (S3-compatible object storage, not local disk — required for serverless deploys)
- **SWR** — client-side data fetching/caching for the feed, comments, replies, likers
- Original template CSS (Bootstrap + hand-authored `common.css`/`main.css`/`responsive.css`) served as static files from `public/assets`, loaded via `<link>` tags — the design was intentionally **not** rebuilt or restyled

## Getting started (local dev)

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL, JWT_SECRET, CLOUDFLARE_*
npx prisma migrate dev
npm run dev
```

Requires a running PostgreSQL instance. `DATABASE_URL` in `.env.example` points at a local Postgres by default; swap in a Neon (or any Postgres) connection string for a hosted DB.

### Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string (use Neon's **pooled** connection string in production — serverless functions need connection pooling) |
| `DIRECT_URL` | Direct (non-pooled) connection string, used only by `prisma migrate deploy` — PgBouncer/Neon's pooler doesn't support the advisory lock Prisma Migrate needs. In Neon this is the same string as `DATABASE_URL` minus `-pooler` in the hostname |
| `JWT_SECRET` | Random 32+ byte secret signing the session cookie. Generate with `openssl rand -base64 32` |
| `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_ACCESS_KEY_ID` / `CLOUDFLARE_SECRET_ACCESS_KEY` / `CLOUDFLARE_BUCKET_NAME` / `CLOUDFLARE_PUBLIC_URL` | R2 bucket + S3 API credentials for post image uploads |
| `NEXT_PUBLIC_APP_URL` | Used for a same-origin check on mutating requests (defense-in-depth CSRF mitigation) |

## Features implemented

**Auth**
- Register (first name, last name, email, password) and login, both against `bcryptjs`-hashed passwords
- Session is a signed JWT in an httpOnly, `SameSite=Lax`, secure-in-prod cookie — no server-side session store needed
- `proxy.ts` (Next 16's renamed `middleware.ts`) protects `/feed` and redirects logged-in users away from `/login`/`/register`; every mutating API route independently re-verifies the session too (proxy alone isn't trusted as the only gate)
- Generic "Invalid email or password" on login (doesn't reveal which part was wrong); register does return a distinct "email already exists" message, a standard and accepted trade-off for signup flows

**Feed**
- Cursor-paginated feed (`createdAt`+`id` cursor, not offset — indexed for scale), newest first
- A post is visible if it's `PUBLIC`, or if the viewer is the author (`PRIVATE`) — enforced at the query level on every list/read endpoint, not filtered client-side
- Create post: text + optional image upload (Cloudinary) + Public/Private selector
- Edit/Delete post: owner only
- Like/unlike posts, comments, and replies (idempotent toggle, one `@@unique([targetId, userId])` row per like) with a live count and a "liked by" modal listing likers, lazily fetched on open
- Comments on posts, one level of replies on comments (matching the template's nested comment markup), each independently likeable with their own likers list
- Comment/reply lists are paginated and lazy-loaded ("View more comments" / "View N replies") rather than loading a post's entire comment tree with the feed

## Architecture decisions worth knowing about

- **Three separate like tables** (`PostLike`, `CommentLike`, `ReplyLike`) instead of one polymorphic `Reaction` table — Prisma has no native polymorphic relations, and three small tables keep each `@@unique(targetId, userId)` constraint clean instead of juggling nullable FK columns.
- **`cuid()` primary keys**, not autoincrement ints — avoids leaking row counts and pairs naturally with cursor pagination.
- **Feed query** filters `visibility = PUBLIC OR authorId = me` using indexes on `Post(visibility, createdAt)` and `Post(authorId, createdAt)`, sized for a "millions of posts" feed rather than an offset-paginated `SKIP`/`LIMIT`.
- **No N+1 on like state**: a page's `likedByMe` flags and like/comment counts are computed with one batched query per page (`WHERE postId IN (...)`) plus Prisma's `_count`, not one query per post.
- **Route Handlers, not Server Actions**, for the whole API surface — a consistent, independently-testable REST-ish surface (`/api/posts`, `/api/posts/:id/comments`, `/api/comments/:id/replies`, etc.), each re-checking auth + ownership + visibility itself.
- **Image upload** goes straight to Cloudflare R2 from the Route Handler (`PutObject`), never touching local disk — required since serverless functions have no durable filesystem.

## What's intentionally out of scope

The brief explicitly allows ignoring most non-functional design elements. Kept visible-but-inert where the template shows them (so nothing reads as silently half-built), or dropped outright where porting them added no functional value:

- Video/Event/Article composer buttons — visible, no-op (only Photo + text posting is wired)
- "Forgot password?", "Sign in with Google" — decorative, not wired to anything real
- Chat, friend requests, notifications dropdown, the "stories" row — dropped from the ported feed page entirely (no backing models); the original template's separate mobile hamburger drawer for these was dropped too
- "Save Post" / "Turn On Notification" / "Hide" in the post `···` menu — visible, no-op; only **Edit** and **Delete** are wired, and only for the post's own author
- Share button/count — visual only, not backed by a model
- Rate limiting — not implemented; recommended follow-up (e.g. `@upstash/ratelimit` or Vercel's Edge rate limiting) given the serverless deploy target

One deliberate UX fix on top of the original design: the template hides its entire desktop nav below 991px and expects a separate mobile drawer (with its own JS) to take over navigation, which wasn't ported. Rather than leave mobile users unable to reach their profile/logout, the nav stays visible at every width (see the comment in `app/globals.css`).

## Known trade-offs / things a next iteration would add

- Image mime-type is checked by the browser-reported `Content-Type` header, not by sniffing file magic bytes server-side.
- No background job / worker queue — likes and comments write synchronously in the request path, which is fine at this scale but wouldn't be the first thing to reach for at true "millions of posts" write volume.
- No automated test suite — everything in this build was verified via a real Postgres instance, direct API calls, and headless-browser interaction (Playwright) rather than unit/integration tests.
