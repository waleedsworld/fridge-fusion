// Smart Shopping List — core logic.
//
// Turns the freeform ingredient strings that recipes carry (e.g. "2 cups
// all-purpose flour", "1 lb chicken breast", "salt to taste") into a
// deduplicated, aisle-categorized shopping list that lives in the browser.
//
// The list is persisted to localStorage (scoped per user) so it survives
// reloads and works fully offline — no backend schema changes required.

export type ShoppingCategory =
  | "Produce"
  | "Meat & Seafood"
  | "Dairy & Eggs"
  | "Bakery"
  | "Pantry & Dry Goods"
  | "Frozen"
  | "Beverages"
  | "Other";

export const CATEGORY_ORDER: ShoppingCategory[] = [
  "Produce",
  "Meat & Seafood",
  "Dairy & Eggs",
  "Bakery",
  "Pantry & Dry Goods",
  "Frozen",
  "Beverages",
  "Other",
];

export interface ShoppingItem {
  id: string;
  /** Text shown to the user, preserving quantity, e.g. "2 cups flour". */
  label: string;
  /** Lowercased, quantity-stripped key used for de-duplication. */
  key: string;
  category: ShoppingCategory;
  checked: boolean;
  /** True when the user typed it in by hand rather than pulling from a recipe. */
  custom: boolean;
  /** Titles of the recipes this item was pulled from. */
  fromRecipes: string[];
}

// Keyword → category lookup. Matched as whole-ish word fragments against the
// lowercased ingredient text. Order within a category doesn't matter, but the
// CATEGORY_ORDER above controls which category wins when two match (earlier
// wins), so more specific aisles (Meat, Dairy) are listed before Pantry.
const CATEGORY_KEYWORDS: Record<Exclude<ShoppingCategory, "Other">, string[]> = {
  Produce: [
    "apple", "banana", "berry", "berries", "strawberr", "blueberr", "raspberr",
    "lemon", "lime", "orange", "grape", "melon", "mango", "peach", "pear",
    "avocado", "tomato", "potato", "onion", "garlic", "ginger", "carrot",
    "celery", "cucumber", "lettuce", "spinach", "kale", "arugula", "cabbage",
    "broccoli", "cauliflower", "pepper", "bell pepper", "chili", "chilli",
    "jalapeno", "mushroom", "zucchini", "squash", "eggplant", "aubergine",
    "corn", "pea ", "peas", "bean sprout", "asparagus", "cilantro", "coriander",
    "parsley", "basil", "mint", "thyme", "rosemary", "dill", "scallion",
    "shallot", "leek", "radish", "beet", "herb", "greens", "lime", "cucumber",
  ],
  "Meat & Seafood": [
    "chicken", "beef", "steak", "pork", "bacon", "ham", "sausage", "turkey",
    "lamb", "veal", "mince", "ground meat", "ground beef", "meatball",
    "fish", "salmon", "tuna", "cod", "tilapia", "shrimp", "prawn", "crab",
    "lobster", "scallop", "clam", "mussel", "oyster", "anchovy", "sardine",
    "chorizo", "pepperoni", "brisket", "ribs", "fillet", "filet",
  ],
  "Dairy & Eggs": [
    "milk", "cream", "butter", "cheese", "cheddar", "mozzarella", "parmesan",
    "feta", "ricotta", "yogurt", "yoghurt", "egg", "eggs", "sour cream",
    "buttermilk", "ghee", "mascarpone", "cottage cheese", "half and half",
  ],
  Bakery: [
    "bread", "bun", "roll", "bagel", "baguette", "tortilla", "pita", "naan",
    "croissant", "muffin", "brioche", "ciabatta", "focaccia", "crumpet",
    "wrap", "flatbread",
  ],
  "Pantry & Dry Goods": [
    "flour", "sugar", "salt", "pepper", "spice", "cinnamon", "cumin", "paprika",
    "turmeric", "curry", "oregano", "chili powder", "baking powder",
    "baking soda", "yeast", "vanilla", "cocoa", "chocolate", "honey", "syrup",
    "rice", "pasta", "noodle", "spaghetti", "macaroni", "quinoa", "couscous",
    "oat", "cereal", "lentil", "chickpea", "bean", "oil", "olive oil",
    "vinegar", "soy sauce", "ketchup", "mustard", "mayo", "mayonnaise",
    "stock", "broth", "bouillon", "tomato paste", "canned", "can of", "tin of",
    "nut", "almond", "walnut", "cashew", "peanut", "seed", "sesame", "coconut",
    "raisin", "cracker", "breadcrumb", "cornstarch", "gelatin", "molasses",
    "jam", "peanut butter", "tea", "coffee", "stock cube",
  ],
  Frozen: [
    "frozen", "ice cream", "ice-cream", "popsicle", "frozen peas",
    "frozen berries", "puff pastry",
  ],
  Beverages: [
    "water", "juice", "soda", "cola", "wine", "beer", "sparkling",
    "lemonade", "milkshake", "smoothie", "cider", "kombucha", "tonic",
  ],
};

