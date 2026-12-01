import { initialPaymentStatus } from "../patterns/strategies/paymentStatus.js";

export function createOrderRecord({
  id,
  items,
  delivery,
  paymentMethod,
  shippingFee,
  createdAt,
}) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  return {
    id,
    items,
    delivery: {
      name: delivery.name.trim(),
      phone: delivery.phone.trim(),
      address: delivery.address.trim(),
    },
    paymentMethod,
    subtotal,
    shipping: shippingFee,
    total: subtotal + shippingFee,
    paymentStatus: initialPaymentStatus(paymentMethod),
    createdAt,
  };
}
