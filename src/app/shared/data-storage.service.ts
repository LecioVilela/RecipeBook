import { inject, Injectable } from '@angular/core';
import { Recipe } from '../recipes/recipe.model';
import { RecipeService } from '../recipes/recipe.service';
import { ShoppingListService } from '../shopping-list/shopping-list.service';
import { Ingredient } from './ingredient.model';

const STORAGE_KEY = 'recipe-book';

export type FetchResult = 'loaded' | 'empty' | 'damaged';

/** Keeps the recipes and the shopping list in this browser. */
@Injectable({ providedIn: 'root' })
export class DataStorageService {
  private readonly recipeService = inject(RecipeService);
  private readonly shoppingList = inject(ShoppingListService);

  /** Returns false when the browser blocks the storage or has no space left. */
  save(): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        recipes: this.recipeService.recipes(),
        shoppingList: this.shoppingList.ingredients()
      }));
      return true;
    } catch {
      return false;
    }
  }

  /** Replaces the current data only when everything that was saved is valid. */
  fetch(): FetchResult {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) {
        return 'empty';
      }

      const data = JSON.parse(saved);
      const recipes = readList(data.recipes, readRecipe);
      const ingredients = readList(data.shoppingList, readIngredient);
      this.recipeService.replaceRecipes(recipes);
      this.shoppingList.replaceIngredients(ingredients);
      return 'loaded';
    } catch {
      return 'damaged';
    }
  }
}

function readList<T>(value: unknown, read: (item: any) => T): T[] {
  if (!Array.isArray(value)) {
    throw new TypeError('A list was expected.');
  }
  return value.map(read);
}

function readText(value: unknown): string {
  if (typeof value !== 'string') {
    throw new TypeError('A text was expected.');
  }
  return value;
}

function readIngredient(item: any): Ingredient {
  if (!Number.isInteger(item.amount) || item.amount < 1) {
    throw new TypeError('A whole number above zero was expected.');
  }
  return new Ingredient(readText(item.name), item.amount);
}

function readRecipe(item: any): Recipe {
  return new Recipe(readText(item.name), readText(item.description), readText(item.imagePath), readList(item.ingredients, readIngredient));
}
