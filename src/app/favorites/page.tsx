import { FavoritesView } from "@/features/meals/components/FavoritesView/FavoritesView";
import { getMeals } from "@/features/meals/repositories/meal.repository";
import { OfflineNotice } from "@/features/meals/components/OfflineNotice/OfflineNotice";
import "./favorites.scss";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const { meals, offline } = await getMeals();

  return (
    <>
      {offline && <OfflineNotice />}
      <header className="header-favorites">
        <h1>Saved Recipes</h1>
        <p>Your favorite recipes are saved in this browser.</p>
      </header>
      <FavoritesView meals={meals} />
    </>
  );
}
