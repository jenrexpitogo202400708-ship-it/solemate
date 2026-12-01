import assert from "node:assert/strict";
import test from "node:test";
import { createOrderService } from "../src/services/orderService.js";

function makeService() {
  const orders = [];
  const orderRepository = {
    findAll: () => [...orders],
    findById: (id) => orders.find((order) => order.id === id) ?? null,
    create: (order) => {
      orders.push(order);
      return order;
    },
    save: (updatedOrder) => {
      const index = orders.findIndex((order) => order.id === updatedOrder.id);
      if (index === -1) return null;
      orders[index] = updatedOrder;
      return updatedOrder;
    },
  };
  const productRepository = {
    findById: (id) =>
      Number(id) === 1
        ? { id: 1, brand: "Adidas", name: "Samba OG", price: 5999 }
        : null,
  };

  return createOrderService({
    orderRepository,
    productRepository,
    shippingFee: 100,
    idFactory: () => "SM-123456",
    clock: () => new Date("2026-01-01T00:00:00.000Z"),
  });
}

test("creates an order using catalog prices and the configured shipping fee", () => {
  const service = makeService();
  const order = service.create({
    items: [{ productId: 1, size: 40, qty: 2, price: 1 }],
    delivery: { name: " Alex ", phone: " 555 ", address: " Main St " },
    paymentMethod: "gcash",
  });

  assert.equal(order.subtotal, 11998);
  assert.equal(order.shipping, 100);
  assert.equal(order.total, 12098);
  assert.equal(order.items[0].price, 5999);
  assert.equal(order.delivery.name, "Alex");
  assert.equal(order.paymentStatus, "unpaid");
});

test("rejects unsupported sizes and quantities", () => {
  const service = makeService();
  const input = {
    items: [{ productId: 1, size: 35, qty: 1 }],
    delivery: { name: "Alex", phone: "555", address: "Main St" },
    paymentMethod: "cod",
  };

  assert.throws(() => service.create(input), {
    status: 400,
    message: "Invalid size",
  });

  assert.throws(
    () =>
      service.create({
        ...input,
        items: [{ productId: 1, size: 40, qty: 11 }],
      }),
    { status: 400, message: "Invalid quantity" }
  );
});

test("marks online orders paid and prevents paying cash-on-delivery orders", () => {
  const service = makeService();
  const base = {
    items: [{ productId: 1, size: 40, qty: 1 }],
    delivery: { name: "Alex", phone: "555", address: "Main St" },
  };

  service.create({ ...base, paymentMethod: "gcash" });
  assert.equal(service.pay("SM-123456").paymentStatus, "paid");
  assert.throws(() => service.pay("SM-123456"), {
    status: 400,
    message: "Order is already paid",
  });

  const codService = makeService();
  codService.create({ ...base, paymentMethod: "cod" });
  assert.throws(() => codService.pay("SM-123456"), {
    status: 400,
    message: "Cash on delivery does not need online payment",
  });
});
