import { supabase } from "./supabase";

export async function getOrders() {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please log in first.");
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", {
      ascending: false
    });

  if (error) throw error;

  return data || [];
}

export function prepareTestOrder(cart, address, method) {
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new Error("Your cart is empty.");
  }

  if (!address?.trim()) {
    throw new Error("Please enter a shipping address.");
  }

  if (!["cod", "maya"].includes(method)) {
    throw new Error("Select a payment method.");
  }

  const items = cart.map((item) => {
    const productId = item.product_id ?? item.id;
    const quantity = Number(item.quantity);
    const size = String(
      item.size ?? item.shoe_size ?? ""
    ).trim();

    const price = Number(item.price);
    const name = item.name || "Product";

    if (!productId) {
      throw new Error(`${name}: Invalid product ID.`);
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error(`${name}: Invalid quantity.`);
    }

    if (!size) {
      throw new Error(`${name}: Please select a shoe size.`);
    }

    if (!Number.isFinite(price) || price < 0) {
      throw new Error(`${name}: Invalid price.`);
    }

    return {
      product_id: productId,
      quantity,
      shoe_size: size,
      price
    };
  });

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return {
    id: crypto.randomUUID(),
    items,
    total,
    shipping_address: address.trim(),
    status: "pending",
    payment_method: method,
    payment_status: "pending",
    environment: "test"
  };
}

export async function saveTestOrder(cart, address, method) {
  const order = prepareTestOrder(cart, address, method);

  const payload = {
    items: order.items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      shoe_size: item.shoe_size
    })),
    shipping_address: order.shipping_address,
    payment_method: method
  };

  console.log("ORDER ITEMS:", payload.items);

  const { data, error } = await supabase.functions.invoke(
    "create-test-order",
    {
      body: payload
    }
  );

  if (error) {
    let message = error.message;

    try {
      const details = await error.context.json();

      message =
        details.message ||
        details.error ||
        message;
    } catch {
      // Keep original error message.
    }

    throw new Error(message);
  }

  if (data?.success === false) {
    throw new Error(
      data.message || "Unable to create test order."
    );
  }

  if (!data?.id) {
    throw new Error("Unable to create test order.");
  }

  return data;
}

export async function getOrderById(orderId) {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Please log in first.");
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (error) throw error;

  return data;
}