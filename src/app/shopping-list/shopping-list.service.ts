import { Injectable, signal } from '@angular/core';
import { Ingredient } from '../shared/ingredient.model';

@Injectable({ providedIn: 'root' })
export class ShoppingListService {
  private readonly items = signal<Ingredient[]>([
    new Ingredient('Apple', 5),
    new Ingredient('Tomatoes', 10)
  ]);

  readonly ingredients = this.items.asReadonly();

  replaceIngredients(ingredients: Ingredient[]) {
    this.items.set(ingredients);
  }

  addIngredient(ingredient: Ingredient) {
    this.addIngredients([ingredient]);
  }

  addIngredients(ingredients: Ingredient[]) {
    this.items.update(items => [...items, ...ingredients]);
  }

  updateIngredient(index: number, ingredient: Ingredient) {
    this.items.update(items => items.map((item, i) => i === index ? ingredient : item));
  }

  deleteIngredient(index: number) {
    this.items.update(items => items.filter((_, i) => i !== index));
  }
}
