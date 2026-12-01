
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Search,
  ShoppingCart,
  ShoppingBag,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import { findRecommendedShoes } from "../api/aiRecommendations";
import { useCart } from "../context/CartContext";

export default function AIAssistant() {
  const [prompt, setPrompt] = useState("");
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [selectedSizes, setSelectedSizes] = useState({});

  const { addToCart } = useCart();

  const suggestions = [
    "Comfortable running shoes",
    "Basketball shoes",
    "Stylish sneakers",
    "Shoes under ₱3,000"
  ];

  const findShoes = async (event) => {
    event?.preventDefault();

    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError("");
    setCartMessage("");
    setRecommendations([]);
    setSearched(false);

    try {
      const results = await findRecommendedShoes(prompt);

      setRecommendations(results);
      setSearched(true);

      setSource(
        results.some(
          (shoe) =>
            shoe.recommendationSource === "database"
        )
          ? "database"
          : "gemini"
      );

    } catch (err) {
      console.error("AI Finder error:", err);
      setError(err.message || "Unable to find shoes.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (shoe) => {
    setCartMessage("");
    setError("");

    try {
      const sizes = Array.isArray(shoe.sizes)
        ? shoe.sizes
        : [];

      const selectedSize = selectedSizes[shoe.id];

      if (sizes.length > 0 && !selectedSize) {
        setError(
          `Please select a size for ${shoe.name}.`
        );
        return;
      }

      if (Number(shoe.stock) <= 0) {
        setError(`${shoe.name} is out of stock.`);
        return;
      }

      addToCart({
        ...shoe,
        selectedSize: selectedSize || null,
        quantity: 1
      });

      setCartMessage(
        `${shoe.name} was added to your cart!`
      );

    } catch (err) {
      console.error("Cart error:", err);
      setError(
        err.message || "Unable to add product to cart."
      );
    }
  };

  return (
    <div className="page-section ai-page">

      <div className="ai-finder-heading">
        <Sparkles size={30} />

        <p className="eyebrow">
          AI-ASSISTED DISCOVERY
        </p>

        <h1>Find Your Perfect Shoes</h1>

        <p className="muted">
          Tell us what kind of shoes you are looking for.
        </p>
      </div>

      <div className="ai-finder-form">
        <form onSubmit={findShoes}>
          <label htmlFor="shoePrompt">
            Describe the shoes you need
          </label>

          <textarea
            id="shoePrompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: Comfortable running shoes under ₱3,000"
            maxLength={500}
            rows={5}
            disabled={loading}
          />

          <p className="ai-character-count">
            {prompt.length}/500 characters
          </p>

          <button
            className="ai-find-button"
            type="submit"
            disabled={loading || !prompt.trim()}
          >
            {loading ? (
              <>
                <Sparkles size={18} />
                Finding shoes...
              </>
            ) : (
              <>
                <Search size={18} />
                Find My Shoes
              </>
            )}
          </button>
        </form>

        <div className="ai-finder-suggestions">
          <p>Try searching:</p>

          <div className="ai-suggestion-list">
            {suggestions.map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                onClick={() => setPrompt(suggestion)}
                disabled={loading}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="ai-finder-alert" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {cartMessage && (
        <div className="ai-cart-success" role="status">
          <CheckCircle size={18} />
          <span>{cartMessage}</span>

          <Link to="/cart">
            View Cart
          </Link>
        </div>
      )}

      {loading && (
        <div className="ai-loading-results">
          <Sparkles size={24} />
          <h3>Finding your perfect shoes...</h3>
          <p>
            Searching our collection for matching products.
          </p>
        </div>
      )}

      {!loading && searched && (
        <section className="ai-results-section">

          <div className="ai-results-heading">
            <Sparkles size={22} />

            <h2>
              {recommendations.length > 0
                ? "Recommended Shoes For You"
                : "No Matching Shoes Found"}
            </h2>
          </div>

          {source === "database" &&
            recommendations.length > 0 && (
              <p className="ai-source-note">
                Gemini is temporarily unavailable.
                These matches come from our product database.
              </p>
            )}

          {recommendations.length === 0 && (
            <p className="muted">
              Try another description, style, or budget.
            </p>
          )}

          <div className="ai-results-grid">
            {recommendations.map((shoe) => {
              const sizes = Array.isArray(shoe.sizes)
                ? shoe.sizes
                : [];

              return (
                <div
                  className="ai-result-card"
                  key={shoe.id}
                >
                  <div className="ai-result-image">
                    {shoe.image_url || shoe.image ? (
                      <img
                        src={shoe.image_url || shoe.image}
                        alt={shoe.name}
                        loading="lazy"
                      />
                    ) : (
                      <ShoppingBag size={45} />
                    )}
                  </div>

                  <div className="ai-result-info">
                    <p className="ai-result-category">
                      {shoe.category}
                    </p>

                    <h3>{shoe.name}</h3>

                    <strong className="ai-result-price">
                      ₱
                      {Number(shoe.price).toLocaleString(
                        "en-PH",
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        }
                      )}
                    </strong>

                    <p className="ai-result-stock">
                      {shoe.stock} available
                    </p>

                    <div className="ai-result-reason">
                      <Sparkles size={16} />
                      <span>{shoe.reason}</span>
                    </div>

                    {sizes.length > 0 && (
                      <div className="ai-size-selector">
                        <label htmlFor={`size-${shoe.id}`}>
                          Select Size
                        </label>

                        <select
                          id={`size-${shoe.id}`}
                          value={
                            selectedSizes[shoe.id] || ""
                          }
                          onChange={(e) =>
                            setSelectedSizes((prev) => ({
                              ...prev,
                              [shoe.id]: e.target.value
                            }))
                          }
                        >
                          <option value="">
                            Choose size
                          </option>

                          {sizes.map((size) => (
                            <option
                              key={String(size)}
                              value={String(size)}
                            >
                              {size}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <button
                      type="button"
                      className="ai-add-cart-button"
                      onClick={() => handleAddToCart(shoe)}
                      disabled={Number(shoe.stock) <= 0}
                    >
                      <ShoppingCart size={18} />
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
