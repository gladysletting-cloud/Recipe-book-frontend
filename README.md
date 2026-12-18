# Recipe Book Frontend

A React web application for the **Recipe Book System**, designed so anyone—whether they are a home cook, a food creator, a teammate, or a first-time reviewer—can understand what the website does, how it works, and how to run or deploy it.

---

## What This Website Is 

Think of this frontend as the **storefront and kitchen counter** of a digital cookbook. People open it in a web browser to:

* Look through recipes without flipping heavy books.
* Change how many people a recipe serves and see the ingredient amounts adjust.
* Check what they can cook with ingredients they already have.
* Save favorite recipes to their own account.
* Send a small **M-Pesa tip** to the person who shared a recipe they loved.

The browser screen itself does **not** store the master database or talk directly to Safaricom's payment servers in a secret way. Instead, it sends requests to the **FastAPI backend** (`Recipe-book-backend`), which handles accounts, recipe data, payment records, and confirmation callbacks.

---

## How the Pieces Fit Together

1. **The User's Browser (React Frontend):** Renders pages, buttons, forms, and live status messages.
2. **Navigation & Access Control (`App.jsx`, `AuthContext.jsx`, `ProtectedRoute.jsx`):** Decides which pages are open to everyone and which pages require signing in (like `/favorites`) or admin access (like `/admin`).
3. **Backend API (FastAPI):** Supplies recipes, scaled servings, user accounts, tip totals, and M-Pesa STK Push requests.
4. **Database & Payment Callback Layer:** Tracks payments as `pending`, `completed`, or `failed` so the website can show accurate receipts and totals.

---

## Pages & Features Explained for Everyone

* **Recipes Home (`/` — `RecipesPage.jsx`):** The main catalog where visitors browse available dishes.
* **Recipe Detail (`/recipes/:id` — `RecipeDetailPage.jsx`):** Shows the full recipe—title, category, description, ingredients, step-by-step instructions, a favorite button, serving scaling controls (`1` to `100`), and the M-Pesa tip box at the bottom.
* **What Can I Cook? (`/what-can-i-cook` — `WhatCanICookPage.jsx`):** Helps match recipes against ingredients already sitting in the kitchen.
* **Favorites (`/favorites` — `FavoritesPage.jsx`):** Personal saved list for signed-in users.
* **Sign In & Register (`/login`, `/register`):** Account creation and session/token management.
* **Admin Dashboard (`/admin` — `AdminDashboardPage.jsx`):** Restricted management area for administrators.
* **Tip a Creator (`TipCreatorMpesa.jsx`):** A self-contained M-Pesa tipping card placed on `RecipeDetailPage` so supporters can appreciate creators directly.

---

## Project Structure

```text
src/
├── components/
│   ├── FavoriteButton.jsx
│   ├── ProtectedRoute.jsx
│   └── TipCreatorMpesa.jsx
├── context/
│   └── AuthContext.jsx
├── pages/
│   ├── AdminDashboardPage.jsx
│   ├── FavoritesPage.jsx
│   ├── LoginPage.jsx
│   ├── RecipeDetailPage.jsx
│   ├── RecipesPage.jsx
│   ├── RegisterPage.jsx
│   └── WhatCanICookPage.jsx
├── App.jsx
└── main.jsx