
import { supabase } from "./supabase";

const AI_TIMEOUT = 60000;

// Load available shoes
export async function getProducts() {
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, description, category, price, image_url, sizes, stock"
    )
    .gt("stock", 0);

  if (error) {
    console.error("Database error:", error);
    throw new Error(error.message);
  }

  return (data || []).map((product) => ({
    ...product,
    image: product.image_url || ""
  }));
}

// Backup search when Gemini is unavailable
function searchDatabase(prompt, products) {
  const query = prompt.toLowerCase();

  const budgetMatch = query.match(
    /(?:under|below|less than|max|maximum|budget of)\s*(?:₱|php)?\s*([\d,]+)/i
  ) || query.match(/₱\s*([\d,]+)/);

  const budget = budgetMatch
    ? Number(budgetMatch[1].replace(/,/g, ""))
    : null;

  const ignored = new Set([
    "recommend", "shoes", "shoe", "please",
    "find", "show", "need", "want", "looking",
    "under", "below", "than", "with", "for",
    "the", "and", "some", "that", "comfortable",
    "pair", "pairs", "php", "budget"
  ]);

  const keywords = query
    .replace(/₱?\d[\d,]*/g, " ")
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !ignored.has(word));

  return products
    .filter((product) => {
      if (budget !== null && Number.isFinite(budget)) {
        return Number(product.price) <= budget;
      }
      return true;
    })
    .map((product) => {
      const searchable = [
        product.name,
        product.category,
        product.description
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const score = keywords.reduce(
        (total, word) =>
          total + (searchable.includes(word) ? 1 : 0),
        0
      );

      return { product, score };
    })
    .filter(({ score }) => keywords.length === 0 || score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ product }) => ({
      ...product,
      reason: "Matches your search based on our available products.",
      recommendationSource: "database"
    }));
}

// Find shoes using Gemini
export async function findRecommendedShoes(prompt) {
  const search = String(prompt || "").trim();

  if (!search) {
    throw new Error("Please describe the shoes you need.");
  }

  const products = await getProducts();

  if (!products.length) {
    throw new Error("No available shoes found.");
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, AI_TIMEOUT);

  try {
   const { data, error } =
  await supabase.functions.invoke("ai-recommend", {
    body: {
      prompt: search.slice(0, 500)
    },
    signal: controller.signal
  });
    if (error) throw error;

    if (!Array.isArray(data?.recommendations)) {
      throw new Error("Invalid AI response.");
    }

    const productMap = new Map(
      products.map((product) => [
        String(product.id),
        product
      ])
    );

    const seen = new Set();

    return data.recommendations
      .map((item) => {
        const id = String(item?.id ?? "");
        const product = productMap.get(id);

        if (!product || seen.has(id)) return null;

        seen.add(id);

        return {
          ...product,
          reason:
            typeof item.reason === "string"
              ? item.reason
              : "Recommended based on your request.",
          recommendationSource: "gemini"
        };
      })
      .filter(Boolean)
      .slice(0, 5);

  } catch (error) {
    console.warn("Gemini unavailable:", error);

    return searchDatabase(search, products);
  } finally {
    clearTimeout(timeout);
  }
}
