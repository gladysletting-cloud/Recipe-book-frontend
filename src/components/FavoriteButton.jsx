import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function FavoriteButton({ recipeId, initialFavorited = false, onToggle }) {
  const { isAuthenticated, authFetch } = useAuth();
  const navigate = useNavigate();
  const [isFavorited, setIsFavorited] = useState(initialFavorited);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleToggleFavorite() {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    try {
      const method = isFavorited ? "DELETE" : "POST";
      const response = await authFetch(`/favorites/${recipeId}`, { method });
      if (!response.ok) throw new Error("Could not update favorite.");

      const nextState = !isFavorited;
      setIsFavorited(nextState);
      onToggle?.(recipeId, nextState);
    }catch{
        setErrorMessage("Could not Update favorite. Please try again.")
    }finally {
      setIsSaving(false);
    }
  }

    return (
        <div>
            <button
                type="button"
                aria-pressed={isFavorited}
                aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
                disabled={isSaving}
                onClick={handleToggleFavorite}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${isFavorited
                        ? "border-red-200 bg-red-50 text-red-600"
                        : "border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                    }`}
            >
                <span aria-hidden="true">{isFavorited ? "♥" : "♡"}</span>
                <span>{isFavorited ? "Saved" : "Save"}</span>
            </button>
            {errorMessage && (
                <p role="alert" className="text-xs text-red-600">
                    {errorMessage}
                </p>
            )}
        </div>
    );
}