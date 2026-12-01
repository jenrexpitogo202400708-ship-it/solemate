
import { useState } from "react";
import { supabase } from "../api/supabase";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(e) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim() || !password) {
      setError("Please complete all fields.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    setLoading(true);

    try {
      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: fullName.trim()
            }
          }
        });

      if (signUpError) {
        throw signUpError;
      }

      if (!data.user) {
        throw new Error(
          "Registration did not return a user."
        );
      }

      if (data.session) {
        setSuccess(
          "Account created successfully! You can now continue."
        );
      } else {
        setSuccess(
          "Registration submitted! Check your email for a confirmation link if required."
        );
      }

      setFullName("");
      setEmail("");
      setPassword("");

    } catch (err) {
      console.error("Registration error:", err);

      if (
        err.message?.toLowerCase().includes("failed to fetch")
      ) {
        setError(
          "Cannot connect to Supabase. Check your project URL, internet connection, and Supabase project status."
        );
      } else {
        setError(
          err.message || "Registration failed."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-section">
      <div
        style={{
          maxWidth: "530px",
          margin: "40px auto"
        }}
      >
        <h1>Create Account</h1>
        <p>Join SoleMate today.</p>

        <form onSubmit={handleRegister}>
          <label htmlFor="register-name">
            Full Name
          </label>

          <input
            id="register-name"
            type="text"
            value={fullName}
            onChange={(e) =>
              setFullName(e.target.value)
            }
            placeholder="Enter your full name"
            required
          />

          <label htmlFor="register-email">
            Email Address
          </label>

          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">
            Password
          </label>

          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            placeholder="Create a password"
            autoComplete="new-password"
            minLength={8}
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Register"}
          </button>
        </form>

        {error && (
          <p role="alert" style={{ color: "#b42318" }}>
            {error}
          </p>
        )}

        {success && (
          <p role="status" style={{ color: "#267a35" }}>
            {success}
          </p>
        )}
      </div>
    </div>
  );
}
