# RecipeBook

A recipe book and shopping list built with Angular 22, NgModules, signals, reactive forms and Bootstrap 5.

## Requirements

Node.js 22.22.3, 24.15 or 26, or a later release of one of these lines. Install the locked versions with:

```bash
npm ci
```

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the app at `http://localhost:4200/` and reloads on changes |
| `npm run build` | Creates the production build in `dist/FoodAndSnacks/browser` |
| `npm test -- --watch=false` | Runs the unit tests once with Vitest |

## Features

- List, add, edit and delete recipes, each with its ingredients.
- Send the ingredients of a recipe to the shopping list.
- Add, edit and delete shopping list items.

The data is kept only in memory: reloading the page restores the initial recipes. **Save Data** and **Fetch Data** are disabled because they are not implemented yet.
