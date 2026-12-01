import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const defaultOrdersFile = fileURLToPath(
  new URL("../../data/orders.json", import.meta.url)
);

function readNonNegativeNumber(name, fallback) {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} must be a non-negative number.`);
  }
  return value;
}

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

export const config = Object.freeze({
  port,
  shippingFee: readNonNegativeNumber("SHIPPING_FEE", 100),
  ordersFile: resolve(process.env.ORDERS_FILE ?? defaultOrdersFile),
});
