import { HttpError } from "../utils/httpError.js";

const paymentMethods = new Set(["gcash", "maya", "card", "cod"]);
const sizes = new Set([38, 39, 40, 41, 42, 43, 44]);

export function validateOrderInput(input) {
  const { items, delivery, paymentMethod } = input ?? {};

  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, "Your cart is empty");
  }
  if (
    !delivery ||
    ![delivery.name, delivery.phone, delivery.address].every(
      (value) => typeof value === "string" && value.trim()
    )
  ) {
    throw new HttpError(400, "Please fill in your delivery details");
  }
  if (!paymentMethods.has(paymentMethod)) {
    throw new HttpError(400, "Invalid payment method");
  }

  for (const item of items) {
    if (!sizes.has(Number(item?.size))) {
      throw new HttpError(400, "Invalid size");
    }

    const quantity = Number(item?.qty);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new HttpError(400, "Invalid quantity");
    }
  }
}
