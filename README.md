# Nettle Index Frontend

Single-page React application for browsing and managing “entries” in the Nettle community. The UI currently talks to the legacy Flask API but is being prepped to consume the new FastAPI backend.

## Features

- Auth0-powered login/logout using the SPA SDK (`@auth0/auth0-react`).
- Main listing page with search and tag filtering (`GET /entries?search=&tags=`).
- Entry creation form with client-side image resizing + tag selection (`POST /submit_entry`).
- Entry editing/deletion with preview support (`PUT` / `DELETE /entry/{id}`).
- Shared layout/top bar widgets, flash messages, and small component library (forms, tag selector, search bar).

## Tech Stack

- [Create React App](https://create-react-app.dev/) + React hooks.
- Auth0 SPA SDK for authentication.
- Plain CSS modules for styling.
- Service worker registration enabled (`serviceWorkerRegistration.register()`).

## Environment Variables

Create a `.env` (or `.env.local`) in `frontend/` and provide:

```
REACT_APP_API_BASE_URL=<FastAPI URL, e.g. http://localhost:5000>
REACT_APP_AUTH0_DOMAIN=<your Auth0 domain>
REACT_APP_AUTH0_CLIENT_ID=<your SPA client id>
REACT_APP_AUDIENCES=resident,woffer,visitor
REACT_APP_DEFAULT_AUDIENCE=resident
```

`REACT_APP_API_BASE_URL` must point at whichever backend (legacy Flask or the new FastAPI) implements the following endpoints: `/entries`, `/tags`, `/submit_entry`, `/entry/{id}`.

## Development

```bash
cd frontend
pnpm install        # or npm install
pnpm start          # runs CRA dev server on http://localhost:3000
```

For production builds run `pnpm run build`. CRA’s default lint/test commands still work (`pnpm test`, `pnpm run lint`).

## API Shape Expected by the UI

Entries are rendered as:

```json
{
  "id": "uuid",
  "name": "Stue",
  "description": "Felles stue …",
  "owner": "Tor",
  "time_added": "2024-12-20",
  "image_url": "https://…",
  "tags": ["Location"]
}
```

`GET /entries` should respond with `{ "entries": [...], "all_tags": ["tag1", ...] }`. FastAPI returns the richer `EntryOut` shape (audience IDs, icon metadata); the UI normalizes this down to the fields above.

## Auth Notes

- Tokens are cached in `localStorage`, refresh tokens are enabled, and redirects return to the same origin.
- When connecting to the new FastAPI backend, ensure it exposes compatible Auth0 settings (`AUTH0_DOMAIN`, `AUTH0_AUDIENCE`) and supports the same scopes (`openid profile email offline_access`).