/** Strip a leading quantity/unit so "2 cups flour" and "flour" dedupe together. */
export function normalizeIngredient(raw: string): string {
  let s = raw.toLowerCase().trim();
  // Drop parenthetical notes, e.g. "onion (diced)".
  s = s.replace(/\([^)]*\)/g, " ");
  // Drop a leading run of quantity tokens: numbers, fractions, ranges, units.
  const unit =
    "cups?|cup|tbsps?|tbsp|tablespoons?|tsps?|tsp|teaspoons?|oz|ounces?|lbs?|" +
    "pounds?|g|grams?|kg|kilograms?|ml|l|liters?|litres?|pinch|dash|handful|" +
    "cloves?|slices?|pieces?|cans?|tins?|packs?|packets?|bunch(?:es)?|" +
    "sprigs?|sticks?|heads?|fillets?|breasts?|thighs?|large|small|medium";
  const qty = new RegExp(
    `^\\s*(?:[\\d./¼½¾⅓⅔⅛-]+\\s*)*(?:${unit})?\\s+(?:of\\s+)?`,
    "i"
  );
  s = s.replace(qty, "");
  // Trim trailing prep words like ", chopped" / " to taste".
  s = s.replace(/,?\s*(chopped|diced|minced|sliced|grated|to taste|optional|fresh|freshly)\b.*$/i, "");
  s = s.replace(/[.,;]+$/g, "").replace(/\s+/g, " ").trim();
  return s || raw.toLowerCase().trim();
}

export function categorize(raw: string): ShoppingCategory {
  const s = raw.toLowerCase();
  // "Frozen" is a shopping-aisle, not a food type: a frozen anything (peas,
  // berries, chicken) lives in the freezer section, so it wins outright.
  if (s.includes("frozen")) return "Frozen";
  for (const category of CATEGORY_ORDER) {
    if (category === "Other") continue;
    const keywords = CATEGORY_KEYWORDS[category as Exclude<ShoppingCategory, "Other">];
    if (keywords.some((kw) => s.includes(kw))) {
      return category;
    }
  }
  return "Other";
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Build a shopping item from a raw ingredient string. */
export function itemFromIngredient(
  raw: string,
  recipeTitle?: string
): ShoppingItem {
  const label = raw.trim();
  return {
    id: makeId(),
    label,
    key: normalizeIngredient(raw),
    category: categorize(raw),
    checked: false,
    custom: !recipeTitle,
    fromRecipes: recipeTitle ? [recipeTitle] : [],
  };
}

/**
 * Merge new ingredient strings into an existing list, de-duplicating by
 * normalized key. When an item already exists we don't add a duplicate; we
 * just record which additional recipes it came from.
 */
export function mergeIngredients(
  existing: ShoppingItem[],
  ingredients: string[],
  recipeTitle?: string
): ShoppingItem[] {
  const result = existing.map((i) => ({ ...i, fromRecipes: [...i.fromRecipes] }));
  const byKey = new Map<string, ShoppingItem>();
  result.forEach((i) => byKey.set(i.key, i));

  for (const raw of ingredients) {
    if (!raw || !raw.trim()) continue;
    const item = itemFromIngredient(raw, recipeTitle);
    const found = byKey.get(item.key);
    if (found) {
      if (recipeTitle && !found.fromRecipes.includes(recipeTitle)) {
        found.fromRecipes.push(recipeTitle);
      }
    } else {
      byKey.set(item.key, item);
      result.push(item);
    }
  }
  return result;
}

/** Group items by category in canonical aisle order, dropping empty groups. */
export function groupByCategory(
  items: ShoppingItem[]
): { category: ShoppingCategory; items: ShoppingItem[] }[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    items: items.filter((i) => i.category === category),
  })).filter((g) => g.items.length > 0);
}

// ---- Persistence -----------------------------------------------------------

const storageKey = (userId?: string) =>
  `fridge-fusion:shopping-list:${userId ?? "anon"}`;

export function loadList(userId?: string): ShoppingItem[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Basic shape guard so a stale/corrupt payload can't crash the page.
    return parsed
      .filter((i) => i && typeof i.label === "string")
      .map((i) => ({
        id: typeof i.id === "string" ? i.id : makeId(),
        label: i.label,
        key: typeof i.key === "string" ? i.key : normalizeIngredient(i.label),
        category: (CATEGORY_ORDER as string[]).includes(i.category)
          ? i.category
          : categorize(i.label),
        checked: Boolean(i.checked),
        custom: Boolean(i.custom),
        fromRecipes: Array.isArray(i.fromRecipes)
          ? i.fromRecipes.filter((r: unknown) => typeof r === "string")
          : [],
      }));
  } catch {
    return [];
  }
}

export function saveList(items: ShoppingItem[], userId?: string): void {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(items));
  } catch {
    /* storage full or unavailable — the in-memory list still works */
  }
}

/** A plain-text version of the list for copy / share. */
export function toPlainText(items: ShoppingItem[]): string {
  const groups = groupByCategory(items.filter((i) => !i.checked));
  if (groups.length === 0) return "Shopping list is empty 🎉";
  return groups
    .map(
      (g) =>
        `${g.category}\n` + g.items.map((i) => `  - ${i.label}`).join("\n")
    )
    .join("\n\n");
}
