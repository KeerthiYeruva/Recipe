import type { Meal } from "../types/meal.types";

// Used when Postgres is unreachable so the app stays usable offline/degraded.
export const STATIC_MEALS: Meal[] = [
  {
    id: -1,
    title: "Cheesy Corn Bites (Offline)",
    slug: "offline-cheesy-corn-bites",
    image: "/images/cheesy-corn-bites.jpg",
    summary:
      "Delicious bites made with corn, cheese spread, and seasonings, perfect as a snack or appetizer.",
    instructions:
      "1. Cut the bread into disc shapes.\n2. Spread pizza sauce and mayonnaise over each bread disc.\n3. In a bowl, mix boiled corn, cheese spread, red chili flakes, pizza seasoning, and pizza sauce.\n4. Top each bread disc with the cheese corn mixture.\n5. Cook on one side until the cheese melts in butter.\n6. Serve hot.",
    ingredients: JSON.stringify([
      "bread",
      "pizza sauce",
      "mayonnaise",
      "boiled corn",
      "cheese spread",
      "red chili flakes",
      "pizza seasoning",
      "butter",
    ]),
    category: "Snacks",
    prep_time: 10,
    servings: 4,
    difficulty: "Easy",
    calories: 220,
    creator: "Offline Fallback Data",
  },
  {
    id: -2,
    title: "Oats Apple Waffles (Offline)",
    slug: "offline-oats-apple-waffles",
    image: "/images/waffles.jpg",
    summary:
      "Healthy and nutritious waffles made with oats and apple, perfect for a wholesome breakfast.",
    instructions:
      "1. Mix wheat flour, ground oats, cinnamon or cardamom powder, and jaggery powder. Grate in one apple and add milk to make a smooth batter.\n2. Grease the waffle maker and cook the batter until golden brown.\n3. Serve topped with banana, apple, chocolate chips, berries, and maple syrup.",
    ingredients: JSON.stringify([
      "wheat flour",
      "ground oats",
      "cinnamon",
      "cardamom powder",
      "jaggery powder",
      "apple",
      "milk",
      "oil",
      "butter",
      "banana",
      "chocolate chips",
      "berries",
      "maple syrup",
    ]),
    category: "Breakfast",
    prep_time: 15,
    servings: 2,
    difficulty: "Medium",
    calories: 340,
    creator: "Offline Fallback Data",
  },
  {
    id: -3,
    title: "Ragi Chocolate Mug Cake (Offline)",
    slug: "offline-ragi-chocolate-mug-cake",
    image: "/images/ragi-chocolate-mug-cake.jpg",
    summary:
      "A delicious and guilt-free gluten-free dessert option, made with ragi flour and jaggery.",
    instructions:
      "1. In a microwave-safe mug, add ragi flour, jaggery, cocoa powder, and baking soda.\n2. Add milk, oil, and vanilla extract, then mix and scrape the bottom.\n3. Microwave at regular heat for 2 minutes and serve.",
    ingredients: JSON.stringify([
      "ragi flour",
      "jaggery",
      "cocoa powder",
      "baking soda",
      "milk",
      "oil",
      "vanilla extract",
    ]),
    category: "Dessert",
    prep_time: 5,
    servings: 1,
    difficulty: "Easy",
    calories: 280,
    creator: "Offline Fallback Data",
  },
];
