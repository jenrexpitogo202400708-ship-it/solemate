import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export function createOrderRepository(filePath) {
  function readOrders() {
    if (!existsSync(filePath)) return [];

    const orders = JSON.parse(readFileSync(filePath, "utf8"));
    if (!Array.isArray(orders)) {
      throw new Error("The orders data file must contain a JSON array.");
    }
    return orders;
  }

  function writeOrders(orders) {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, `${JSON.stringify(orders, null, 2)}\n`, "utf8");
  }

  return {
    findAll: readOrders,

    findById(id) {
      return readOrders().find((order) => order.id === id) ?? null;
    },

    create(order) {
      const orders = readOrders();
      orders.push(order);
      writeOrders(orders);
      return order;
    },

    save(updatedOrder) {
      const orders = readOrders();
      const index = orders.findIndex((order) => order.id === updatedOrder.id);
      if (index === -1) return null;

      orders[index] = updatedOrder;
      writeOrders(orders);
      return updatedOrder;
    },
  };
}
