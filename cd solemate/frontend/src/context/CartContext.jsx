import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

const CartContext = createContext(null);

const getCartKey = (product) =>
  `${product.product_id || product.id}::${product.size || "default"}`;

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("solemate_cart")
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "solemate_cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  // ADD TO CART
  function addToCart(product) {
    setCart((previous) => {
      const key = getCartKey(product);

      const existing = previous.find(
        (item) => getCartKey(item) === key
      );

      if (existing) {
        return previous.map((item) =>
          getCartKey(item) === key
            ? {
                ...item,
                quantity: Number(item.quantity) + 1
              }
            : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          product_id: product.product_id || product.id,
          quantity: 1
        }
      ];
    });
  }

  // REMOVE SELECTED SHOE AND SIZE
  function removeFromCart(id, size) {
    const key = `${id}::${size || "default"}`;

    setCart((previous) =>
      previous.filter(
        (item) => getCartKey(item) !== key
      )
    );
  }

  // INCREASE OR DECREASE QUANTITY
  function changeQuantity(id, amount, size) {
    const key = `${id}::${size || "default"}`;

    setCart((previous) =>
      previous
        .map((item) =>
          getCartKey(item) === key
            ? {
                ...item,
                quantity:
                  Number(item.quantity) + amount
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // CLEAR CART
  function clearCart() {
    setCart([]);
  }

  // TOTAL ITEMS
  const totalItems = cart.reduce(
    (total, item) =>
      total + Number(item.quantity),
    0
  );

  // TOTAL PRICE
  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price) * Number(item.quantity),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        changeQuantity,
        clearCart,
        totalItems,
        subtotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}