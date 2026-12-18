import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FavoriteButton from "../components/FavoriteButton";
import TipCreatorMpesa from "../components/TipCreatorMpesa";
import { useAuth } from "../context/AuthContext";

export default function RecipeDetailPage() {
  const { id } = useParams();
  const { authFetch } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [requestedServings, setRequestedServings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadRecipe() {
      setLoading(true);
      setErrorMessage("");
      setNotFound(false);

      try {
        const params = new URLSearchParams();

        if (requestedServings && requestedServings > 0) {
          params.set("servings", String(requestedServings));
        }

        const queryString = params.toString();
        const url = `/recipes/${id}${queryString ? `?${queryString}` : ""}`;

        const response = await authFetch(url);

        if (response.status === 404) {
          if (isMounted) setNotFound(true);
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load recipe.");
        }

        const data = await response.json();

        if (isMounted) {
          setRecipe(data);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadRecipe();

    return () => {
      isMounted = false;
    };
  }, [id, requestedServings, authFetch]);

  const currentServings = recipe?.servings || 2;
  const steps = recipe?.steps || recipe?.instructions || [];
  const ingredients = Array.isArray(recipe?.ingredients)
    ? recipe.ingredients
    : [];

  function changeServings(delta) {
    const next = Math.min(100, Math.max(1, currentServings + delta));
    setRequestedServings(next);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <p className="text-sm text-stone-600">Loading recipe...</p>
      </main>
    );
  }

  if (errorMessage) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {errorMessage}
        </div>

        <Link
          to="/"
          className="mt-4 inline-block text-sm font-semibold text-teal-700 hover:underline"
        >
          Back to recipes
        </Link>
      </main>
    );
  }

  if (notFound || !recipe) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-stone-900">
            Recipe not found
          </h1>

          <p className="mt-2 text-sm text-stone-600">
            This recipe may have been removed or is no longer available.
          </p>

          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Browse Recipes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to="/"
        className="text-sm font-semibold text-teal-700 hover:underline"
      >
        ← Back to recipes
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">
              {recipe.category || "General"}
            </span>

            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
              {currentServings} servings
            </span>
          </div>

          <h1 className="text-3xl font-bold text-stone-900">
            {recipe.title}
          </h1>

          {recipe.description && (
            <p className="mt-2 max-w-2xl text-sm text-stone-600">
              {recipe.description}
            </p>
          )}
        </div>

        <FavoriteButton recipeId={recipe.id ?? id} />
      </header>

      <section
        aria-labelledby="servings-heading"
        className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
      >
        <div>
          <h2
            id="servings-heading"
            className="text-base font-semibold text-stone-900"
          >
            Adjust servings
          </h2>

          <p className="mt-1 text-xs text-stone-600">
            Ingredient quantities are scaled to the number of servings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => changeServings(-1)}
            disabled={currentServings <= 1}
            aria-label="Decrease servings"
            className="h-9 w-9 rounded-lg border border-stone-300 text-lg font-semibold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            −
          </button>

          <span
            aria-live="polite"
            className="min-w-10 text-center text-lg font-bold text-teal-800"
          >
            {currentServings}
          </span>

          <button
            type="button"
            onClick={() => changeServings(1)}
            disabled={currentServings >= 100}
            aria-label="Increase servings"
            className="h-9 w-9 rounded-lg border border-stone-300 text-lg font-semibold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            +
          </button>
        </div>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section
          aria-labelledby="ingredients-heading"
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
        >
          <h2
            id="ingredients-heading"
            className="text-lg font-bold text-stone-900"
          >
            Ingredients
          </h2>

          {ingredients.length === 0 ? (
            <p className="mt-3 text-sm text-stone-600">
              No ingredients listed.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-stone-100 text-sm">
              {ingredients.map((ingredient, index) => {
                const quantity =
                  ingredient.quantity !== null &&
                  ingredient.quantity !== undefined
                    ? `${ingredient.quantity}${ingredient.unit ? ` ${ingredient.unit}` : ""}`
                    : "";

                return (
                  <li
                    key={`${ingredient.name}-${index}`}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="text-stone-800">
                      {ingredient.display || ingredient.name}
                    </span>

                    {quantity && (
                      <span className="shrink-0 font-medium text-stone-600">
                        {quantity}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="steps-heading"
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
        >
          <h2
            id="steps-heading"
            className="text-lg font-bold text-stone-900"
          >
            Instructions
          </h2>

          {steps.length === 0 ? (
            <p className="mt-3 text-sm text-stone-600">
              No instructions listed.
            </p>
          ) : (
            <ol className="mt-3 list-decimal space-y-3 pl-5 text-sm text-stone-700">
              {steps.map((step, index) => (
                <li key={index} className="pl-1">
                  {step}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
      <section aria-labelledby="tip-creator-heading" className="mt-6">
     <h2 id="tip-creator-heading" className="sr-only">
       Tip Creator
     </h2>
     <TipCreatorMpesa
       recipeId={recipe.id ?? Number(id)}
       recipeTitle={recipe.title}
       creatorName={recipe.author_name || recipe.creator_name || "Creator"}
     />
   </section>
    </main>
  );
}