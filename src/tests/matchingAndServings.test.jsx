import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import WhatCanICookPage from "../pages/WhatCanICookPage";
import RecipeDetailPage from "../pages/RecipeDetailPage";

describe("Ingredient matching tests", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("finds recipes using available ingredients", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: 1,
          title: "Rice and Beans",
          category: "Dinner",
          description: "A simple meal",
          matched_count: 2,
        },
      ],
    });

    render(
      <MemoryRouter>
        <WhatCanICookPage />
      </MemoryRouter>
    );

    fireEvent.change(
      screen.getByLabelText(/available ingredients/i),
      { target: { value: "rice, beans" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /find recipes/i })
    );

    expect(
      await screen.findByText("Rice and Beans")
    ).toBeInTheDocument();

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining("ingredients=")
    );
  });

  it("shows a message when no matching recipes are found", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    render(
      <MemoryRouter>
        <WhatCanICookPage />
      </MemoryRouter>
    );

    fireEvent.change(
      screen.getByLabelText(/available ingredients/i),
      { target: { value: "rice" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /find recipes/i })
    );

    expect(
      await screen.findByText(/no matching recipes found/i)
    ).toBeInTheDocument();
  });
});

describe("Recipe servings tests", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("loads a recipe and updates the number of servings", async () => {
    globalThis.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 1,
          title: "Pilau",
          description: "Kenyan pilau",
          category: "Dinner",
          servings: 2,
          ingredients: [
            {
              name: "Rice",
              quantity: 2,
              unit: "cups",
            },
          ],
          steps: ["Wash rice", "Cook rice"],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 1,
          title: "Pilau",
          description: "Kenyan pilau",
          category: "Dinner",
          servings: 4,
          ingredients: [
            {
              name: "Rice",
              quantity: 4,
              unit: "cups",
            },
          ],
          steps: ["Wash rice", "Cook rice"],
        }),
      });

    render(
      <MemoryRouter initialEntries={["/recipes/1"]}>
        <Routes>
          <Route
            path="/recipes/:id"
            element={<RecipeDetailPage />}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Pilau")
    ).toBeInTheDocument();

    const servingsInput = screen.getByLabelText(/number of servings/i);

    fireEvent.change(servingsInput, {
      target: { value: "4" },
    });

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenLastCalledWith(
        expect.stringContaining("servings=4")
      );
    });

    expect(await screen.findByText(/4 cups Rice/i)).toBeInTheDocument();
  });
});