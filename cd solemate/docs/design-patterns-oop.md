# Design patterns and object responsibilities

- **Repository pattern:** `orderRepository` owns JSON file reads and writes; `productRepository` provides catalog access.
- **Service layer:** product and order services own filtering, checkout rules, totals, and payment-state transitions.
- **Factory:** `createOrder` centralizes construction of an order record.
- **Strategy:** payment status rules are selected by payment method in `paymentStatus.js`.
- **Controller/router separation:** controllers translate HTTP requests and responses; route modules only map paths to controller methods.

These are deliberately small modules around existing behavior rather than a framework or ORM layer.
