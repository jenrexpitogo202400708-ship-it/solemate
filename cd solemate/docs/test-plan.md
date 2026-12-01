# Test plan

Run `npm test` for backend tests and `npm run build` for a production frontend build.

The backend tests cover server-calculated prices, shipping totals, invalid sizes and quantities, and payment-state transitions. Before release, also test the product and order HTTP routes, Supabase-backed flows, and responsive layouts at narrow mobile, tablet, and desktop viewport widths.
