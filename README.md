# FinTrack

A self-hostable personal finance tracker built with Next.js. Track income, expenses, budgets, and recurring transactions across multiple accounts — all stored locally in SQLite.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![SQLite](https://img.shields.io/badge/SQLite-local-blue)
![Docker](https://img.shields.io/badge/Docker-ready-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **Multiple account types** — checking, savings, crypto, stocks, PPR, shared
- **Income & expense tracking** with categories
- **Recurring transactions** — auto-generates entries for subscriptions, salary, etc.
- **Budgets** — set monthly/weekly/yearly limits per category with progress tracking
- **Dashboard** — net worth, monthly trends, spending breakdown, recent activity
- **Dark mode** — fintech-inspired dark UI with neutral tones
- **Self-hostable** — single Docker container, SQLite database, no external dependencies

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16 (App Router, Server Actions) |
| Language | TypeScript |
| Database | SQLite via better-sqlite3 |
| ORM | Drizzle ORM |
| UI | Tailwind CSS v4, Radix UI primitives |
| Charts | Recharts |
| Icons | Lucide React |
| Font | IBM Plex Sans |

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Local Development

```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Seed default categories and accounts
npm run db:seed

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:push` | Push schema changes to SQLite |
| `npm run db:seed` | Seed default data |
| `npm run db:studio` | Open Drizzle Studio (DB GUI) |

## Docker

### Docker Compose (recommended)

```bash
docker compose up -d
```

### Docker Build

```bash
docker build -t fintrack .
docker run -p 3000:3000 -v fintrack-data:/app/data fintrack
```

Data is persisted in the `fintrack-data` volume.

## Project Structure

```
src/
├── actions/        # Server actions (CRUD operations)
├── app/            # Next.js pages (dashboard, transactions, accounts, categories, budgets)
├── components/     # UI components
│   ├── ui/         # Base components (button, card, dialog, etc.)
│   ├── layout/     # App shell, sidebar, top bar
│   ├── dashboard/  # Dashboard widgets
│   ├── accounts/   # Account forms and cards
│   ├── categories/ # Category management
│   ├── budgets/    # Budget forms
│   └── transactions/ # Transaction forms
├── db/             # Database schema, connection, seed, recurring engine
└── lib/            # Utilities, constants, icon mapping
```

## Recurring Transactions

When you mark a transaction as recurring, it becomes a template. The engine automatically generates actual transaction entries for each interval (weekly/monthly/yearly) that has passed. This runs on every page load so totals stay accurate without any background jobs or cron.

- **Edit template** → future generated entries update automatically
- **Delete template** → all generated children are removed
- **Stop recurring** → template becomes a regular transaction

## License

MIT
