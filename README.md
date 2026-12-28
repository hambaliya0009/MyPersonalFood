# MyPersonalFood

A phone-first web app that turns what is already in your kitchen into a filling meal with **no oil and no refined sugar**, and always something sweet.

You say it your way, such as "palak, dahi, 15 minutes, something light", and get one meal: what you need, how to make it, calories, protein, plate size, and a fruit-sweetened dessert counted inside the same calories.

**[Open the app](https://hambaliya0009.github.io/MyPersonalFood/)**. It is free, needs no account, and works on phones and computers.

<p>
  <img src="docs/cook.png" width="280" alt="The Cook screen: one box to say what you have and what you feel like" />
  <img src="docs/meal.png" width="280" alt="The meal screen: a bajri rotla with adad ni dal, with calories, protein and a picture of the plate" />
</p>

## What works today

- **One box.** Say what you have and what you feel like, in English or with the names used at home ("bajrana rotla", "ghau", "lapsi", "palak"), or tap foods from a list. Oil, sugar, eggs and meat are declined with a suggestion for what to use instead.
- **Meal and sweet.** 90 mains and 22 sweets from 32 cuisines, with Gujarati food covered most deeply (30 dishes), resized to a light, normal or filling meal, with substitutions based on what you have. If something is missing, the app says what to buy.
- **See your plate.** Every meal shows a picture of its plate, sized towards half vegetables, a quarter protein and a quarter carbs. "Change my plate" lets you resize, swap, add or take off foods, and the picture, calories, protein and recipe follow. It says gently when a plate is off balance and never stops you.
- **About me (optional).** A few questions, one at a time, size meals for your goal. You can also set foods you don't eat and cuisines you love.
- **Shake and one meal (optional).** Have a protein shake in the morning and one main meal later. The app shares the day's calories between them, adds sides so the one meal is a full plate, and says so if the day still falls short.
- **Feedback.** "Loved it", "It was okay" and "Not for me" change what is offered next.

Next: a weekly planner from a rough shopping list, your own recipes, and suggestions that learn your habits.

## How a meal is chosen

AI understands the person; tested code makes the meal.

**Understanding.** Plain lists, minutes, calories and words like "light" or "no onion" are read on the device. So are everyday moods like "high protein", "I have a cold, something soupy" or "tired, want something comforting and spicy" (`src/understand/moods.ts`), so the public site understands them without an AI. For anything else ("something my grandmother would make"), the app asks Claude, when it runs as a Claude artifact, to sort the sentence into fixed lists: food ids, allergens, meal size, time, and the recipes that suit it. Claude never writes recipes or numbers. Its reply is checked against those lists, and allergies found on the device are kept even if Claude misses them. If Claude is unavailable, the on-device reading is used.

**Native food words.** Many dishes have no English name, so they aren't translated. Each recipe lists the names people call it (`aka`), each ingredient its local names, and `src/understand/lexicon.ts` matches them with loose spelling ("bhakhri", "bhakri") and Gujarati endings ("bajrana rotla", "ringan no olo"). A dish asked for by name always comes first, even if something has to be bought. When a dish has no recipe here (tacos, aloo paratha), the app offers the closest one and says so; those names are in `src/data/recipes/near.ts`. Dishes that traditionally use ghee, oil or jaggery are adapted: lapsi, for example, is sweetened with dates.

**Choosing.** This part is plain rules, so it can't be talked out of them:

1. For each recipe, every line is filled with the first ingredient you have from a list that works there. A recipe is dropped if an essential line is ruled out by your allergies or dislikes.
2. A sweet is chosen first, worth about 22% of the calories.
3. The main is sized to the calories left, with its vegetables, protein and carbs scaled separately to come close to a 50/25/25 plate. Vegetables never shrink below the full portion, so a low target still means a full plate. On small targets, calorie-dense extras are left out before the main part gets tiny.
4. If a part is still missing, a small side such as kachumber or dahi is added when it clearly helps. The shares are space on the plate, estimated from cooked weight, not calories. Water in soups and dals isn't counted, potato counts as a carb, and the sweet sits beside the plate but inside the calories.
5. A dish or cuisine asked for by name leads. After that come the meals that keep the most of the request: built on the main food named (leftovers count first), right for the mood, inside the time, and using something from the kitchen. Ties go to the meal with the least to buy, then the best score for balance, volume per calorie, protein and using up what you have.

The calorie target uses the Mifflin-St Jeor equation. The daily cut is limited to 600 kcal or 25%, there is a minimum daily target, and it won't aim below a healthy weight or set targets for under-18s.

## Code map

| Path | What it holds |
| --- | --- |
| `src/data` | Ingredients (nutrition, aliases, allergens) and recipes |
| `src/engine` | Meal picker, calorie target, food rules, food search. No UI code |
| `src/understand` | Turns a sentence into a request: on-device reader, Claude prompt, and reply checks |
| `src/storage` | Where data is kept, behind one small `Store` interface |
| `src/ui` | React screens |
| `tests` | Engine tests, plus checks that every recipe obeys the food rules |

To add a recipe, add an entry to its region's file in `src/data/recipes/`, with every name people use for it; the tests check it.

## Run it

```sh
npm install
npm run dev      # local development
npm test
npm run build    # one self-contained dist/index.html
```

Every change merged into `main` is tested, built and published to GitHub Pages by `.github/workflows/ci.yml`.

On the public site and in local development, your data stays in your browser and the on-device reader is used. When the build is published as a Claude artifact, it is kept in that artifact's private per-user storage instead.

## About the numbers

Calories and protein per 100 g are rounded from [USDA FoodData Central](https://fdc.nal.usda.gov/) and, for several Indian foods, the Indian Food Composition Tables 2017 (National Institute of Nutrition). Cooked plate weights are kitchen approximations. Everything shown is an estimate, not medical advice.
