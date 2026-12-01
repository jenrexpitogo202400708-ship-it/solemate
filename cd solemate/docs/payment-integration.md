# Payment integration

The UI contains test/demo payment flows in `frontend/src/api/payment.js`. The Express order API uses the adapter in `backend/src/patterns/providers/demoPaymentProvider.js`; it only changes an order's demo payment state and does not capture or transfer funds.

Before enabling real payments, add a provider adapter on the backend, verify provider webhooks server-side, make checkout idempotent, and avoid storing card numbers or security codes. Keep sandbox and production credentials separate.
