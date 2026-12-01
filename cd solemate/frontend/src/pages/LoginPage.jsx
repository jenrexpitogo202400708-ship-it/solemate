import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setError("");

    try {
      const loggedInUser = await login(email, password);
      navigate(loggedInUser.role === "admin" ? "/admin" : "/", {
        replace: true
      });
    } catch (err) {
      setError(err.message || "Unable to log in.");
    }
  }

  return (
    <section className="sm-login-page">
      <div className="sm-login-showcase">
        <picture>
          <source
            media="(min-width: 769px)"
            srcSet="/solemate-banner.jpg"
          />
          <img
            src="/solemate-banner-mobile.jpg"
            alt="SoleMate sneaker collection"
            className="sm-login-banner"
            width="640"
            height="709"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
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
              onChange={(event) => setEmail(event.target.value)}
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
                onChange={(event) => setPassword(event.target.value)}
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
