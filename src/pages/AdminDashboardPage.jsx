import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboardPage() {
  const { authFetch } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchAllRecipes() {
      setLoading(true);
      setErrorMessage("");
      try {
        const response = await authFetch("/admin/recipes");
        if (!response.ok) throw new Error("Failed to load admin recipe queue.");
        const data = await response.json();
        if (isMounted) setRecipes(Array.isArray(data) ? data : data.items || []);
      } catch (error) {
        if (isMounted) setErrorMessage(error.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchAllRecipes();
    return () => {
      isMounted = false;
    };
  }, [authFetch]);

  async function handleApprove(recipeId) {
    const response = await authFetch(`/admin/recipes/${recipeId}/approve`, {
      method: "PATCH",
    });
    if (response.ok) {
      setRecipes((prev) =>
        prev.map((item) => (item.id === recipeId ? { ...item, status: "approved" } : item))
      );
    }
  }

  async function handleDelete(recipeId) {
    const response = await authFetch(`/admin/recipes/${recipeId}`, {
      method: "DELETE",
    });
    if (response.ok) {
      setRecipes((prev) => prev.filter((item) => item.id !== recipeId));
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-stone-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-stone-600">
          Review, approve, or remove community recipe submissions.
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
        <p className="text-sm text-stone-600">Loading moderation queue...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-600">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {recipes.map((recipe) => (
                <tr key={recipe.id}>
                  <td className="px-4 py-3 font-medium text-stone-900">{recipe.title}</td>
                  <td className="px-4 py-3 text-stone-600">{recipe.category || "General"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                      {recipe.status || "pending"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {recipe.status !== "approved" && (
                      <button
                        type="button"
                        onClick={() => handleApprove(recipe.id)}
                        className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(recipe.id)}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}