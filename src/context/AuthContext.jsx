import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("rb_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("rb_token") || null;
  });

  const [loading, setLoading] = useState(() => {
    return Boolean(localStorage.getItem("rb_token"));
  });

  useEffect(() => {
    if (!token) {
      return;
    }

    let isMounted = true;

    async function verifySession() {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Session is no longer valid.");
        }

        const profile = await response.json();

        if (isMounted) {
          setUser(profile);
          localStorage.setItem("rb_user", JSON.stringify(profile));
        }
      } catch {
        if (isMounted) {
          setUser(null);
          setToken(null);
          localStorage.removeItem("rb_token");
          localStorage.removeItem("rb_user");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [token]);

  function saveSession(authData) {
    setToken(authData.access_token);
    setUser(authData.user);
    localStorage.setItem("rb_token", authData.access_token);
    localStorage.setItem("rb_user", JSON.stringify(authData.user));
  }

  async function register(username, email, password) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Registration failed.");
    }

    saveSession(data);
    return data.user;
  }

  async function login(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Invalid email or password.");
    }

    saveSession(data);
    return data.user;
  }

  async function socialLogin(idToken) {
    const response = await fetch(`${API_URL}/auth/social`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id_token: idToken }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Google sign-in failed.");
    }

    saveSession(data);
    return data.user;
  }

  function logout() {
    setToken(null);
    setUser(null);
    setLoading(false);

    localStorage.removeItem("rb_token");
    localStorage.removeItem("rb_user");
  }

  function authFetch(endpoint, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    return fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  }

  const contextValue = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === "admin",
    register,
    login,
    socialLogin,
    logout,
    authFetch,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}