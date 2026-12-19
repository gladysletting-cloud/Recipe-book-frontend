import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import FavoritesPage from "./pages/FavoritesPage";
import LoginPage from "./pages/LoginPage";
import RecipeDetailPage from "./pages/RecipeDetailPage";
import RecipesPage from "./pages/RecipesPage";
import RegisterPage from "./pages/RegisterPage";
import WhatCanICookPage from "./pages/WhatCanICookPage";

function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();

  return (
    <nav className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-lg font-bold text-teal-800">
          Recipe Book
        </Link>

<div className="flex flex-wrap items-center gap-4 text-sm font-medium text-stone-700">
  <Link to="/" className="hover:text-teal-700">Recipes</Link>
  <Link to="/what-can-i-cook" className="hover:text-teal-700">What Can I Cook?</Link>
  {isAuthenticated && (
    <Link to="/favorites" className="hover:text-teal-700">Favorites</Link>
  )}
  {isAdmin && (
    <Link to="/admin" className="hover:text-teal-700">Admin</Link>
  )}
  {isAuthenticated ? (
    <>
      <span className="text-xs text-stone-500">Hi, {user?.username}</span>
      <button
        type="button"
        onClick={logout}
        className="rounded-lg border border-stone-300 px-3 py-1 text-xs font-semibold hover:bg-stone-50"
      >
        Sign Out
      </button>
    </>
  ) : (
    <>
      <Link to="/login" className="hover:text-teal-700">Sign In</Link>
      <Link
        to="/register"
        className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
      >
        Register
      </Link>
    </>
  )}
</div>
  </div>
</nav>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <div className="min-h-screen bg-stone-50 text-stone-900">
          <Navbar />
          <Routes>
            <Route path="/" element={<RecipesPage />} />
            <Route path="/recipes/:id" element={<RecipeDetailPage />} />
            <Route path="/what-can-i-cook" element={<WhatCanICookPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/favorites"
              element={
                <ProtectedRoute>
                  <FavoritesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}                                                                                                         
