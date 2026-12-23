# MyPersonalFood

A phone-first web app that turns what is already in your kitchen into a filling meal with **no oil and no refined sugar**, and always something sweet.

You tick your ingredients, choose the calories and how much time you have, and get one best recipe: portions in grams, calories, protein, plate size, steps, and a fruit-sweetened dessert counted inside the same calories.

## What works today

- **Profile.** Body data, goal, cooking time, favourite cuisines, allergens and foods to leave out. It gives a daily and per-meal calorie target.
- **What's in my kitchen.** Type foods in English, Hindi or Gujarati (`palak, dudhi, dahi`) or tick them. Oil, sugar, eggs and meat are declined with a suggestion for what to use instead.
- **Recipe and sweet.** 27 mains from 11 cuisines and 10 sweets, resized to your calories, with substitutions based on what you have. If something is missing, the app says what to buy.
- **Feedback.** Loved, not for me, and cooked change what is offered next.

Next: a weekly planner from a rough shopping list, your own recipes, and suggestions that learn your habits.

## How a meal is chosen

The picker is plain, tested TypeScript with no AI model or server, so the same kitchen always gives the same answer.

1. For each recipe, every line is filled with the first ingredient you have from a list that works there. A recipe is dropped if an essential line is ruled out by your allergies or dislikes.
2. A sweet is chosen first, worth about 22% of the calories.
3. The main is scaled to the calories left. Vegetables never shrink below the full portion, so a low target still means a full plate. On small targets, calorie-dense extras are left out before the main part gets tiny.
4. Meals you can cook now come first, then those that fit your time, then the best score for volume per calorie, protein, and using up what you have.

The calorie target uses the Mifflin-St Jeor equation. The daily cut is limited to 600 kcal or 25%, there is a minimum daily target, and it won't aim below a healthy weight or set targets for under-18s.

## Code map

| Path | What it holds |
| --- | --- |
| `src/data` | Ingredients (nutrition, aliases, allergens) and recipes |
| `src/engine` | Meal picker, calorie target, food rules, food search. No UI code |
| `src/storage` | Where data is kept, behind one small `Store` interface |
| `src/ui` | React screens |
| `tests` | Engine tests, plus checks that every recipe obeys the food rules |

To add a recipe, add an entry to `src/data/recipes.ts`; the tests check it.

## Run it

```sh
npm install
npm run dev      # local development
npm test
npm run build    # one self-contained dist/index.html
```

Your data stays in your browser. When the build is published as a Claude artifact, it is kept in that artifact's private per-user storage instead.

## About the numbers

Calories and protein per 100 g are rounded from [USDA FoodData Central](https://fdc.nal.usda.gov/) and, for several Indian foods, the Indian Food Composition Tables 2017 (National Institute of Nutrition). Cooked plate weights are kitchen approximations. Everything shown is an estimate, not medical advice.
