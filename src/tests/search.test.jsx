import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import RecipesPage from "../pages/RecipesPage";

const sampleRecipes = [
  { id: "1", title: "Ugali & Sukuma", category: "Dinner", description: "Classic Kenyan staple", servings: 2 },
  { id: "2", title: "Mandazi", category: "Breakfast", description: "Sweet fried dough", servings: 4 },
];

describe("Search and category filter tests", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("renders recipes and sends search query to API", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sampleRecipes,
    });

render(
  <MemoryRouter>
    <AuthProvider>
      <RecipesPage />
    </AuthProvider>
  </MemoryRouter>
);

await waitFor(() => {
  expect(screen.getByText("Ugali & Sukuma")).toBeInTheDocument();
});

const searchInput = screen.getByPlaceholderText(/search recipes/i);
fireEvent.change(searchInput, { target: { value: "Mandazi" } });

await waitFor(() => {
  expect(globalThis.fetch).toHaveBeenLastCalledWith(
    expect.stringContaining("q=Mandazi")
  );
});
  });

  it("filters recipes when a category button is clicked", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [sampleRecipes[1]],
    });

render(
  <MemoryRouter>
    <AuthProvider>
      <RecipesPage />
    </AuthProvider>
  </MemoryRouter>
);

const breakfastBtn = screen.getByRole("button", { name: "Breakfast" });
fireEvent.click(breakfastBtn);

await waitFor(() => {
  expect(breakfastBtn).toHaveAttribute("aria-pressed", "true");
  expect(globalThis.fetch).toHaveBeenLastCalledWith(
    expect.stringContaining("category=Breakfast")
  );
});
  });
});                                                                                              