import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FavoriteButton from "../components/FavoriteButton";
import { useAuth } from "../context/AuthContext";

export default function FavoritesPage() {
  const { authFetch } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadFavorites() {
      setLoading(true);
      setErrorMessage("");
      try {
        const response = await authFetch("/favorites");
        if (!response.ok) throw new Error("Failed to load favorites.");
        const data = await response.json();
        if (isMounted) setFavorites(Array.isArray(data) ? data : data.items || []);
      } catch (error) {
        if (isMounted) setErrorMessage(error.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadFavorites();
    return () => {
      isMounted = false;
    };
  }, [authFetch]);

  function handleUnfavorite(recipeId, isStillSaved) {
    if (!isStillSaved) {
      setFavorites((prev) => prev.filter((item) => item.id !== recipeId));
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-stone-900">My Favorite Recipes</h1>
        <p className="mt-1 text-sm text-stone-600">
          Your saved recipes ready whenever you want to cook.
        </p>
      </header>

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-stone-600">Loading favorites...</p>
      ) : favorites.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <p className="text-sm text-stone-600">You have not saved any recipes yet.</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Browse Recipes
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((recipe) => (
            <article
              key={recipe.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-orange-700">
                    {recipe.category || "General"}
                  </span>
                  <FavoriteButton
                    recipeId={recipe.id}
                    initialFavorited={true}
                    onToggle={handleUnfavorite}
                  />
                </div>
                <h2 className="text-lg font-bold text-stone-900">
                  <Link to={`/recipes/${recipe.id}`} className="hover:text-teal-700 hover:underline">
                    {recipe.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-stone-600">{recipe.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}