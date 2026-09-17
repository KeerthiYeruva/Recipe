# 🍳 Quick Recipes – Fast Meals for Busy Days

Find and share quick, delicious recipes ready in 10 minutes or less. Browse by category, search by ingredients, save your favorites, and share your own recipes with the community.

**[Try it now →](https://recipe-hazel-zeta.vercel.app)**

---

## What You Can Do

✨ **Browse Recipes** — Explore a collection of quick meals across 6 categories: Breakfast, Lunch, Dinner, Desserts, Snacks, and Drinks.

🔍 **Search & Filter** — Find recipes by title, creator, category, or ingredients. Sort by newest first or alphabetically.

❤️ **Save Favorites** — Bookmark recipes you love. Your favorites are saved on your device and sync across tabs.

👨‍🍳 **Detailed Instructions** — View full recipes with ingredients, prep time, servings, difficulty level, and calorie count. Check off ingredients as you cook.

📤 **Share Recipes** — Submit your own quick recipes to the community with photos, ingredients, and step-by-step instructions.

🌙 **Dark Mode** — Toggle between light and dark themes for comfortable browsing any time of day.

---

## Deployment

This app is deployed live at **[recipe-hazel-zeta.vercel.app](https://recipe-hazel-zeta.vercel.app)**.

### Hosting on Vercel (Free)

The app works on Vercel's free tier:

- **Favorites** are saved in your browser, so they work without a backend database
- **Browsing** recipes works with the seeded database
- **New submissions** are accepted but not persisted (due to serverless filesystem limitations)

For a production app with persistent user submissions, consider upgrading to Supabase, Neon, Turso, or S3-compatible storage.

---

## For Developers

A full-stack Next.js App Router project built for fast, accessible recipe discovery. Uses Vercel Postgres, server actions, TypeScript, and SCSS.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Postgres](https://img.shields.io/badge/Postgres-Vercel-336791?style=flat-square&logo=postgresql&logoColor=white)](https://vercel.com/storage/postgres)

### Quick Start (Local Setup)

Want to run the app locally? Here's how:

#### 1. Clone and install

```bash
git clone https://github.com/KeerthiYeruva/Recipe.git
cd Recipe
npm install
```

#### 2. Configure Postgres

Create a Postgres database through Vercel Storage, Neon, or another PostgreSQL provider. Copy its connection string into `.env.local`:

```env
POSTGRES_URL=postgresql://user:password@host:5432/dbname
```

Then create the schema and seed the sample recipes:

```bash
npm run db:migrate
npm run db:seed
```

#### 3. Start developing

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

#### Available Commands

| Command              | What It Does                      |
| -------------------- | --------------------------------- |
| `npm run dev`        | Start local development server    |
| `npm run build`      | Create a production build         |
| `npm run start`      | Run the production build locally  |
| `npm run lint`       | Check code quality                |
| `npm test`           | Run tests                         |
| `npm run test:watch` | Run tests in watch mode           |

### Tech Stack

| Layer     | Technology                        |
| --------- | --------------------------------- |
| Framework | Next.js 16 App Router             |
| UI        | React 19                          |
| Language  | TypeScript 6                      |
| Styling   | SCSS and Sass modules             |
| Database  | Vercel Postgres                   |
| Forms     | Server actions and `useFormState` |
| Utilities | `slugify`, `xss`, `sharp`         |

### Routes

| Route               | Purpose                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `/`                 | Home page with slideshow, intro text, and calls to action.                               |
| `/meals`            | Searchable, filterable, sortable recipe grid.                                            |
| `/meals/[mealSlug]` | Recipe detail page with metadata, ingredients, instructions, tools, and related recipes. |
| `/meals/share`      | Recipe submission form.                                                                  |
| `/favorites`        | Browser-saved favorite recipes.                                                          |
| `/community`        | Community information page.                                                              |

### Project Structure

```text
src/
  app/                         App Router pages and route-level styles
    favorites/                 Favorites route
    meals/                     Meal list, detail, and share routes
    community/                 Community page
  features/
    meals/                     Meal actions, components, repository, service, types, utilities, validation
    theme/                     Theme provider, hook, toggle component, and types
  shared/                      Shared layout, media components, hooks, and common types
  core/db/                     Postgres adapter, migrations, and seed data
public/
  images/                      Seed and uploaded recipe images
schema.sql                     PostgreSQL schema reference
```

### Data Flow

```mermaid
flowchart LR
  Pages[App Router Pages] --> Components[Meal Components]
  Components --> Action[shareMealAction]
  Action --> Validator[Meal Validator]
  Validator --> Service[Meal Service]
  Service --> Images[public/images]
  Service --> Repository[Meal Repository]
  Repository --> DB[(Vercel Postgres)]
```

**Reading Recipes** — The `/meals` page loads all recipes from Vercel Postgres and passes them to the search/filter component. Users can search by name, creator, category, or ingredients. Sorting is done client-side with `useDeferredValue` for smooth UX.

**Sharing Recipes** — When a user submits via the form, the `shareMealAction` server action:
1. Validates all fields (text, email, image, prep time, servings, difficulty, calories)
2. Sanitizes instructions with `xss` to prevent injection
3. Saves the image to `public/images`
4. Inserts the meal into Vercel Postgres with a unique slug
5. Triggers ISR revalidation to refresh static pages

**Saving Favorites** — Favorites are stored only in the browser with `localStorage` using `useSyncExternalStore` for optimal re-render performance. No backend required.

### Environment Variables

| Variable             | Purpose                                                                           |
| -------------------- | --------------------------------------------------------------------------------- |
| `POSTGRES_URL`        | PostgreSQL connection string used by the app and database scripts.                |
| `NEXT_PUBLIC_SITE_URL` | Base URL for sitemap/robots metadata. Defaults to `http://localhost:3000`.       |

Example:

```bash
POSTGRES_URL=postgresql://user:password@host:5432/dbname npm run dev
```
