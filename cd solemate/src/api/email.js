import { supabase } from "./supabase";

export async function testEmail() {
  const { data, error } = await supabase.functions.invoke(
    "test-email",
    {
      body: {}
    }
  );

  if (error) {
    let message = error.message;

    try {
      const details = await error.context.json();
      message = details.message || message;
    } catch {
      // Keep original error.
    }

    throw new Error(message);
  }

  if (!data?.success) {
    throw new Error(
      data?.message || "Email sending failed."
    );
  }

  return data;
}
export async function sendReceipt(orderId, email) {
  const { data, error } =
    await supabase.functions.invoke(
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
    } catch {}

    throw new Error(message);
  }

  if (!data?.success) {
    throw new Error(
      data?.message || "Unable to send receipt."
    );
  }

  return data;
}