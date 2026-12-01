import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.js";

function createMemoryOrderRepository() {
  const orders = [];

  return {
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
}

test("API routes list products and create, retrieve, and pay for orders", async (t) => {
  const app = createApp({
    orderRepository: createMemoryOrderRepository(),
    shippingFee: 100,
    observers: [],
  });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const productsResponse = await fetch(`${baseUrl}/api/products?search=samba`);
  assert.equal(productsResponse.status, 200);
  assert.deepEqual(
    (await productsResponse.json()).map((product) => product.name),
    ["Samba OG"]
  );

  const createResponse = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ productId: 2, size: 40, qty: 1 }],
      delivery: { name: "Test User", phone: "555-0100", address: "Main St" },
      paymentMethod: "gcash",
    }),
  });
  assert.equal(createResponse.status, 201);
  const order = await createResponse.json();
  assert.equal(order.subtotal, 5999);
  assert.equal(order.shipping, 100);
  assert.equal(order.total, 6099);
  assert.equal(order.paymentStatus, "unpaid");

  const getResponse = await fetch(`${baseUrl}/api/orders/${order.id}`);
  assert.equal(getResponse.status, 200);
  assert.equal((await getResponse.json()).id, order.id);

  const payResponse = await fetch(`${baseUrl}/api/orders/${order.id}/pay`, {
    method: "POST",
  });
  assert.equal(payResponse.status, 200);
  assert.equal((await payResponse.json()).paymentStatus, "paid");
});

test("API routes return clear errors for invalid and missing resources", async (t) => {
  const app = createApp({
    orderRepository: createMemoryOrderRepository(),
    observers: [],
  });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const invalidOrder = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [] }),
  });
  assert.equal(invalidOrder.status, 400);
  assert.equal((await invalidOrder.json()).error, "Your cart is empty");

  const missingOrder = await fetch(`${baseUrl}/api/orders/unknown`);
  assert.equal(missingOrder.status, 404);
  assert.equal((await missingOrder.json()).error, "Order not found");
});
