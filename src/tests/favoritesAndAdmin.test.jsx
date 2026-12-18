import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import AdminDashboardPage from "../pages/AdminDashboardPage";
import FavoritesPage from "../pages/FavoritesPage";

function createUrlMockFetch(routes) {
  return vi.fn(async (url, options = {}) => {
    const method = (options.method || "GET").toUpperCase();
    const matched = routes.find(
      (route) => url.includes(route.path) && (!route.method || route.method === method)
    );

    if (!matched) {
      return {
        ok: false,
        status: 404,
        json: async () => ({ detail: `Unhandled mock for ${method} ${url}` }),
      };
    }

    const payload = typeof matched.data === "function" ? matched.data() : matched.data;
    return {
      ok: true,
      status: 200,
      json: async () => payload,
    };
  });
}

describe("Favorites and Admin dashboard tests", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("displays saved recipes and removes one when un-favorited", async () => {
    const user = { id: "1", username: "Ted", email: "ted@mail.com", role: "user" };
    localStorage.setItem("rb_token", "token-user");
    localStorage.setItem("rb_user", JSON.stringify(user));

    globalThis.fetch = createUrlMockFetch([
      { path: "/auth/me", method: "GET", data: user },
      {
        path: "/favorites",
        method: "GET",
        data: [{ id: "5", title: "Pilau", category: "Dinner", description: "Spiced rice" }],
      },
      { path: "/favorites/5", method: "DELETE", data: { ok: true } },
    ]);

    render(
      <MemoryRouter>
        <AuthProvider>
          <FavoritesPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Pilau")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /remove from favorites/i }));

    await waitFor(() => {
      expect(screen.queryByText("Pilau")).not.toBeInTheDocument();
    });
  });

  it("allows admins to approve and delete recipes on AdminDashboardPage", async () => {
    const admin = { id: "99", username: "Admin", email: "admin@mail.com", role: "admin" };
    localStorage.setItem("rb_token", "token-admin");
    localStorage.setItem("rb_user", JSON.stringify(admin));

    globalThis.fetch = createUrlMockFetch([
      { path: "/auth/me", method: "GET", data: admin },
      {
        path: "/admin/recipes",
        method: "GET",
        data: [{ id: "7", title: "Chapati", category: "Dinner", status: "pending" }],
      },
      { path: "/admin/recipes/7/approve", method: "PATCH", data: { status: "approved" } },
      { path: "/admin/recipes/7", method: "DELETE", data: { deleted: true } },
    ]);

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminDashboardPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Chapati")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /approve/i }));
    await waitFor(() => {
      expect(screen.getByText("approved")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    await waitFor(() => {
      expect(screen.queryByText("Chapati")).not.toBeInTheDocument();
    });
  });
});