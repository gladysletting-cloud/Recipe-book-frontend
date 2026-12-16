import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FavoriteButton from "../components/FavoriteButton";
import SearchAndFilterBar from "../components/SearchAndFilterBar";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

async function fetchRecipes() {
  setLoading(true);
  setErrorMessage("");
  try {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedCategory !== "All") params.set("category", selectedCategory);

    const queryString = params.toString();
    const url = `${API_URL}/recipes${queryString ? `?${queryString}` : ""}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to load recipes.");

    const data = await response.json();
    if (isMounted) setRecipes(Array.isArray(data) ? data : data.items || []);
  } catch (error) {
    if (isMounted) setErrorMessage(error.message);
  } finally {
    if (isMounted) setLoading(false);
  }
}

fetchRecipes();
return () => {
  isMounted = false;
};
  }, [searchQuery, selectedCategory]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-stone-900">Explore Recipes</h1>
        <p className="mt-1 text-sm text-stone-600">
          Browse community dishes by name, ingredient, or category.
        </p>
      </header>

  <SearchAndFilterBar
    searchQuery={searchQuery}
    onSearchChange={setSearchQuery}
    selectedCategory={selectedCategory}
    onCategoryChange={setSelectedCategory}
  />

  {errorMessage && (
    <div
      role="alert"
      className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      {errorMessage}
    </div>
  )}

  {loading ? (
    <p className="text-sm text-stone-600">Loading recipes...</p>
  ) : recipes.length === 0 ? (
    <p className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-600">
      No recipes matched your search.
    </p>
  ) : (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((recipe) => (
        <article
          key={recipe.id}
          className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
        >
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-medium text-orange-800">
                {recipe.category || "General"}
              </span>
              <FavoriteButton recipeId={recipe.id} />
            </div>
            <h2 className="text-lg font-bold text-stone-900">
              <Link
                to={`/recipes/${recipe.id}`}
                className="hover:text-teal-700 hover:underline"
              >
                {recipe.title}
              </Link>
            </h2>
            <p className="mt-2 line-clamp-2 text-sm text-stone-600">
              {recipe.description}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
            <span>Servings: {recipe.servings || 2}</span>
            <Link
              to={`/recipes/${recipe.id}`}
              className="font-semibold text-teal-700 hover:underline"
            >
              View Recipe
            </Link>
          </div>
        </article>
      ))}
    </div>
  )}
</main>
  );
}                                                                               