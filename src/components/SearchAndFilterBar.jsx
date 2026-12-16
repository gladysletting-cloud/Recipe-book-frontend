export default function SearchAndFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories = ["All", "Breakfast", "Lunch", "Dinner", "Dessert", "Snacks"],
}) {
  return (
    <section
      aria-label="Recipe search and filters"
      className="mb-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex-1">
          <label htmlFor="recipe-search" className="sr-only">
            Search recipes
          </label>
          <input
            id="recipe-search"
            type="search"
            placeholder="Search recipes by title or ingredient..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>

    <div
      role="group"
      aria-label="Recipe categories"
      className="flex flex-wrap gap-2"
    >
      {categories.map((category) => {
        const isActive = selectedCategory === category;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={isActive}
            onClick={() => onCategoryChange(category)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              isActive
                ? "bg-teal-700 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  </div>
</section>
  );
}                                                                                                   