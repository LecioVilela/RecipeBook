import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Recipe } from '../recipe.model';
import { RecipeService } from '../recipe.service';

@Component({
  selector: 'app-recipe-detail',
  standalone: false,
  templateUrl: './recipe-detail.component.html',
  styleUrl: './recipe-detail.component.css'
})
export class RecipeDetailComponent {
  private readonly recipeService = inject(RecipeService);
  private readonly router = inject(Router);
  private readonly params = toSignal(inject(ActivatedRoute).params, { requireSync: true });

  readonly id = computed(() => Number(this.params()['id']));
  readonly recipe = computed(() => this.recipeService.getRecipeById(this.id()));

  onAddToShoppingList(recipe: Recipe) {
    this.recipeService.addIngredientsToShoppingList(recipe.ingredients);
  }

  onDeleteRecipe() {
    this.recipeService.deleteRecipe(this.id());
    this.router.navigate(['/recipes']);
  }
}
