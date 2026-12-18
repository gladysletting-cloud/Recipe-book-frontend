import { useState } from "react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function normalizeIngredient(value) {
  return value.trim().replace(/\s+/g, " ");
}

function getMatchScore(recipe) {
  const candidates = [
    recipe.matchScore,
    recipe.match_score,
    recipe.matchedCount,
    recipe.matched_count,
    recipe.matchCount,
    recipe.match_count,
    recipe.matches,
    recipe.score,
  ];

  for (const value of candidates) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }

  const matchedList =
    recipe.matchedIngredients ||
    recipe.matched_ingredients ||
    recipe.matchingIngredients ||
    recipe.matching_ingredients;

  if (Array.isArray(matchedList)) return matchedList.length;

  return 0;
}

function getMissingCount(recipe) {
  const candidates = [
    recipe.missingCount,
    recipe.missing_count,
    recipe.missing,
  ];

  for (const value of candidates) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }

  const missingList =
    recipe.missingIngredients || recipe.missing_ingredients;

  if (Array.isArray(missingList)) return missingList.length;

  return Number.POSITIVE_INFINITY;
}

function getMatchedIngredients(recipe) {
  const list =
    recipe.matchedIngredients ||
    recipe.matched_ingredients ||
    recipe.matchingIngredients ||
    recipe.matching_ingredients;

  return Array.isArray(list) ? list : [];
}

function getMissingIngredients(recipe) {
  const list =
    recipe.missingIngredients || recipe.missing_ingredients;

  return Array.isArray(list) ? list : [];
}

