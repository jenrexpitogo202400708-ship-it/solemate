export function createProductController(productService) {
  return {
    list(req, res) {
      res.json(productService.list(req.query));
    },

    get(req, res) {
      const product = productService.getById(req.params.id);
      if (!product) return res.status(404).json({ error: "Product not found" });
      return res.json(product);
    },
  };
}
