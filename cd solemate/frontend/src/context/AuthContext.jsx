
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { supabase } from "../api/supabase";

const AuthContext = createContext(null);

// GET USER AND ROLE FROM SUPABASE
async function formatUser(authUser) {
  if (!authUser) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authUser.id)
    .single();

  if (error) {
    console.error("Profile error:", error);
    throw new Error("Unable to load your account role.");
  }

  return {
    id: authUser.id,
    email: authUser.email,
    name:
      authUser.user_metadata?.full_name ||
      authUser.email?.split("@")[0] ||
      "User",
    role: profile.role === "admin"
      ? "admin"
      : "customer"
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let active = true;
    let requestId = 0;

    async function loadUser(authUser) {
      const currentRequest = ++requestId;

      try {
        const formattedUser = await formatUser(authUser);

        if (active && currentRequest === requestId) {
          setUser(formattedUser);
        }
      } catch (error) {
        console.error("Auth error:", error);

        if (active && currentRequest === requestId) {
          setUser(null);
        }
      } finally {
        if (active && currentRequest === requestId) {
          setAuthReady(true);
        }
      }
    }

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setTimeout(() => {
          if (active) {
            loadUser(session?.user);
          }
        }, 0);
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // LOGIN
  async function login(email, password) {
    setLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password
        });

      if (error) throw error;

      const loggedInUser = await formatUser(data.user);

      setUser(loggedInUser);

      return loggedInUser;
    } finally {
      setLoading(false);
    }
  }

  // REGISTER
  async function register(name, email, password) {
    setLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: name.trim()
            }
          }
        });

      if (error) throw error;

      if (!data.user) {
        throw new Error("Account registration failed.");
      }

      const registeredUser = data.session
        ? await formatUser(data.user)
        : null;

      if (registeredUser) {
        setUser(registeredUser);
      }

      return {
        user: registeredUser,
        requiresEmailConfirmation: !data.session,
        message: data.session
          ? "Account created successfully!"
          : "Please check your email to confirm your account."
      };
    } catch (error) {
      console.error("REGISTER ERROR:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  // LOGOUT
  async function logout() {
    setLoading(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      localStorage.removeItem("solemate_token");
      localStorage.removeItem("solemate_user");

      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authReady,
        isAdmin: user?.role === "admin",
        isCustomer: user?.role === "customer",
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
