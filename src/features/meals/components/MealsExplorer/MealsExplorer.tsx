import Link from "next/link";

import type { Meal } from "../../types/meal.types";
import type { MealSearch } from "../../repositories/meal.repository";
import {
  MEAL_CATEGORIES,
  MEAL_QUICK_FILTERS,
  MEAL_SORT_OPTIONS,
} from "../../constants/meal.constants";
import { MealsGrid } from "../MealsGrid/MealsGrid";
import "./meals-explorer.scss";

interface MealsExplorerProps {
  readonly meals: Meal[];
  readonly search: MealSearch;
  readonly filtered: number;
  readonly page: number;
  readonly totalPages: number;
}

export function MealsExplorer({
  meals,
  search,
  filtered,
  page,
  totalPages,
}: MealsExplorerProps) {
  function pageUrl(nextPage: number) {
    const params = new URLSearchParams({
      search: search.search,
      category: search.category,
      quick: search.quick,
      sort: search.sort,
      page: String(nextPage),
    });
    return `/meals?${params}`;
  }

  return (
    <section className="meals-explorer" aria-label="Find recipes">
      <div className="explorer-toolbar">
        <p className="result-count" aria-live="polite">
          Showing <strong>{meals.length}</strong> of <strong>{filtered}</strong> matching
          recipes
        </p>
        <Link className="clear-filters" href="/meals">
          Clear filters
        </Link>
      </div>
      <form className="explorer-controls" action="/meals" method="get">
        <div className="control-field search-field">
          <label htmlFor="meal-search">Search recipes</label>
          <input
            id="meal-search"
            name="search"
            type="search"
            defaultValue={search.search}
            placeholder="Search by name, creator, or ingredient"
          />
        </div>
        <div className="control-field">
          <label htmlFor="meal-category">Category</label>
          <select id="meal-category" name="category" defaultValue={search.category}>
            <option value="All">All</option>
            {MEAL_CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>
        <div className="control-field">
          <label htmlFor="meal-sort">Sort</label>
          <select id="meal-sort" name="sort" defaultValue={search.sort}>
            {MEAL_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="control-field">
          <label htmlFor="meal-quick">Quick filter</label>
          <select id="meal-quick" name="quick" defaultValue={search.quick}>
            <option value="all">All recipes</option>
            {MEAL_QUICK_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
        </div>
        <button className="button-primary" type="submit">
          Apply filters
        </button>
      </form>

      {meals.length > 0 ? (
        <MealsGrid meals={meals} />
      ) : (
        <div className="empty-results">
          <h2>No recipes matched this search</h2>
          <p>
            Try a broader term or remove a filter to bring more dishes back into view.
          </p>
          <Link className="button-secondary" href="/meals">
            Clear filters
          </Link>
        </div>
      )}
      {totalPages > 1 && (
        <nav className="meals-pagination" aria-label="Recipe pages">
          {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
          <span>
            Page {page} of {totalPages}
          </span>
          {page < totalPages && <Link href={pageUrl(page + 1)}>Next</Link>}
        </nav>
      )}
    </section>
  );
}
