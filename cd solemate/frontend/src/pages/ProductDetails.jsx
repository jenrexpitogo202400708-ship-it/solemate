
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import { supabase } from "../api/supabase";
import { useCart } from "../context/CartContext";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError("");
      setSelectedSize("");

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (!active) return;

      if (error) {
        setError(error.message);
      } else {
        setProduct(data);
      }

      setLoading(false);
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  const sizes = Array.isArray(product?.sizes)
    ? product.sizes
    : [];

  function handleAddToCart() {
    if (!product) return;

    if (sizes.length > 0 && !selectedSize) {
      setMessage("Please select your shoe size first.");
      return;
    }

    if (Number(product.stock) <= 0) {
      setMessage("This product is out of stock.");
      return;
    }

    addToCart({
      ...product,
      size: selectedSize || null,
      image: product.image_url || "",
      id: `${product.id}-${selectedSize || "default"}`,
      product_id: product.id
    });

    setMessage("Successfully added to cart!");
  }

  if (loading) {
    return (
      <div className="page-section">
        <p>Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page-section">
        <p>{error || "Product not found."}</p>
        <button onClick={() => navigate("/products")}>
          Back to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="page-section">
      <button
        onClick={() => navigate(-1)}
        style={{
          border: "none",
          background: "transparent",
          cursor: "pointer",
          marginBottom: 25
        }}
      >
        <ArrowLeft size={18} /> Back
      </button>

      <div className="product-detail-layout">
        <div className="product-detail-image">
          <img
            src={product.image_url || ""}
            alt={product.name}
            style={{
              width: "100%",
              borderRadius: 12,
              objectFit: "contain"
            }}
          />
        </div>

        <div className="product-detail-info">
          <p className="eyebrow">
            {product.category}
          </p>

          <h1>{product.name}</h1>

          <h2>
            ₱{Number(product.price).toLocaleString(
              "en-PH",
              {
                minimumFractionDigits: 2
              }
            )}
          </h2>

          <p className="muted">
            {product.description}
          </p>

          <p className="muted">
            {product.stock} available
          </p>

          {sizes.length > 0 && (
            <div className="shoe-size-section">
              <h3>Select Your Size (EU)</h3>

              <div className="shoe-size-options">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`shoe-size-btn ${
                      selectedSize === String(size)
                        ? "active"
                        : ""
                    }`}
                    onClick={() => {
                      setSelectedSize(String(size));
                      setMessage("");
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {sizes.length === 0 && (
            <p className="muted">
              Sizes are not yet listed for this shoe.
            </p>
          )}

          <button
            className="btn btn-primary"
            onClick={handleAddToCart}
            disabled={Number(product.stock) <= 0}
            style={{
              width: "100%",
              padding: 15,
              marginTop: 20,
              background: "#a78b62",
              color: "white",
              border: "none",
              borderRadius: 6,
              cursor: "pointer"
            }}
          >
            <ShoppingBag size={18} />
            {" "}Add to Cart
          </button>

          {message && (
            <p style={{ marginTop: 12 }}>
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