export default function WhatCanICookPage() {
  const [ingredientInput, setIngredientInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  function handleAddIngredient(event) {
    event.preventDefault();

    const normalized = normalizeIngredient(ingredientInput);

    if (!normalized) return;

    const exists = ingredients.some(
      (item) => item.toLowerCase() === normalized.toLowerCase()
    );

    if (exists) {
      setIngredientInput("");
      return;
    }

    setIngredients((prev) => [...prev, normalized]);
    setIngredientInput("");
  }

  function handleRemoveIngredient(ingredientToRemove) {
    setIngredients((prev) =>
      prev.filter(
        (item) =>
          item.toLowerCase() !== ingredientToRemove.toLowerCase()
      )
    );
  }

  function handleClearIngredients() {
    setIngredients([]);
    setRecipes([]);
    setErrorMessage("");
    setHasSearched(false);
    setIngredientInput("");
  }

  async function handleSubmitIngredients() {
    if (ingredients.length === 0) {
      setErrorMessage("Add at least one ingredient before searching.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setHasSearched(true);

    try {
      const params = new URLSearchParams();

      ingredients.forEach((ingredient) => {
        params.append("ingredients", ingredient);
      });

      let response = await fetch(
        `${API_URL}/recipes/match?${params.toString()}`
      );

      if (response.status === 405 || response.status === 404) {
        const postResponse = await fetch(`${API_URL}/recipes/match`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ingredients }),
        });

        if (postResponse.ok || !response.ok) {
          response = postResponse;
        }
      }

      if (!response.ok) {
        throw new Error("Failed to find matching recipes.");
      }

      const data = await response.json();

      const items = Array.isArray(data)
        ? data
        : data.items || data.results || data.recipes || [];

      const ranked = [...items].sort((a, b) => {
        const scoreDiff = getMatchScore(b) - getMatchScore(a);

        if (scoreDiff !== 0) return scoreDiff;

        const missingDiff = getMissingCount(a) - getMissingCount(b);

        if (missingDiff !== 0) return missingDiff;

        return String(a.title || "").localeCompare(
          String(b.title || "")
        );
      });

      setRecipes(ranked);
    } catch (error) {
      setRecipes([]);
      setErrorMessage(
        error.message || "Could not load matching recipes."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">
          Ingredient Matcher
        </p>

        <h1 className="mt-1 text-3xl font-bold text-stone-900">
          What Can I Cook?
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          Enter ingredients you already have. We&apos;ll match them
          against recipes and show the best options first.
        </p>
      </header>

      <section
        aria-labelledby="ingredient-input-heading"
        className="mb-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <h2
          id="ingredient-input-heading"
          className="text-lg font-semibold text-stone-900"
        >
          Your ingredients
        </h2>

        <p className="mt-1 text-sm text-stone-600">
          Add one ingredient at a time, then submit your list.
        </p>

        <form
          onSubmit={handleAddIngredient}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <div className="flex-1">
            <label htmlFor="ingredient-input" className="sr-only">
              Enter an ingredient
            </label>

            <input
              id="ingredient-input"
              type="text"
              value={ingredientInput}
              onChange={(event) =>
                setIngredientInput(event.target.value)
              }
              placeholder="Enter an ingredient (e.g. tomato)"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            Add Ingredient
          </button>
        </form>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-stone-700">
              Ingredient list ({ingredients.length})
            </p>

            {ingredients.length > 0 && (
              <button
                type="button"
                onClick={handleClearIngredients}
                className="text-xs font-semibold text-stone-500 hover:text-stone-700"
              >
                Clear all
              </button>
            )}
          </div>

          {ingredients.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-500">
              No ingredients added yet. Start by typing an ingredient
              above.
            </p>
          ) : (
            <ul
              className="mt-3 flex flex-wrap gap-2"
              aria-label="Selected ingredients"
            >
              {ingredients.map((ingredient) => (
                <li
                  key={ingredient.toLowerCase()}
                  className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-sm text-stone-800"
                >
                  <span>{ingredient}</span>

                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(ingredient)}
                    aria-label={`Remove ${ingredient}`}
                    className="rounded-full px-1 text-stone-500 hover:bg-orange-100 hover:text-stone-800"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-stone-100 pt-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleSubmitIngredients}
            disabled={loading}
            className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Finding Recipes..." : "Find Matching Recipes"}
          </button>

          <p className="text-xs text-stone-500">
            Tip: add a few ingredients for better matches.
          </p>
        </div>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <section aria-labelledby="matching-results-heading">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2
              id="matching-results-heading"
              className="text-xl font-bold text-stone-900"
            >
              Matching recipes
            </h2>

            <p className="mt-1 text-sm text-stone-600">
              Ranked by how many of your ingredients each recipe uses.
            </p>
          </div>

          {hasSearched && !loading && (
            <p className="text-sm text-stone-500">
              {recipes.length}{" "}
              {recipes.length === 1 ? "result" : "results"}
            </p>
          )}
        </div>

        {loading ? (
          <p className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
            Loading matching recipes...
          </p>
        ) : !hasSearched ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center">
            <p className="text-sm text-stone-600">
              Your matching recipes will appear here after you submit
              your ingredient list.
            </p>
          </div>
        ) : recipes.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-stone-800">
              No recipes matched your ingredients.
            </p>

            <p className="mt-1 text-sm text-stone-600">
              Try removing one ingredient or adding common pantry items.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {recipes.map((recipe, index) => {
              const matchScore = getMatchScore(recipe);
              const matchedIngredients =
                getMatchedIngredients(recipe);
              const missingIngredients =
                getMissingIngredients(recipe);
              const missingCount = getMissingCount(recipe);

              return (
                <article
                  key={recipe.id ?? `${recipe.title}-${index}`}
                  className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                          #{index + 1} match
                        </span>

                        <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">
                          {recipe.category || "General"}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-stone-900">
                        {recipe.id ? (
                          <Link
                            to={`/recipes/${recipe.id}`}
                            className="hover:text-teal-700 hover:underline"
                          >
                            {recipe.title || "Untitled recipe"}
                          </Link>
                        ) : (
                          recipe.title || "Untitled recipe"
                        )}
                      </h3>
                    </div>

                    <div className="rounded-xl bg-stone-50 px-3 py-2 text-center">
                      <p className="text-lg font-bold text-teal-800">
                        {matchScore}
                      </p>

                      <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                        matched
                      </p>
                    </div>
                  </div>

                  {recipe.description && (
                    <p className="mt-3 text-sm text-stone-600">
                      {recipe.description}
                    </p>
                  )}

                  <div className="mt-4 space-y-2 text-sm">
                    {matchedIngredients.length > 0 && (
                      <p className="text-stone-700">
                        <span className="font-semibold text-teal-800">
                          Uses:
                        </span>{" "}
                        {matchedIngredients.join(", ")}
                      </p>
                    )}

                    {missingIngredients.length > 0 && (
                      <p className="text-stone-700">
                        <span className="font-semibold text-orange-700">
                          Missing:
                        </span>{" "}
                        {missingIngredients.join(", ")}
                      </p>
                    )}

                    {matchedIngredients.length === 0 &&
                      missingIngredients.length === 0 &&
                      Number.isFinite(missingCount) && (
                        <p className="text-stone-600">
                          Missing {missingCount} ingredient
                          {missingCount === 1 ? "" : "s"}.
                        </p>
                      )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
                    <span>
                      {recipe.servings
                        ? `Servings: ${recipe.servings}`
                        : "Recipe match"}
                    </span>

                    {recipe.id ? (
                      <Link
                        to={`/recipes/${recipe.id}`}
                        className="font-semibold text-teal-700 hover:underline"
                      >
                        View Recipe
                      </Link>
                    ) : (
                      <span className="font-medium text-stone-400">
                        Details unavailable
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}