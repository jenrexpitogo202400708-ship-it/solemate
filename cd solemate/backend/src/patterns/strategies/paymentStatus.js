export function initialPaymentStatus(paymentMethod) {
  return paymentMethod === "cod" ? "pay on delivery" : "unpaid";
}

export function canPayOnline(paymentMethod) {
  return paymentMethod !== "cod";
}
