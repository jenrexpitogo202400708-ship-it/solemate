# Business rules

- The backend calculates line totals from the product catalog, not client-supplied prices.
- Supported shoe sizes are 38 through 44.
- A line quantity must be an integer from 1 to 10.
- An order requires delivery name, phone, address, and one supported payment method.
- The configured shipping fee is added to the server-calculated subtotal.
- Cash-on-delivery orders cannot be marked paid through the online payment endpoint.
- An already-paid order cannot be paid a second time.

Keep corresponding request validation and service tests together when these rules change.
