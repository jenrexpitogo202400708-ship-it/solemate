export function createDemoPaymentProvider({ clock = () => new Date() } = {}) {
  return {
    confirmPayment(order) {
      return {
        paymentStatus: "paid",
        paidAt: clock().toISOString(),
        providerReference: `DEMO-${order.id}`,
      };
    },
  };
}
