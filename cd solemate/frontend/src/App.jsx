import { sendReceipt } from "./api/email";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  getOrders,
  getOrderById,
  saveTestOrder
} from "./api/order.js";
import {
  testMayaCheckout,
  verifyMayaPayment
} from "./api/payment";
import { supabase } from "./api/supabase";
import "./App.css";

import {
  Routes,
  Navigate,
  Route,
  Link,
  useParams,
  useNavigate,
  useLocation
} from "react-router-dom";

import {
  Search,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  RefreshCw,
  CheckCircle2
} from "lucide-react";

import BottomNav from "./components/BottomNav";
import ProductCard from "./components/ProductCard";
import OfflineBanner from "./components/OfflineBanner";

import { useCart } from "./context/CartContext";
import { useAuth } from "./context/AuthContext";
import { getProducts } from "./api/aiRecommendations";

const Admin = lazy(() => import("./pages/AdminDashboard.jsx.jsx"));
const AIAssistant = lazy(() => import("./pages/AIAssistant"));

const peso = (value) =>
  Number(value || 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

function Header() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { totalItems } = useCart();

  return (
    <header className="header">
      <Link to="/" className="brand">
        sole<span>mate.</span>
      </Link>

      <form
        className="header-search"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(
            `/products?search=${encodeURIComponent(search)}`
          );
        }}
      >
        <Search size={18} />
        <input
          aria-label="Search shoes"
          placeholder="Search for shoes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <Link
        to="/cart"
        className="header-cart"
        aria-label="Shopping cart"
      >
        <ShoppingBag size={22} />
        {totalItems > 0 && (
          <span className="sole-cart-count">
            {totalItems}
          </span>
        )}
      </Link>
    </header>
  );
}

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const data = await getProducts();

        if (active) {
          setProducts(data);
        }
      } catch (err) {
        console.error("Product loading error:", err);
        if (active) {
          setError("Unable to load the shoe collection.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="sole-hero-3d">
        <div className="sole-hero-content">
          <div className="sole-hero-tag">
            <Sparkles size={16} />
            THE FUTURE OF FOOTWEAR
          </div>

          <h1>
            Every Step.
            <br />
            <span>Extraordinary.</span>
          </h1>

          <p className="sole-hero-description">
            Discover shoes that match your personality,
            comfort, and lifestyle. Find your perfect
            pair with SoleMate.
          </p>

          <div className="sole-hero-actions">
            <Link
              to="/products"
              className="primary-button sole-hero-primary"
            >
              Explore Collection
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/ai-assistant"
              className="sole-hero-secondary"
            >
              <Sparkles size={18} />
              AI Shoe Finder
            </Link>
          </div>

          <div className="sole-hero-highlights">
            <span>
              <CheckCircle2 size={16} />
              Premium Footwear
            </span>

            <span>
              <CheckCircle2 size={16} />
              AI Recommendations
            </span>
          </div>
        </div>

        <div className="sole-hero-stage">
          <div className="sole-stage-glow" />

          <div className="sole-orbit sole-orbit-one" />
          <div className="sole-orbit sole-orbit-two" />

          <div className="sole-shoe-floating">
            <img
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=720&q=65"
              srcSet={[
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=480&q=60 480w",
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=720&q=65 720w",
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1100&q=65 1100w",
              ].join(", ")}
              sizes="(max-width: 899px) 90vw, 45vw"
              alt="Featured red sneaker"
              width="1200"
              height="900"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <div className="sole-floating-badge">
            <Sparkles size={16} />
            FIND YOUR PERFECT FIT
          </div>

          <div className="sole-shoe-shadow" />
        </div>
      </section>

      <section className="page-section sole-featured">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              HANDPICKED FOR YOU
            </p>
            <h2>Featured Shoes</h2>
            <p className="muted">
              Explore our latest collection.
            </p>
          </div>

          <Link to="/products" className="text-link">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {loading && (
          <div className="sole-loading">
            <RefreshCw size={20} />
            Loading shoes...
          </div>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="muted">
            No shoes are currently available.
          </p>
        )}

        <div className="product-grid sole-3d-products">
          {products.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </section>

      <section className="ai-promo sole-ai-promo">
        <div className="sole-ai-decoration">
          <Sparkles size={40} />
        </div>

        <div>
          <p className="eyebrow">
            AI-POWERED DISCOVERY
          </p>

          <h2>
            Not sure which shoes to choose?
          </h2>

          <p>
            Tell our AI assistant your style,
            activity, and budget. Discover shoes
            from our collection.
          </p>

          <Link
            to="/ai-assistant"
            className="primary-button"
          >
            Try AI Shoe Finder
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}

function Products() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(
    new URLSearchParams(location.search).get("search") || ""
  );

  useEffect(() => {
    setSearch(
      new URLSearchParams(location.search).get("search") || ""
    );
  }, [location.search]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const data = await getProducts();
        if (active) setProducts(data);
      } catch (err) {
        console.error(err);
        if (active) {
          setError("Unable to load products.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const categories = [
    "All",
    "Sneakers",
    "Running Shoes",
    "Casual Shoes",
    "Sports Shoes",
    "Formal Shoes"
  ];


  const categoryKeywords = {
    Sneakers: [
      "sneaker",
      "street",
      "lifestyle"
    ],
    "Running Shoes": [
      "running",
      "runner",
      "jogging"
    ],
    "Casual Shoes": [
      "casual",
      "everyday",
      "comfort"
    ],
    "Sports Shoes": [
      "sports",
      "sport",
      "basketball",
      "training",
      "athletic"
    ],
    "Formal Shoes": [
      "formal",
      "leather",
      "office",
      "dress"
    ]
  };

  const filtered = products.filter((product) => {
    const productCategory = String(
      product.category || ""
    ).toLowerCase().trim();

    const productName = String(
      product.name || ""
    ).toLowerCase().trim();

    const productDescription = String(
      product.description || ""
    ).toLowerCase();

    const searchText = search.toLowerCase().trim();

    const keywords = categoryKeywords[category] || [];

    const matchesCategory =
      category === "All" ||
      productCategory === category.toLowerCase() ||
      keywords.some((keyword) =>
        productCategory.includes(keyword) ||
        productName.includes(keyword)
      );

    const matchesSearch =
      !searchText ||
      productName.includes(searchText) ||
      productCategory.includes(searchText) ||
      productDescription.includes(searchText);

    return matchesCategory && matchesSearch;
  });


  return (
    <section className="page-section">
      <p className="eyebrow">EXPLORE SOLEMATE</p>
      <h1>Our Shoe Collection</h1>

      <p className="muted">
        Find the perfect pair for every occasion.
      </p>

      <div className="filter-search">
        <Search size={18} />
        <input
          aria-label="Search products"
          placeholder="Search shoes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="category-list">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={
              category === item
                ? "category-active"
                : ""
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          <p className="muted">
            {filtered.length} shoes found
          </p>

          <div className="product-grid sole-3d-products">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="empty-state">
              <ShoppingBag size={40} />
              <h3>No shoes found</h3>
              <p>Try another search or category.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");

  const sizes = Array.isArray(product?.sizes)
    ? product.sizes.map(String)
    : [];

  useEffect(() => {
    let active = true;

    setLoading(true);
    setProduct(null);
    setSelectedSize("");
    setAdded(false);

    async function loadProduct() {
      try {
        const products = await getProducts();

        const found = products.find(
          (item) => String(item.id) === String(id)
        );

        if (active) {
          setProduct(found || null);
        }
      } catch (error) {
        console.error("Product error:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="page-section">
        <p>Loading product...</p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="page-section empty-state">
        <h2>Product not found.</h2>

        <Link to="/products" className="primary-button">
          Browse Shoes
        </Link>
      </section>
    );
  }

  function handleAddToCart() {
    if (!selectedSize) {
      alert("Please select your shoe size.");
      return;
    }

    if (Number(product.stock) <= 0) {
      alert("This product is out of stock.");
      return;
    }

    addToCart({
      ...product,
      size: selectedSize
    });

    setAdded(true);
  }

  return (
    <section className="page-section detail-layout">
      <img
        src={product.image_url || product.image}
        alt={product.name}
      />

      <div>
        <p className="eyebrow">
          {product.category}
        </p>

        <h1>{product.name}</h1>

        <h2>₱{peso(product.price)}</h2>

        <p className="muted">
          {product.description ||
            "Find your everyday comfort and style with SoleMate shoes."}
        </p>

        <p className="muted">
          {product.stock} available
        </p>

        {/* SHOE SIZE SELECTION */}
        <div style={{ margin: "24px 0" }}>
          <h3
            style={{
              fontSize: "15px",
              marginBottom: "12px",
              fontWeight: "600"
            }}
          >
            Select Size (EU)
          </h3>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px"
            }}
          >
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={selectedSize === size}
                onClick={() => {
                  setSelectedSize(size);
                  setAdded(false);
                }}
                style={{
                  width: "48px",
                  height: "45px",
                  border:
                    selectedSize === size
                      ? "1px solid #a78b62"
                      : "1px solid #dedbd5",

                  borderRadius: "8px",

                  background:
                    selectedSize === size
                      ? "#a78b62"
                      : "#ffffff",

                  color:
                    selectedSize === size
                      ? "#ffffff"
                      : "#171717",

                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  transition: "all 0.2s ease",

                  transform:
                    selectedSize === size
                      ? "translateY(-3px)"
                      : "translateY(0)",

                  boxShadow:
                    selectedSize === size
                      ? "0 5px 12px rgba(167,139,98,0.3)"
                      : "none"
                }}
              >
                {size}
              </button>
            ))}
          </div>

          <p
            style={{
              marginTop: "12px",
              fontSize: "13px",
              color: "#a78b62"
            }}
          >
            {selectedSize
              ? `Selected size: EU ${selectedSize}`
              : "Please select your preferred shoe size."}
          </p>
        </div>

        {/* ADD TO CART BUTTON */}
        <button
          type="button"
          className="primary-button full-button"
          disabled={
            Number(product.stock) <= 0 ||
            !selectedSize
          }
          onClick={handleAddToCart}
        >
          <ShoppingBag size={18} />

          {Number(product.stock) <= 0
            ? "Out of Stock"
            : added
              ? "Added to Cart!"
              : !selectedSize
                ? "Select Your Size"
                : "Add to Cart"}
        </button>

        {added && (
          <Link
            to="/cart"
            className="sole-view-cart-button"
          >
            <ShoppingBag size={18} />
            <span>View Cart</span>
            <ArrowRight size={18} />
          </Link>
        )}
      </div>
    </section>
  );
}

function Cart() {
  const {
    cart,
    removeFromCart,
    changeQuantity,
    subtotal
  } = useCart();

  return (
    <section className="page-section">
      <h1>My Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="empty-state">
          <ShoppingBag size={42} />

          <h2>Your cart is empty.</h2>

          <p>Find your next favorite pair today.</p>

          <Link
            to="/products"
            className="primary-button"
          >
            Shop Now
          </Link>
        </div>
      ) : (
        <>
          {cart.map((item) => (
            <article
              className="cart-item"
              key={`${item.product_id || item.id}::${item.size || "default"}`}
            >
              <img
                src={item.image_url || item.image}
                alt={item.name}
              />

              <div className="cart-item-info">
                <h3>{item.name}</h3>

                {item.size && (
                  <p
                    style={{
                      color: "#a78b62",
                      fontSize: "13px",
                      margin: "5px 0"
                    }}
                  >
                    Size: EU {item.size}
                  </p>
                )}

                <p>₱{peso(item.price)}</p>

                <div className="quantity-controls">

                  {/* DECREASE QUANTITY */}
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() =>
                      changeQuantity(
                        item.product_id || item.id,
                        -1,
                        item.size
                      )
                    }
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  {/* INCREASE QUANTITY */}
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      changeQuantity(
                        item.product_id || item.id,
                        1,
                        item.size
                      )
                    }
                  >
                    +
                  </button>
                </div>

                {/* REMOVE PRODUCT */}
                <button
                  type="button"
                  className="remove-button"
                  onClick={() =>
                    removeFromCart(
                      item.product_id || item.id,
                      item.size
                    )
                  }
                >
                  Remove
                </button>
              </div>
            </article>
          ))}

          {/* ORDER SUMMARY */}
          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-line">
              <span>Subtotal</span>

              <strong>
                ₱{peso(subtotal)}
              </strong>
            </div>

            <p className="muted">
              Final price and shipping charges
              will be confirmed by the server.
            </p>

            <Link
              to="/checkout"
              className="primary-button full-button"
            >
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
function Checkout() {
  const { cart, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [coupon, setCoupon] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("cod");
  const [confirmed, setConfirmed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [savedOrderId, setSavedOrderId] = useState(null);
  const [receiptEmail, setReceiptEmail] = useState("");

useEffect(() => {
  if (user?.email) {
    setReceiptEmail(user.email);
  }
}, [user?.email]);

  function continueToPayment(e) {
    e.preventDefault();
    setError("");

    if (!user) {
      navigate("/login");
      return;
    }

    if (!cart.length) {
      setError("Your cart is empty.");
      return;
    }

    if (!address.trim()) {
      setError("Please enter your shipping address.");
      return;
    }

    setStep(2);
  }

  async function confirmPayment() {
    if (processing || confirmed) return;

    setProcessing(true);
    setError("");

    try {
      if (!user) {
        navigate("/login");
        return;
      }

      if (!cart.length) {
        throw new Error("Your cart is empty.");
      }

      if (!address.trim()) {
        throw new Error("Please enter your shipping address.");
      }
if (method === "maya") {
  const email = receiptEmail.trim();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error(
      "Please enter a valid email address."
    );
  }
}
      let orderId = savedOrderId;

      if (!orderId) {
        const order = await saveTestOrder(
          cart,
          address,
          method
        );

        orderId = order.id;
        setSavedOrderId(orderId);
      }

     if (method === "maya") {
  sessionStorage.setItem(
    `solemate_receipt_${orderId}`,
    receiptEmail.trim()
  );

  await testMayaCheckout(orderId);
} else {
  clearCart();
  setConfirmed(true);
}

    } catch (error) {
      setError(error.message || "Checkout failed.");
    } finally {
      setProcessing(false);
    }
  }
  return (
    <section className="page-section">
      <h1>Checkout</h1>

      {step === 1 && (
        <form
          className="checkout-form"
          onSubmit={continueToPayment}
        >
          <label>Shipping Address</label>

          <textarea
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your complete delivery address"
          />

          <label>Coupon Code</label>

          <input
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            placeholder="Enter coupon code (optional)"
          />

          <h3>Items: {cart.length}</h3>

          <button
            type="submit"
            className="primary-button full-button"
            disabled={processing}
          >
            Continue to Payment
          </button>
        </form>
      )}

      {step === 2 && (
        <div className="checkout-form">

          <h2>Payment Method</h2>

          <p className="muted">
            Choose your preferred payment method.
          </p>

          <div
            className={`payment-option ${method === "cod" ? "selected" : ""
              }`}
            onClick={() => {
              if (processing || savedOrderId) return;
              setMethod("cod");
              setConfirmed(false);
              setError("");
            }}
          >
            <input
              type="radio"
              name="payment"
              checked={method === "cod"}
              disabled={processing || Boolean(savedOrderId)}
              onChange={() => setMethod("cod")}
            />

            <div>
              <h3>Cash on Delivery (COD)</h3>
              <p>Pay when your shoes arrive.</p>
            </div>
          </div>

          <div
            className={`payment-option ${method === "maya" ? "selected" : ""
              }`}
            onClick={() => {
              if (processing || savedOrderId) return;
              setMethod("maya");
              setConfirmed(false);
              setError("");
            }}
          >
            <input
              type="radio"
              name="payment"
              checked={method === "maya"}
              disabled={processing || Boolean(savedOrderId)}
              onChange={() => setMethod("maya")}
            />

            <div>
              <h3 className="maya-logo">
                Pay with Maya
              </h3>
              <p>Maya Sandbox payment</p>
            </div>
          </div>

          <div className="payment-summary">
            <h3>Order Summary</h3>

            {cart.map((item, index) => (
              <div
                className="payment-summary-row"
                key={index}
              >
                <span>
                  {item.name} × {item.quantity}
                </span>

                <strong>
                  ₱{(
                    item.price * item.quantity
                  ).toLocaleString("en-PH")}
                </strong>
              </div>
            ))}

            <hr />

            <div className="payment-summary-row">
              <strong>Subtotal</strong>

              <strong>
                ₱{Number(
                  subtotal || 0
                ).toLocaleString("en-PH")}
              </strong>
            </div>
          </div>
{method === "maya" && (
  <div style={{ margin: "16px 0" }}>
    <label htmlFor="checkout-receipt-email">
      Receipt Email Address
    </label>

    <input
      id="checkout-receipt-email"
      type="email"
      placeholder="Enter your email address"
      value={receiptEmail}
      onChange={(e) => setReceiptEmail(e.target.value)}
      disabled={processing}
      maxLength={254}
      style={{
        width: "100%",
        boxSizing: "border-box",
        marginTop: "8px"
      }}
    />

    <p className="muted">
      Your receipt will be available after
      successful payment verification.
    </p>
  </div>
)}
          <button
            type="button"
            className="primary-button full-button"
            onClick={confirmPayment}
            disabled={processing || confirmed}
          >
            {processing
              ? "Processing..."
              : confirmed
                ? "Order Submitted"
                : method === "cod"
                  ? "Place Order"
                  : "Pay with Maya"}
          </button>

          {confirmed && method === "cod" && (
            <div className="payment-summary">
              <strong>
                Order submitted successfully!
              </strong>

              <p>
                Your Cash on Delivery order has
                been saved.
              </p>
            </div>
          )}

          <button
            type="button"
            className="payment-back"
            disabled={processing || Boolean(savedOrderId)}
            onClick={() => {
              setStep(1);
              setConfirmed(false);
              setError("");
            }}
          >
            Back to Checkout
          </button>

        </div>
      )}

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}
    </section>
  );
}

function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    try {
      const loggedInUser = await login(email, password);

      if (loggedInUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }

    } catch (err) {
      setError(err.message || "Unable to log in.");
    }
  }

  return (
    <section className="sm-login-page">

      <div className="sm-login-showcase">
        <img
          src="/solemate-banner.jpg"
          alt="SoleMate sneaker collection"
          className="sm-login-banner"
          width="640"
          height="708"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      <div className="sm-login-right">
        <div className="sm-login-content">

          <div className="sm-login-brand">
            SOLEMATE<span>.</span>
          </div>
          <h1>
            Welcome <span>Back</span>
          </h1>

          <p className="sm-login-subtitle">
            Log in to your SoleMate account.
          </p>

          <form onSubmit={handleLogin}>

            <label htmlFor="login-email">
              Email Address
            </label>

            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="login-password">
              Password
            </label>

            <div className="sm-password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="sm-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <div className="sm-login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="sm-login-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log in"}
              <span>→</span>
            </button>

          </form>

          <div className="sm-login-divider">
            <span></span>
            Find your perfect pair
            <span></span>
          </div>

          <p className="sm-login-register">
            Don't have an account?{" "}
            <Link to="/register">Register</Link>
          </p>

          <p className="sm-login-footer">
            © {new Date().getFullYear()} SoleMate.
            Every step. Your style.
          </p>

        </div>
      </div>

    </section>
  );
}

function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    try {
      await register(name, email, password);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page-section auth-page">
      <h1>Create Account</h1>
      <p className="muted">
        Join SoleMate today.
      </p>

      <form
        className="checkout-form"
        onSubmit={handleRegister}
      >
        <label htmlFor="name">
          Full Name
        </label>

        <input
          id="name"
          required
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
        />

        <label htmlFor="reg-email">
          Email Address
        </label>

        <input
          id="reg-email"
          type="email"
          required
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
        />

        <label htmlFor="reg-password">
          Password
        </label>

        <input
          id="reg-password"
          type="password"
          minLength={8}
          required
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <button
          className="primary-button full-button"
          disabled={loading}
        >
          {loading ? "Creating..." : "Register"}
        </button>

        {error && (
          <p className="error-message">{error}</p>
        )}
      </form>
    </section>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(null);

  useEffect(() => {
    let active = true;

    getOrders()
      .then((data) => {
        if (active) setOrders(data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function verifyPayment(orderId) {
    setVerifying(orderId);
    setError("");
    setMessage("");

    try {
      const { data, error } =
        await supabase.functions.invoke("maya-verify", {
          body: { orderId }
        });

      if (error) {
        throw error;
      }

      if (data?.verified === true) {
        setMessage("Sandbox payment verified successfully!");

        const updatedOrders = await getOrders();
        setOrders(updatedOrders || []);
      } else {
        setError(
          data?.message ||
          "Payment is not yet verified by Maya."
        );
      }
    } catch (err) {
      setError(
        err.message || "Unable to verify payment."
      );
    } finally {
      setVerifying(null);
    }
  }

  return (
    <section className="page-section">
      <h1>My Orders</h1>

      {loading && <p>Loading orders...</p>}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {message && (
        <p style={{ color: "green" }}>
          {message}
        </p>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="empty-state">
          <ShoppingBag size={40} />

          <h2>No orders yet.</h2>

          <Link
            to="/products"
            className="primary-button"
          >
            Start Shopping
          </Link>
        </div>
      )}

      {orders.map((order) => (
        <article
          className="order-card"
          key={order.id}
        >
          <h3>Order #{order.id.slice(0, 8)}</h3>

          <p>Total: ₱{peso(order.total)}</p>

          <p>
            Payment Method:{" "}
            {order.payment_method === "maya"
              ? "Maya Sandbox"
              : "Cash on Delivery"}
          </p>

          <p>Order Status: {order.status}</p>

          <p>
            Payment Status:{" "}
            {order.payment_status || "pending"}
          </p>

          <p>Address: {order.shipping_address}</p>

          {order.payment_method === "maya" &&
            order.payment_status === "pending" && (
              <button
                type="button"
                className="primary-button"
                style={{
                  width: "100%",
                  marginTop: "12px"
                }}
                disabled={verifying !== null}
                onClick={() => verifyPayment(order.id)}
              >
                {verifying === order.id
                  ? "Verifying..."
                  : "Verify Payment"}
              </button>
            )}

          {order.payment_method === "maya" &&
            order.payment_status === "paid" &&
            order.payment_verified_at && (
              <p
                style={{
                  color: "green",
                  fontWeight: "bold",
                  marginTop: "12px"
                }}
              >
                ✓ Payment Verified
              </p>
            )}
        </article>
      ))}
    </section>
  );
}
function ReceiptDemo() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
  e.preventDefault();
  setSubmitted(false);

  try {
    const { data, error } = await supabase.functions.invoke(
      "test-email",
      {
        body: { email: email.trim() }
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

    setSubmitted(true);

  } catch (err) {
    alert(err.message);
  }
}

  return (
    <section className="page-section">

      <div
        className="payment-summary"
        style={{
          padding: "24px",
          textAlign: "center"
        }}
      >
        <div style={{
          fontSize: "48px",
          color: "#16803c"
        }}>
          ✓
        </div>

        <h2 style={{ color: "#16803c" }}>
          Simulated Payment Successful
        </h2>

        <p>Thank you for shopping at SoleMate!</p>

        <h1>₱10,000.00</h1>

        <p>Order ID: DEMO-001</p>

        <p>Payment Method: Maya Sandbox Demo</p>

        <p>Simulation only. No money transferred.</p>
      </div>

      <form
        className="checkout-form"
        onSubmit={handleSubmit}
        style={{ marginTop: "20px" }}
      >
        <h2>Send Payment Receipt</h2>

        <p>
          Enter your email address to preview
          the receipt submission.
        </p>

        <label>Email Address</label>

        <input
          type="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setSubmitted(false);
          }}
          required
        />

        <button
          type="submit"
          className="primary-button full-button"
        >
          Send Receipt
        </button>

        {submitted && (
          <p style={{ color: "#16803c" }}>
            Simulated receipt submitted for email delivery.
          </p>
        )}
      </form>

      <Link
        to="/"
        className="primary-button full-button"
      >
        Back to Shop
      </Link>

    </section>
  );
}
function PaymentReturn({
  cancelled = false,
  failed = false
}) {
  const location = useLocation();
  const { clearCart } = useCart();

  const orderId = new URLSearchParams(
    location.search
  ).get("orderId");

  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [receiptMessage, setReceiptMessage] = useState("");
  const [receiptError, setReceiptError] = useState("");

  async function loadOrder() {
    setOrder(null);

    if (!orderId) {
      setError("Order reference not found.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const verification = await verifyMayaPayment(orderId);
      const data = await getOrderById(orderId);

      const isVerified =
        verification.verified === true &&
        data.payment_status === "paid" &&
        data.payment_method === "maya";

      setOrder({
        ...data,
        verified: isVerified
      });

      const clearedKey = `solemate_cleared_${orderId}`;

      if (
        isVerified &&
        !localStorage.getItem(clearedKey)
      ) {
        clearCart();
        localStorage.setItem(clearedKey, "true");
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setEmail(
  sessionStorage.getItem(
    `solemate_receipt_${orderId}`
  ) || ""
);
    setReceiptMessage("");
    setReceiptError("");
    loadOrder();
  }, [orderId]);

  const isVerified =
    !loading &&
    !error &&
    order?.id === orderId &&
    order?.verified === true;

  async function handleSendReceipt(e) {
    e.preventDefault();

    if (!isVerified || sending) return;

    setReceiptMessage("");
    setReceiptError("");

    if (!email.trim()) {
      setReceiptError("Please enter your email address.");
      return;
    }

    setSending(true);

    try {
      await sendReceipt(orderId, email.trim());

      setReceiptMessage(
        "Receipt submitted for delivery. Please check your email."
      );
    } catch (err) {
      setReceiptError(
        err.message || "Unable to send receipt."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="page-section">

      <h1>
        {isVerified
          ? "Payment Successful"
          : cancelled
            ? "Payment Cancelled"
            : failed
              ? "Payment Failed"
              : "Payment Status"}
      </h1>

      {loading && (
        <p>Checking order status...</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {order && (
        <div className="payment-summary">

          {isVerified && (
            <div style={{
              textAlign: "center",
              color: "#16803c",
              padding: "20px 0"
            }}>
              <CheckCircle2 size={60} />

              <h2>Payment Verified!</h2>

              <p>
                Thank you for shopping at SoleMate.
              </p>
            </div>
          )}

          <h2>Order #{order.id.slice(0, 8)}</h2>

          <p>Total: ₱{peso(order.total)}</p>

          <p>Order Status: {order.status}</p>

          <p>
            Payment Status: {order.payment_status}
          </p>

          {order.payment_status === "pending" && (
            <p>
              Awaiting backend payment verification.
            </p>
          )}

        </div>
      )}

      {isVerified && (
        <form
          className="checkout-form"
          onSubmit={handleSendReceipt}
          style={{ marginTop: "20px" }}
        >

          <h2>Send Payment Receipt</h2>

          <p className="muted">
            Enter your email address to receive
            your payment receipt.
          </p>

          <label htmlFor="receipt-email">
            Email Address
          </label>

          <input
            id="receipt-email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            maxLength={254}
            required
            disabled={sending}
            onChange={(e) => {
              setEmail(e.target.value);
              setReceiptMessage("");
              setReceiptError("");
            }}
          />

          <button
            type="submit"
            className="primary-button full-button"
            disabled={sending || Boolean(receiptMessage)}
          >
            {sending
              ? "Sending Receipt..."
              : receiptMessage
                ? "Receipt Submitted"
                : "Send Receipt"}
          </button>

          {receiptMessage && (
            <p style={{ color: "#16803c" }}>
              {receiptMessage}
            </p>
          )}

          {receiptError && (
            <p className="error-message">
              {receiptError}
            </p>
          )}

        </form>
      )}

      {!isVerified && (
        <button
          type="button"
          className="primary-button full-button"
          onClick={loadOrder}
          disabled={loading}
        >
          Refresh Status
        </button>
      )}

      <Link
        to="/orders"
        className="primary-button full-button"
      >
        View My Orders
      </Link>

      <Link
        to="/products"
        className="primary-button full-button"
      >
        Back to Shop
      </Link>

    </section>
  );
}

function NotFound() {
  return (
    <section className="page-section empty-state">
      <h1>404</h1>
      <h2>Page not found.</h2>

      <Link to="/" className="primary-button">
        Back to Home
      </Link>
    </section>
  );
}


export default function App() {
  const { user, authReady, logout } = useAuth();
  const location = useLocation();

  // Check existing login session
  if (!authReady) {
    return (
      <main className="page-section">
        Checking session...
      </main>
    );
  }

  // Require login before entering the website
  if (!user) {
    if (
      location.pathname !== "/login" &&
      location.pathname !== "/register"
    ) {
      return <Navigate to="/login" replace />;
    }

    return (
      <div className="app-shell">
        <OfflineBanner />

        <main>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </main>
      </div>
    );
  }
  if (user.role === "admin") {
    if (location.pathname !== "/admin") {
      return <Navigate to="/admin" replace />;
    }

    return (
      <Suspense fallback={<div role="status">Loading dashboard…</div>}>
        <Admin />
      </Suspense>
    );
  }

  if (location.pathname.startsWith("/admin")) {
    return <Navigate to="/" replace />;
  }
  // Website accessible after login
  return (
    <div className="app-shell">
      <OfflineBanner />
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/products"
            element={<Products />}
          />

          <Route
            path="/products/:id"
            element={<ProductDetails />}
          />

          <Route path="/cart" element={<Cart />} />

          <Route
            path="/checkout"
            element={<Checkout />}
          />

          <Route
            path="/login"
            element={
              <section className="sole-account-page">

                <div className="sole-account-card">

                  <div className="sole-account-header">
                    <span className="sole-account-brand">
                      SOLEMATE
                    </span>

                    <h1>My Account</h1>

                    <p>Your style. Your journey.</p>
                  </div>

                  <div className="sole-account-body">

                    <div className="sole-account-profile">

                      <div className="sole-account-avatar">
                        {(user?.name || user?.email || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="sole-account-details">

                        <h2>
                          {user?.name || "SoleMate Customer"}
                        </h2>

                        <p>Valued SoleMate member</p>

                        <span className="sole-account-member">
                          Member Account
                        </span>

                      </div>

                    </div>

                    <div className="sole-account-divider" />

                    <div className="sole-account-info">

                      <label>Email Address</label>

                      <div className="sole-account-email">
                        <span>✉</span>
                        {user?.email}
                      </div>

                    </div>

                    <div className="sole-account-actions">

                      <Link
                        to="/orders"
                        className="sole-account-orders"
                      >
                        <ShoppingBag size={25} />

                        <div>
                          <strong>My Orders</strong>

                          <small>
                            View and track your purchases
                          </small>
                        </div>

                        <ArrowRight size={20} />

                      </Link>

                      <button
                        type="button"
                        className="sole-account-logout"
                        onClick={async () => {
                          try {
                            await logout();
                          } catch (error) {
                            window.alert(error.message);
                          }
                        }}
                      >
                        Log out
                      </button>

                    </div>

                    <p className="sole-account-footer">
                      Every step. Your style.
                    </p>

                  </div>

                </div>

              </section>
            }
          />
          <Route
            path="/register"
            element={<Navigate to="/" replace />}
          />

          <Route
            path="/ai-assistant"
            element={
              <Suspense fallback={<div role="status">Loading shoe finder…</div>}>
                <AIAssistant />
              </Suspense>
            }
          />

          <Route
            path="/orders"
            element={<Orders />}
          />

          <Route
            path="/receipt-demo"
            element={<ReceiptDemo />}
          />

          <Route
            path="/payment/success"
            element={<PaymentReturn />}
          />

          <Route
            path="/payment/failed"
            element={<PaymentReturn failed />}
          />

          <Route
            path="/payment/cancelled"
            element={<PaymentReturn cancelled />}
          />

          <Route path="*" element={<NotFound />} />

        </Routes>
      </main>
      <BottomNav />

      <footer className="footer">
        <h2>solemate.</h2>

        <p>
          Find your perfect pair.
          Step with confidence.
        </p>

        <small>
          © {new Date().getFullYear()} SoleMate.
          All rights reserved.
        </small>
      </footer>
    </div>
  );
}
