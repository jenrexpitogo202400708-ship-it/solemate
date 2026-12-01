export function createProductService(repository) {
  return {
    list({ brand, category, search } = {}) {
      const normalizedSearch = String(search ?? "").trim().toLowerCase();

      return repository.findAll().filter((product) => {
        const matchesBrand = !brand || brand === "All" || product.brand === brand;
        const matchesCategory =
          !category || category === "All" || product.category === category;
        const matchesSearch =
          !normalizedSearch ||
          `${product.brand} ${product.name}`.toLowerCase().includes(normalizedSearch);

        return matchesBrand && matchesCategory && matchesSearch;
      });
    },

    getById(id) {
      return repository.findById(id);
    },
  };
}
