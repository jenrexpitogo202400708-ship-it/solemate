import test from "node:test";
import assert from "node:assert/strict";

function verifyPayment(payment, order) {
  const amount =
    payment.totalAmount?.value ?? payment.amount;

  const currency =
    payment.totalAmount?.currency ?? payment.currency;

  const providerStatus =
    payment.paymentStatus ?? payment.status;

  return (
    payment.id === order.maya_checkout_id &&
    payment.requestReferenceNumber === order.id &&
    currency === "PHP" &&
    Number.isFinite(Number(amount)) &&
    Number(amount) > 0 &&
    Number(amount) === Number(order.total) &&
    providerStatus === "PAYMENT_SUCCESS"
  );
}

const order = {
  id: "test-order-001",
  maya_checkout_id: "test-checkout-001",
  total: 5500
};

const payment = {
  id: "test-checkout-001",
  requestReferenceNumber: "test-order-001",
  amount: 5500,
  currency: "PHP",
  paymentStatus: "PAYMENT_SUCCESS"
};

test("Successful payment", () => {
  assert.equal(verifyPayment(payment, order), true);
});

test("Cancelled payment", () => {
  assert.equal(
    verifyPayment({
      ...payment,
      paymentStatus: "PAYMENT_CANCELLED"
    }, order),
    false
  );
});

test("Incorrect payment amount", () => {
  assert.equal(
    verifyPayment({
      ...payment,
      amount: 100
    }, order),
    false
  );
});

test("Incorrect order reference", () => {
  assert.equal(
    verifyPayment({
      ...payment,
      requestReferenceNumber: "wrong-order"
    }, order),
    false
  );
});

test("Incorrect currency", () => {
  assert.equal(
    verifyPayment({
      ...payment,
      currency: "USD"
    }, order),
    false
  );
});