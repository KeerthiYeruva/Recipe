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
- **New submissions** require a configured public Vercel Blob store and Postgres.
- When Postgres is unavailable, the app clearly labels its limited offline recipes.

---

## For Developers

A full-stack Next.js App Router project built for fast, accessible recipe discovery. Uses Vercel Postgres, server actions, TypeScript, and SCSS.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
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
BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
```

Use a pooled Neon-compatible connection and a public Vercel Blob store. The Blob token is
required to submit recipes locally and must also be configured in each Vercel environment.
Without it, submissions fail rather than report success. Then create the schema and seed
the sample recipes:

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
| Language  | TypeScript 7 (TypeScript 6 API for lint tooling) |
| Styling   | SCSS and Sass modules             |
| Database  | Vercel Postgres                   |
| Forms     | Server actions and `useActionState` |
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
  images/                      Seed recipe images
schema.sql                     PostgreSQL schema reference
```

### Data Flow

```mermaid
flowchart LR
  Pages[App Router Pages] --> Components[Meal Components]
  Components --> Action[shareMealAction]
  Action --> Validator[Meal Validator]
  Validator --> Service[Meal Service]
  Service --> Images[Vercel Blob]
  Service --> Repository[Meal Repository]
  Repository --> DB[(Vercel Postgres)]
```

**Reading Recipes** — The `/meals` page searches, filters, sorts, and paginates recipes in Postgres. Recipe detail pages are rendered on request. Public reads exclude creator email addresses. If the database is unavailable, a clearly labeled limited offline collection is shown; the sitemap returns an error rather than publishing an incomplete list. Home, community, favorites, and related recipes still load the full collection and may need separate aggregation or pagination as the dataset grows.

**Sharing Recipes** — When a user submits via the form, the `shareMealAction` server action:
1. Validates all fields (text, email, image, prep time, servings, difficulty, calories)
2. Sanitizes instructions with `xss` to prevent injection
3. Validates and converts the image to WebP and uploads it to Vercel Blob
4. Inserts the meal into Vercel Postgres with a unique slug
5. Shows the saved recipe on dynamically rendered pages

**Saving Favorites** — Favorites are stored only in the browser with `localStorage` using `useSyncExternalStore` for optimal re-render performance. No backend required.

### Environment Variables

| Variable             | Purpose                                                                           |
| -------------------- | --------------------------------------------------------------------------------- |
| `POSTGRES_URL`        | PostgreSQL connection string used by the app and database scripts.                |
| `BLOB_READ_WRITE_TOKEN` | Read/write token for a public Vercel Blob store; required for submissions.      |
| `NEXT_PUBLIC_SITE_URL` | Base URL for sitemap/robots metadata. Defaults to `http://localhost:3000`.       |

Example:

```bash
POSTGRES_URL=postgresql://user:password@host:5432/dbname npm run dev
```

### Database operations and recovery

`npm run db:migrate` records applied versions in `recipe_schema_migrations`. The initial
migration uses `CREATE ... IF NOT EXISTS` to support the existing schema; verify an older
database matches `schema.sql` before baselining. Add new, ordered, idempotent migrations
instead of changing an applied version. A failed migration can leave some statements
applied; fix the failure and rerun it. `npm run db:seed` stops and exits nonzero on errors.

Before deploying schema changes, verify the database provider's backup and retention
settings and test restoring to a **separate** database. Back up the Blob store separately;
database backups do not contain uploaded images. Record the recovery procedure and test it
periodically. If a database write fails after an image upload, the server logs its Blob
pathname for reconciliation. The image is intentionally retained because a lost database
response may mean the write committed; check database references before deleting it.
