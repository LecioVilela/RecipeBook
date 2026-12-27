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
- Save the recipes and the shopping list in the browser and load them later.

## Saving data

Changes stay in memory until you choose **Manage > Save Data**. Reloading the page restores the initial recipes; **Manage > Fetch Data** replaces them with the saved data.

The data is saved in the `localStorage` of the browser. It is not sent to a server or shared with other browsers, and clearing the site data removes it.
