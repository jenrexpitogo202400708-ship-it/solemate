import { createOrderRecord } from "../../models/order.js";

export function createOrder({
  id,
  items,
  delivery,
  paymentMethod,
  shippingFee,
  createdAt,
}) {
  return createOrderRecord({
    id,
    items,
    delivery,
    paymentMethod,
    shippingFee,
    createdAt,
  });
}
