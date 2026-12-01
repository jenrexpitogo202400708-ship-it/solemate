import { products } from "../models/product.js";

export const productRepository = {
  findAll() {
    return products;
  },

  findById(id) {
    return products.find((product) => product.id === Number(id)) ?? null;
  },
};
