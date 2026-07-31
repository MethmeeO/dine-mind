// Seeds the 10 detailed menu items (with ingredients, categories, portion
// sizes) that the new Menu page and Eldercare page need.
//
// Safe to run more than once — checks each dish's slug before inserting,
// so re-running `npm run db:setup` won't create duplicates.

const db = require("../../backend/config/db");

const ITEMS = [
  {
    slug: "itm-001", name: "Tom Yum Kung", category: "Starters", price: 8.5,
    image: "menu-tom-yum.jpg", short_desc: "Thai hot & sour prawn soup with lemongrass and galangal.",
    tags: ["spicy", "seafood"], portion_weight: "620g",
    ingredients: [
      { name: "Prawns", amount: "200 g" }, { name: "Galangal", amount: "30 g" },
      { name: "Lemongrass", amount: "20 g" }, { name: "Kaffir lime leaves", amount: "5 g" },
      { name: "Chili", amount: "10 g" }, { name: "Cherry tomatoes", amount: "80 g" },
      { name: "Mushrooms", amount: "100 g" }, { name: "Coconut milk", amount: "100 ml" },
      { name: "Tom yum paste", amount: "40 g" }, { name: "Lime juice", amount: "20 ml" },
      { name: "Fish sauce", amount: "15 ml" },
    ],
  },
  {
    slug: "itm-002", name: "Grilled Ribeye", category: "Mains", price: 24.0,
    image: "menu-ribeye.jpg", short_desc: "Charcoal-grilled ribeye with roasted garlic and herb butter.",
    tags: ["meat"], portion_weight: "350g",
    ingredients: [
      { name: "Ribeye steak", amount: "300 g" }, { name: "Garlic cloves", amount: "3" },
      { name: "Rosemary", amount: "5 g" }, { name: "Butter", amount: "20 g" },
      { name: "Sea salt", amount: "1 tsp" }, { name: "Cracked pepper", amount: "1 tsp" },
    ],
  },
  {
    slug: "itm-003", name: "Opu Fish", category: "Mains", price: 12.0,
    image: "menu-opu-fish.jpg", short_desc: "Pan-seared fish with vegetables in a light tomato sauce.",
    tags: ["seafood", "low-sodium"], portion_weight: "280g",
    ingredients: [
      { name: "White fish fillet", amount: "220 g" }, { name: "Cherry tomatoes", amount: "60 g" },
      { name: "Zucchini", amount: "50 g" }, { name: "Olive oil", amount: "10 ml" },
      { name: "Basil", amount: "5 g" },
    ],
  },
  {
    slug: "itm-004", name: "Butternut Pumpkin Soup", category: "Starters", price: 15.0,
    image: "menu-pumpkin-soup.jpg", short_desc: "Roasted pumpkin soup, stuffed bell pepper, herb oil.",
    tags: ["vegetarian", "low-sugar", "eldercare"], portion_weight: "300g",
    ingredients: [
      { name: "Butternut pumpkin", amount: "250 g" }, { name: "Vegetable stock", amount: "200 ml" },
      { name: "Cream", amount: "30 ml" }, { name: "Nutmeg", amount: "1 pinch" },
    ],
  },
  {
    slug: "itm-005", name: "Herbed Berry Passion", category: "Drinks", price: 6.5,
    image: "menu-berry-passion.jpg", short_desc: "Fresh strawberry and mint cooler, lightly sparkling.",
    tags: ["cold", "non-alcoholic"], portion_weight: "350ml",
    ingredients: [
      { name: "Strawberries", amount: "80 g" }, { name: "Mint leaves", amount: "5 g" },
      { name: "Soda water", amount: "200 ml" }, { name: "Lime juice", amount: "15 ml" },
    ],
  },
  {
    slug: "itm-006", name: "Smoked Old Fashioned", category: "Drinks", price: 9.0,
    image: "menu-smoked-old-fashioned.jpg", short_desc: "Smoked bourbon, bitters, and orange peel.",
    tags: ["cold", "alcoholic"], portion_weight: "250ml",
    ingredients: [
      { name: "Bourbon", amount: "60 ml" }, { name: "Bitters", amount: "2 dashes" },
      { name: "Sugar cube", amount: "1" }, { name: "Orange peel", amount: "1" },
    ],
  },
  {
    slug: "itm-007", name: "Lobster Tortellini", category: "Mains", price: 20.0,
    image: "menu-lobster-tortellini.jpg", short_desc: "House-made tortellini filled with lobster in a light bisque.",
    tags: ["seafood"], portion_weight: "320g",
    ingredients: [
      { name: "Lobster meat", amount: "150 g" }, { name: "Tortellini pasta", amount: "200 g" },
      { name: "Bisque sauce", amount: "120 ml" }, { name: "Chives", amount: "5 g" },
    ],
  },
  {
    slug: "itm-008", name: "Steamed Custard Pudding", category: "Desserts", price: 7.0,
    image: "menu-custard-pudding.jpg", short_desc: "Silky steamed custard, no added sugar, gentle on the palate.",
    tags: ["low-sugar", "eldercare"], portion_weight: "150g",
    ingredients: [
      { name: "Eggs", amount: "2" }, { name: "Milk", amount: "150 ml" },
      { name: "Vanilla", amount: "2 ml" }, { name: "Sugar substitute", amount: "10 g" },
    ],
  },
  {
    slug: "itm-009", name: "Greek Salad", category: "Starters", price: 9.0,
    image: "menu-greek-salad.jpg", short_desc: "Avocado, crab meat, red onion, crab salad, red bell pepper.",
    tags: ["seafood", "low-sodium"], portion_weight: "260g",
    ingredients: [
      { name: "Avocado", amount: "80 g" }, { name: "Crab meat", amount: "60 g" },
      { name: "Red onion", amount: "20 g" }, { name: "Red bell pepper", amount: "40 g" },
    ],
  },
  {
    slug: "itm-010", name: "Soft Porridge Bowl", category: "Eldercare Friendly", price: 6.0,
    image: "soft-porridge.jpg", short_desc: "Slow-cooked rice porridge, easy to chew, low sodium.",
    tags: ["low-sodium", "low-sugar", "eldercare"], portion_weight: "300g",
    ingredients: [
      { name: "Rice", amount: "100 g" }, { name: "Chicken stock (low sodium)", amount: "300 ml" },
      { name: "Ginger", amount: "5 g" }, { name: "Scallions", amount: "5 g" },
    ],
  },
];

const existsStmt = db.prepare("SELECT id FROM dishes WHERE slug = ?");
const insertStmt = db.prepare(`
  INSERT INTO dishes (name, description, price, meal_period, image_url, slug, category, short_desc, image, portion_weight, ingredients, tags)
  VALUES (@name, @short_desc, @price, 'lunch', @image, @slug, @category, @short_desc, @image, @portion_weight, @ingredients, @tags)
`);

let inserted = 0;
for (const item of ITEMS) {
  if (existsStmt.get(item.slug)) continue; // already seeded, skip
  insertStmt.run({
    ...item,
    ingredients: JSON.stringify(item.ingredients),
    tags: JSON.stringify(item.tags),
  });
  inserted++;
}

console.log(`Menu detail items seeded (${inserted} new, ${ITEMS.length - inserted} already existed).`);