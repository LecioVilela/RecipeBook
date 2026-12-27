import { Component, computed, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Ingredient } from '../../shared/ingredient.model';
import { positiveInteger, requiredText } from '../../shared/validators';
import { Recipe } from '../recipe.model';
import { RecipeService } from '../recipe.service';

@Component({
  selector: 'app-recipe-edit',
  standalone: false,
  templateUrl: './recipe-edit.component.html',
  styleUrl: './recipe-edit.component.css'
})
export class RecipeEditComponent {
  private readonly recipeService = inject(RecipeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.params, { requireSync: true });

  /** Undefined when creating a recipe. */
  private readonly id = computed(() => {
    const id = this.params()['id'];
    return id === undefined ? undefined : Number(id);
  });

  /** A new form for each recipe: the router reuses this component when only the id changes. */
  readonly form = computed(() => {
    const id = this.id();
    return this.createForm(id === undefined ? undefined : untracked(() => this.recipeService.getRecipeById(id)));
  });

  isInvalid(control: AbstractControl) {
    return control.invalid && control.touched;
  }

  onAddIngredient() {
    this.form().controls.ingredients.push(this.createIngredient());
  }

  onDeleteIngredient(index: number) {
    this.form().controls.ingredients.removeAt(index);
  }

  onSubmit() {
    const form = this.form();
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    const value = form.getRawValue();
    const recipe = new Recipe(
      value.name.trim(),
      value.description.trim(),
      value.imagePath.trim(),
      value.ingredients.map(item => new Ingredient(item.name.trim(), Number(item.amount)))
    );
    const id = this.id();
    if (id === undefined) {
      this.recipeService.addRecipe(recipe);
    } else {
      this.recipeService.updateRecipe(id, recipe);
    }
    this.close();
  }

  close() {
    this.router.navigate(['../'], { relativeTo: this.route });
  }

  private createForm(recipe?: Recipe) {
    return new FormGroup({
      name: new FormControl(recipe?.name ?? '', { nonNullable: true, validators: requiredText }),
      imagePath: new FormControl(recipe?.imagePath ?? '', { nonNullable: true, validators: requiredText }),
      description: new FormControl(recipe?.description ?? '', { nonNullable: true, validators: requiredText }),
      ingredients: new FormArray((recipe?.ingredients ?? []).map(ingredient => this.createIngredient(ingredient)))
    });
  }

  private createIngredient(ingredient?: Ingredient) {
    return new FormGroup({
      name: new FormControl(ingredient?.name ?? '', { nonNullable: true, validators: requiredText }),
      amount: new FormControl<number | null>(ingredient?.amount ?? null, positiveInteger)
    });
  }
}
