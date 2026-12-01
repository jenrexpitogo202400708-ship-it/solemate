export function createOrderController(orderService) {
  return {
    list(_req, res) {
      res.json(orderService.list());
    },

    get(req, res) {
      res.json(orderService.getById(req.params.id));
    },

    create(req, res) {
      res.status(201).json(orderService.create(req.body));
    },

    pay(req, res) {
      res.json(orderService.pay(req.params.id));
    },
  };
}
