# Enso Ledger

A modern, mobile-first expense sharing app inspired by Splitwise. Built with Next.js 15, Turborepo, and deployed on Vercel.

## Features

- ✅ Mobile-first PWA (installable like a native app)
- ✅ Real-time expense sharing and splitting
- ✅ Smart debt simplification
- ✅ Group management with invite codes
- ✅ Multi-currency support
- ✅ Receipt uploads
- ✅ Analytics and charts
- ✅ Dark mode support

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Radix UI
- **Database**: Vercel Postgres (Drizzle ORM)
- **Auth**: NextAuth.js v5 (Email Magic Link)
- **Monorepo**: Turborepo
- **Package Manager**: Bun
- **Linting/Formatting**: Biome

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed (v1.1.29 or later)
- Node.js 20+ (for compatibility)
- A Vercel account (for database and deployment)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd enso-ledger
```

2. Install dependencies:
```bash
bun install
```

3. Set up environment variables (see below)

4. Run database migrations:
```bash
cd packages/db
bun run db:push
```

5. Start the development server (runs both web and API):
```bash
bun run dev
```

- **Web:** [http://localhost:3000](http://localhost:3000)
- **API:** [http://localhost:3002](http://localhost:3002) (used by web via `NEXT_PUBLIC_API_URL`, default in dev)

The web app sends the session user id as `x-user-id` to the API. Regenerate API routes after changing controllers: `cd apps/api && bun run tsoa:routes`.

## Environment Variables

The following environment variables are required for the application to run.

**Where to put them:** Prefer **`.env.local`** (gitignored) for secrets like `NEXTAUTH_SECRET`. Put it in **`apps/web`** so the Next.js app can load it when running via turbo (Next.js reads env from the app directory). You can instead use a root `.env` and symlink it to `apps/web/.env.local`, or use a tool like `dotenv-cli` to load the root file before running.

Create a `.env.local` (or `.env`) file with:

```env
DATABASE_URL=          # Vercel Postgres connection string
NEXTAUTH_SECRET=       # Random secret for NextAuth.js (generate with: openssl rand -base64 32)
NEXTAUTH_URL=          # Your app URL (http://localhost:3000 for dev, https://yourdomain.com for prod)
RESEND_API_KEY=        # Resend API key for email invites
VERCEL_BLOB_STORAGE_TOKEN=  # Vercel Blob storage token for receipt uploads
EXCHANGERATE_API_KEY=  # ExchangeRate API key for currency conversion
```

### Getting API Keys

- **DATABASE_URL**: Create a Vercel Postgres database in your [Vercel dashboard](https://vercel.com/dashboard)
- **NEXTAUTH_SECRET**: Generate a random secret (can use `openssl rand -base64 32` or any secure random string generator)
- **NEXTAUTH_URL**: Your application URL
  - Development: `http://localhost:3000`
  - Production: `https://yourdomain.com`
- **RESEND_API_KEY**: Sign up at [resend.com](https://resend.com) and get your API key from the dashboard
- **VERCEL_BLOB_STORAGE_TOKEN**: Create a Vercel Blob store in your [Vercel dashboard](https://vercel.com/dashboard/stores)
- **EXCHANGERATE_API_KEY**: Sign up at [exchangerate-api.com](https://www.exchangerate-api.com/) for free tier (no credit card required)

## Project Structure

```
enso-ledger/
├── apps/
│   ├── web/              # Next.js application (UI + NextAuth)
│   └── api/              # REST API (Express + TSOA controllers, codegen routes)
├── packages/
│   ├── ui/               # Shared UI components (Radix UI + Tailwind)
│   ├── db/               # Database schema and migrations (Drizzle)
│   ├── api-types/        # Zod schemas, OpenAPI types, balance calculations
│   └── config/           # Shared configs (TypeScript, Biome, Tailwind)
├── turbo.json            # Turborepo configuration
└── package.json          # Root package.json with workspaces
```

**API architecture (like futurity-1):** All REST routes live in **controllers** under `apps/api/src/controllers/`. Routes are **code-generated** from controller decorators via TSOA (`bun run tsoa:routes` in `apps/api`). Do not add `route.ts` in the Next.js app for API logic; the web app calls the API server with `x-user-id` from the session.

## Available Scripts

- `bun run dev` - Start all apps in development mode
- `bun run build` - Build all apps and packages
- `bun run lint` - Lint all packages
- `bun run format` - Format code with Biome
- `bun run check` - Check code with Biome

## Development

### Adding a New Package

1. Create the package directory in `packages/`
2. Add `package.json` with proper name (e.g., `@enso-ledger/package-name`)
3. Update root `package.json` workspaces if needed
4. Run `bun install` to link packages

### Database Migrations

```bash
cd packages/db
bun run db:generate    # Generate migration files
bun run db:push        # Push schema changes (dev)
bun run db:migrate     # Run migrations (production)
bun run db:studio      # Open Drizzle Studio
```

## Deployment

The app is designed to deploy to Vercel:

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Vercel will automatically detect the Turborepo structure
4. Deploy!

## License

MIT
