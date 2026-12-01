# Code review checklist

- Keep routes, controllers, services, repositories, and validators focused on their layer.
- Validate all client input and calculate prices on the server.
- Do not add credentials, `.env` files, generated order data, or provider secrets.
- Preserve accessible labels, focus states, and touch-sized controls.
- Check layout behavior at mobile, tablet, and desktop widths.
- Run `npm test`, `npm run lint`, and `npm run build` for relevant changes.
