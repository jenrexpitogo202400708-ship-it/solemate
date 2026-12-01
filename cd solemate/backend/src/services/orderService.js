import { canPayOnline } from "../patterns/strategies/paymentStatus.js";
import { createOrder } from "../patterns/factories/orderFactory.js";
import { notifyOrderObservers } from "../patterns/observers/orderObserver.js";
import { createDemoPaymentProvider } from "../patterns/providers/demoPaymentProvider.js";
import { validateOrderInput } from "../validators/orderValidator.js";
import { HttpError } from "../utils/httpError.js";

export function createOrderService({
  orderRepository,
  productRepository,
  shippingFee,
  idFactory = () => `SM-${Math.floor(100000 + Math.random() * 900000)}`,
  clock = () => new Date(),
  paymentProvider,
  observers = [],
}) {
  const paymentAdapter =
    paymentProvider ?? createDemoPaymentProvider({ clock });

  function getById(id) {
    const order = orderRepository.findById(id);
    if (!order) throw new HttpError(404, "Order not found");
    return order;
  }

  return {
    list() {
      return orderRepository.findAll();
    },

    getById(id) {
      return getById(id);
    },

    create(input) {
      validateOrderInput(input);

      const items = input.items.map((item) => {
        const product = productRepository.findById(item.productId);
        if (!product) throw new HttpError(400, "Product not found");

        return {
          productId: product.id,
          name: `${product.brand} ${product.name}`,
          size: Number(item.size),
          qty: Number(item.qty),
          price: product.price,
        };
      });

      const order = createOrder({
        id: idFactory(),
        items,
        delivery: input.delivery,
        paymentMethod: input.paymentMethod,
        shippingFee,
        createdAt: clock().toISOString(),
      });

      const savedOrder = orderRepository.create(order);
      notifyOrderObservers(observers, {
        type: "order.created",
        orderId: savedOrder.id,
      });
      return savedOrder;
    },

    pay(id) {
      const order = getById(id);
      if (!canPayOnline(order.paymentMethod)) {
        throw new HttpError(
          400,
          "Cash on delivery does not need online payment"
        );
      }
      if (order.paymentStatus === "paid") {
        throw new HttpError(400, "Order is already paid");
      }

      const confirmation = paymentAdapter.confirmPayment(order);
      const updatedOrder = { ...order, ...confirmation };
      const savedOrder = orderRepository.save(updatedOrder);
      if (!savedOrder) throw new HttpError(404, "Order not found");
      notifyOrderObservers(observers, {
        type: "order.paid",
        orderId: savedOrder.id,
      });
      return savedOrder;
    },
  };
}
