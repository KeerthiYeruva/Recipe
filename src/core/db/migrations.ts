export const migrations = [
  {
    version: 1,
    statements: [
      `CREATE TABLE IF NOT EXISTS meals (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        image VARCHAR(2048) NOT NULL,
        summary TEXT NOT NULL,
        instructions TEXT NOT NULL,
        ingredients JSONB DEFAULT '[]',
        category VARCHAR(100) NOT NULL,
        prep_time INTEGER NOT NULL,
        servings INTEGER NOT NULL,
        difficulty VARCHAR(50) NOT NULL,
        calories INTEGER NOT NULL,
        creator VARCHAR(255) NOT NULL,
        creator_email VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`,
      "CREATE INDEX IF NOT EXISTS idx_meals_slug ON meals(slug)",
      "CREATE INDEX IF NOT EXISTS idx_meals_category ON meals(category)",
      "CREATE INDEX IF NOT EXISTS idx_meals_creator ON meals(creator)",
      "CREATE INDEX IF NOT EXISTS idx_meals_created_at ON meals(created_at DESC)",
    ],
  },
] as const;
