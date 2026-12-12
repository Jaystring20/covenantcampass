# Covenant Compass

A couples planning app. See [docs/PRODUCT_BRIEF.md](docs/PRODUCT_BRIEF.md) for the full brief. Each partner completes private assessments, then you reveal your results together and work through guided conversations, from intentional dating through marriage.

## Development

Requires Node.js 22 and [Bun](https://bun.sh).

```sh
bun install
cp .env.example .env   # then fill in your Supabase URL and publishable key
bun run dev            # http://localhost:8080
```

## Scripts

- `bun run dev`: development server
- `bun run build`: production build (set `NITRO_PRESET` to target a host, e.g. `vercel`)
- `bun run test`: unit tests
- `bun run lint`: lint

## Database

Schema changes live in `drizzle/migrations/`. Run them in order in the Supabase SQL Editor.

## Environment

See `.env.example`. Never commit `.env`.
