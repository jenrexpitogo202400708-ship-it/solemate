# Database

The current storefront uses Supabase for frontend-backed product, account, and admin features. SQL setup and admin policies are in `backend/src/models/schema.sql` and `backend/src/models/admin.sql`.

The demo Express order API uses a JSON file repository at `backend/data/orders.json`. The file is created when the first order is saved and is ignored by Git. This is suitable only for local testing: it has no concurrent-write guarantees, backups, or multi-instance consistency.

For production, move order persistence behind the repository interface to a transactional database. Keep credentials in environment variables and never place service-role secrets in frontend variables.
