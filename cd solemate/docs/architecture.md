# Architecture

The repository is split into two independently runnable workspaces:

```text
backend/
  src/
    config/          environment configuration
    controllers/     HTTP request and response handling
    middleware/      shared error and 404 handling
    models/          product and order domain data
    patterns/        factories, strategies, observers, and provider adapters
    repositories/    product catalog and order persistence
    routes/          Express route declarations
    services/        catalog and order business rules
    utils/           errors and logging
    validators/      request validation
  tests/
frontend/
  src/
    api/             API clients
    components/
    context/         authentication and cart state
    pages/
docs/
postman/
```

Requests flow from a route to a controller, then into a service. Services use repositories and domain helpers; controllers do not implement business rules. The backend currently persists local demo orders as JSON under `backend/data/`.

The frontend remains a React/Vite application. Vite proxies local `/api` calls to the Express server, and its layout uses responsive breakpoints for small screens and desktop widths.

The order service uses a factory for order creation, a strategy for payment-state rules, a provider adapter for demo payment confirmation, and observers for order lifecycle events.
