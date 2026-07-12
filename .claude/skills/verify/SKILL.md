---
name: verify
description: Build, launch, and drive postgrex to verify a change end-to-end in the running app.
---

# Verifying postgrex changes

## Launch

```bash
docker compose up -d        # postgres 17 on 5432 (postgres/postgres), seeds `demo` db
npm run dev                 # Express + Vite middleware on http://localhost:3000
```

A "Port 24678 is already in use" HMR warning is harmless if `server listening on http://localhost:3000` prints.

## Drive (headless browser)

Claude-in-Chrome may be unavailable; Playwright works. Install it in the scratchpad
(`npm init -y && npm install playwright`) and launch with the system browser:

```js
chromium.launch({ channel: "chrome", headless: true })
```

- Fresh sessions redirect to `/connect`. Fill Host `localhost`, Port `5432`,
  Database `demo`, User `postgres`, Password `postgres` via `getByLabel`, click Connect.
- The session lives in an httpOnly cookie — save `ctx.storageState({ path: "state.json" })`
  after connecting and reuse it in later scripts.
- Routes match the sidebar: `/databases`, `/roles`, `/tables`, etc. (see `client/App.tsx`).

## Gotchas

- Drawers/dialogs animate ~500ms; wait before screenshots.
- Base-ui `Switch` renders a hidden checkbox that receives the `id`/`name`; target
  `getByRole("switch")` for clicks, and read state via the `data-checked` attribute
  (`aria-checked` is not set).
- Pre-existing console error on the databases page: base-ui "expected a native <button>
  because the `nativeButton` prop is true" from a `render={<Button />}` trigger — not
  caused by new changes.
- Pre-existing tsc error in `client/components/query/query-toolbar.tsx` (`asChild` prop).
