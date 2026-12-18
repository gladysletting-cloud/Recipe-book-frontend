import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProtectedRoute from "../components/ProtectedRoute";
import { AuthProvider, useAuth } from "../context/AuthContext";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";

function HomeView() {
  const { user, logout } = useAuth();
  return (
    <div>
      <p>Signed in as {user?.username}</p>
      <button type="button" onClick={logout}>
        Sign Out
      </button>
    </div>
  );
}

function renderWithRouter(startPath = "/login") {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[startPath]}>
        <Routes>
          <Route path="/" element={<HomeView />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute>
                <div>Favorites List</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <div>Admin Page</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("Frontend authentication tests", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("sends guests from /favorites to /login", () => {
    renderWithRouter("/favorites");

    expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.queryByText("Favorites List")).not.toBeInTheDocument();
  });

  it("hides /admin from regular users", () => {
    localStorage.setItem("rb_token", "sample-token");
    localStorage.setItem(
      "rb_user",
      JSON.stringify({ id: "1", username: "Cook", email: "cook@mail.com", role: "user" })
    );

    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: "1", username: "Cook", email: "cook@mail.com", role: "user" }),
    });

    renderWithRouter("/admin");

    expect(screen.queryByText("Admin Page")).not.toBeInTheDocument();
  });

  it("signs in a user, keeps token in localStorage, and signs out", async () => {
   const mockUser = {
      id: "1",
      username: "Ted",
      email: "ted@mail.com",
      role: "user",
      auth_provider: "local",
    };

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: "token-abc",
          token_type: "bearer",
          user: mockUser,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });

    renderWithRouter("/login");

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "ted@mail.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "pass123" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText("Signed in as Ted")).toBeInTheDocument();
      expect(localStorage.getItem("rb_token")).toBe("token-abc");
    });

    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));

    expect(localStorage.getItem("rb_token")).toBeNull();
    expect(localStorage.getItem("rb_user")).toBeNull();
  });

  it("shows an error alert when login fails", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      json: async () => ({ detail: "Wrong email or password" }),
    });

    renderWithRouter("/login");

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "no@mail.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "badpass" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Wrong email or password");
    });
  });

  it("registers a new user on /register", async () => {
    const mockUser = {
      id: "2",
      username: "ChefTwo",
      email: "two@mail.com",
      role: "user",
      auth_provider: "local",
    };

    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: "token-new",
          token_type: "bearer",
          user: mockUser,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockUser,
      });
    renderWithRouter("/register");

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "ChefTwo" } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "two@mail.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "pass123" } });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText("Signed in as ChefTwo")).toBeInTheDocument();
      expect(localStorage.getItem("rb_token")).toBe("token-new");
    });
  });
});