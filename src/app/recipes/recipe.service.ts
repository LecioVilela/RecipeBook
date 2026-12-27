import { inject, Injectable, signal } from '@angular/core';

import { Ingredient } from '../shared/ingredient.model';
import { ShoppingListService } from '../shopping-list/shopping-list.service';
import { Recipe } from './recipe.model';

@Injectable({ providedIn: 'root' })
export class RecipeService {
  private readonly shoppingList = inject(ShoppingListService);

  private readonly items = signal<Recipe[]>([
    new Recipe(
      'Eggs',
      'Nice for your healthy',
      'https://images.unsplash.com/photo-1540660290370-8aa90e451e8a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=687&q=80',
      [
        new Ingredient('Meat', 1),
        new Ingredient('French Fries', 20)
      ]
    ),
    new Recipe(
      'Steak',
      'Good for muscles',
      'https://images.unsplash.com/photo-1633436375795-12b3b339712f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=687&q=80',
      [
        new Ingredient('Buns', 2),
        new Ingredient('Meat', 1)
      ]
    )
  ]);

  readonly recipes = this.items.asReadonly();

  getRecipeById(index: number): Recipe | undefined {
    return this.items()[index];
  }

  replaceRecipes(recipes: Recipe[]) {
    this.items.set(recipes);
  }

  addRecipe(recipe: Recipe) {
    this.items.update(recipes => [...recipes, recipe]);
  }

  updateRecipe(index: number, newRecipe: Recipe) {
    this.items.update(recipes => recipes.map((recipe, i) => i === index ? newRecipe : recipe));
  }

  deleteRecipe(index: number) {
    this.items.update(recipes => recipes.filter((_, i) => i !== index));
  }

  addIngredientsToShoppingList(ingredients: Ingredient[]) {
    this.shoppingList.addIngredients(ingredients);
  }
}
