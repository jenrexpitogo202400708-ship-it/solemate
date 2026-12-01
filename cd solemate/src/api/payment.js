import { supabase } from "./supabase";

export async function testMayaCheckout(orderId) {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const { data, error } = await supabase.functions.invoke(
    "maya-checkout",
    {
      body: { orderId }
    }
  );
if (error) {
  let message = error.message;

  try {
    const details = await error.context.json();
    message = details.message || details.error || message;
  } catch {
    // Keep the original error message.
  }

  throw new Error(message);
}
 if (!data?.success) {
  throw new Error(
    data?.message ||
    data?.error ||
    "Unable to start sandbox checkout."
  );
}

  if (!data?.redirectUrl) {
    throw new Error("Sandbox checkout is not configured.");
  }

  const url = new URL(data.redirectUrl);

 const allowedHosts = [
  "payments-web-sandbox.maya.ph",
  "payments-web-sandbox.paymaya.com"
];

if (
  url.protocol !== "https:" ||
  !allowedHosts.includes(url.hostname)
) {
  throw new Error("Invalid sandbox checkout URL.");
}

  window.location.assign(url.href);

  return data;
}
export async function verifyMayaPayment(orderId) {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const { data, error } = await supabase.functions.invoke(
    "maya-verify",
    {
      body: { orderId }
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (!data?.success) {
    throw new Error(
      data?.message || "Payment verification failed."
    );
  }

  return data;
}
export async function sendReceipt(orderId, email) {
  const { data, error } = await supabase.functions.invoke(
    "send-receipt",
    {
      body: {
        orderId,
        email
      }
    }
  );

  if (error) {
    let message = error.message;

    try {
      const details = await error.context.json();
      message = details.message || details.error || message;
    } catch {
    }

    throw new Error(message);
  }

  if (!data?.success) {
    throw new Error(
      data?.message || "Unable to send receipt."
    );
  }

  return data;
}