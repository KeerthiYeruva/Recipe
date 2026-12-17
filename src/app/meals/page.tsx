import "./meals.scss";
import Link from "next/link";

import {
  getMealsPage,
  type MealSearch,
} from "@/features/meals/repositories/meal.repository";
import { MealsExplorer } from "@/features/meals/components/MealsExplorer/MealsExplorer";
import { OfflineNotice } from "@/features/meals/components/OfflineNotice/OfflineNotice";
import {
  MEAL_CATEGORIES,
  MEAL_QUICK_FILTERS,
  MEAL_SORT_OPTIONS,
} from "@/features/meals/constants/meal.constants";

export const dynamic = "force-dynamic";

interface MealsPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

const MealsPage = async ({ searchParams }: MealsPageProps) => {
  const params = await searchParams;
  const category = typeof params?.category === "string" ? params.category : "All";
  const quick =
    MEAL_QUICK_FILTERS.find((item) => item.value === params?.quick)?.value ?? "all";
  const sort =
    MEAL_SORT_OPTIONS.find((item) => item.value === params?.sort)?.value ?? "newest";
  const requestedPage = typeof params?.page === "string" ? Number(params.page) : 1;
  const search: MealSearch = {
    search: typeof params?.search === "string" ? params.search.slice(0, 200) : "",
    category: MEAL_CATEGORIES.find((item) => item === category) ?? "All",
    quick,
    sort,
    page: Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
  };
  const result = await getMealsPage(search);

  return (
    <>
      {result.offline && <OfflineNotice />}
      <header className="header-m">
        <div>
          <h1>Quick and Healthy Recipes</h1>
          <p>Explore delicious recipes you can prepare in 10 minutes or less.</p>
        </div>
        <div className="header-m__aside">
          <dl>
            <div>
              <dt>Total recipes</dt>
              <dd>{result.total}</dd>
            </div>
            <div>
              <dt>Quick meals</dt>
              <dd>{result.quick}</dd>
            </div>
          </dl>
          <p className="cta">
            <Link href="/meals/share">Share your favorite recipe with our community</Link>
          </p>
        </div>
      </header>
      <section className="main" aria-label="Recipes">
        <MealsExplorer
          meals={result.meals}
          search={search}
          filtered={result.filtered}
          page={result.page}
          totalPages={result.totalPages}
        />
      </section>
    </>
  );
};
export default MealsPage;
