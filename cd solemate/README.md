# SoleMate

SoleMate is a React storefront with a separate Express API. The project is organized as npm workspaces so the frontend and backend keep independent dependencies and responsibilities.

## Repository layout

- `frontend/` contains the Vite app, pages, components, context, and API clients.
- `backend/` contains Express routes and the config, controller, service, repository, model, middleware, validation, and utility layers.
- `docs/` contains architecture, integration, business-rule, and contribution notes.
- `postman/` contains the API collection and a safe example environment.

See [docs/architecture.md](./docs/architecture.md) for the full map.

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer

## Setup

```sh
npm install
```

Copy `frontend/.env.example` to the project root as `.env`, then set the Supabase URL and publishable key. Copy `backend/.env.example` to `backend/.env` to override the API defaults. Never commit either `.env` file.

## Run

Run the frontend and backend in separate terminals:

```sh
npm run dev
npm run dev:backend
```

The Vite server proxies `/api` requests to `http://localhost:3000`. To build the frontend, run `npm run build`. To run backend tests, run `npm test`.

## Environment

The frontend reads `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optionally `VITE_API_BASE_URL`. The backend reads `PORT`, `SHIPPING_FEE`, and `ORDERS_FILE`.

## Notes

- Online payment flows in this project are test/demo integrations. Do not treat them as production payment processing.
- The backend's JSON order repository is a local development store. Use a managed database for production deployments.
