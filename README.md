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
npx usepostgrex
```

This starts a local server on **http://localhost:3003**. Open it in your
browser and connect with your PostgreSQL credentials.

Use a different port with `PORT`:

```sh
PORT=8080 npx usepostgrex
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

## Future improvements

Ideas under consideration, not yet implemented:

- **Command palette (Cmd+K)** — fuzzy jump to any page, table, or object.
- **Dashboard charts** — connection count, cache hit ratio, transaction rate,
  and table size growth over time.
- **SSL/TLS and SSH tunnel support** — connect to databases behind a bastion
  or requiring encrypted connections (RDS, Supabase, Cloud SQL, etc.).
- **Inline editable data grid** — edit table rows directly, with a generated
  SQL preview before committing.
- **Query editor upgrades** — saved queries, query history, multi-tab
  queries, and a visual `EXPLAIN ANALYZE` plan viewer.
- **Global search** — search across table/column/function/index names
  cluster-wide, not just per-page.
- **Scheduled backups** — recurring backup triggers, not just on-demand.
- **ER diagram view** — auto-generated schema diagrams with foreign key
  edges.
- **pg_stat_statements integration** — surface slow queries by total time and
  call count.
- **Vacuum/bloat advisor** — table and index bloat estimates with one-click
  `VACUUM`/`ANALYZE`.
- **Schema diff** — compare two schemas (or against a snapshot) and generate
  a DDL migration script.

## Notes

postgrex is built for **local, single-user use**: it runs on your machine,
serves one browser at a time, and holds your connection credentials in an
encrypted, httpOnly cookie for the life of the session — nothing is written
to disk or sent anywhere else. It isn't designed to be exposed to the network
or shared across multiple concurrent users.
