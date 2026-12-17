export function parseIngredients(ingredients: string): string[] {
  if (!ingredients) {
    return [];
  }

  try {
    const parsedIngredients = JSON.parse(ingredients);
    return Array.isArray(parsedIngredients) ? parsedIngredients : [];
  } catch {
    return [];
  }
}

export function parseInstructionSteps(instructions: string): string[] {
  const lines = instructions
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const steps: string[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\d+[.)]\s+.+:\s*$/.test(line)) {
      const description: string[] = [];
      while (index + 1 < lines.length && !/^\d+[.)]\s+/.test(lines[index + 1])) {
        description.push(lines[index + 1]);
        index += 1;
      }
      steps.push([line.replace(/^\d+[.)]\s*/, ""), ...description].join(" "));
    } else {
      steps.push(line.replace(/^\d+[.)]\s*/, ""));
    }
  }

  return steps;
}

export function formatInstructionsAsHtml(instructions: string): string {
  return instructions.replace(/\n/g, "<br/>");
}

export function getSharedIngredientCount(
  firstIngredients: string,
  secondIngredients: string
): number {
  const firstIngredientSet = new Set(
    parseIngredients(firstIngredients).map((ingredient) => ingredient.toLowerCase())
  );

  return parseIngredients(secondIngredients).filter((ingredient) =>
    firstIngredientSet.has(ingredient.toLowerCase())
  ).length;
}
