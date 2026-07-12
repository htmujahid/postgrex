# postgrex

A local, single-user PostgreSQL GUI client. Run it against your own database
and get a fast, keyboard-friendly web UI for browsing schemas, running
queries, and managing your cluster — no account, no server to deploy, no
telemetry.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/screenshot-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="public/screenshot-light.png">
  <img src="public/screenshot-light.png" alt="postgrex overview dashboard">
</picture>

## Quick start

```sh
npx postgrex
```

This starts a local server on **http://localhost:3003**. Open it in your
browser and connect with your PostgreSQL credentials.

Use a different port with `PORT`:

```sh
PORT=8080 npx postgrex
```

## Features

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/screenshot-tables-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="public/screenshot-tables-light.png">
  <img src="public/screenshot-tables-light.png" alt="postgrex tables browser">
</picture>

- **Schema browser** — tables, views, materialized views, foreign tables,
  indexes, sequences, functions, procedures, triggers, rules, policies, types,
  domains, operators and more, across every schema in the database.
- **Cluster management** — databases, roles, tablespaces, and replication
  slots.
- **SQL editor** — run arbitrary queries against the connected database.
- **Terminal** — a `psql`-style console in the browser.
- **Import / Export** — move data in and out of tables.
- **Monitoring** — live activity, locks, and cumulative statistics.
- **Administration** — server configuration, connections, backups, and logs.

## Requirements

- Node.js 20 or later
- A reachable PostgreSQL server (local or remote)

## Notes

postgrex is built for **local, single-user use**: it runs on your machine,
serves one browser at a time, and holds your connection credentials in an
encrypted, httpOnly cookie for the life of the session — nothing is written
to disk or sent anywhere else. It isn't designed to be exposed to the network
or shared across multiple concurrent users.

## Development

Requires [Docker](https://www.docker.com/) for a local PostgreSQL instance.

```sh
npm install
docker compose up -d   # postgres on :5432, seeded with a demo database
npm run dev            # http://localhost:3003
```

Other scripts:

```sh
npm run build   # emits dist/client + dist/server
npm run start   # runs the production build
npm run lint    # oxlint
```
