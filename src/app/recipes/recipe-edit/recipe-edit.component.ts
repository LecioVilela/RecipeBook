import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Ingredient } from '../../shared/ingredient.model';
import { positiveInteger, requiredText } from '../../shared/validators';
import { Recipe } from '../recipe.model';
import { RecipeService } from '../recipe.service';

@Component({
  selector: 'app-recipe-edit',
  templateUrl: './recipe-edit.component.html',
  styleUrls: ['./recipe-edit.component.css']
})
export class RecipeEditComponent implements OnInit {

  id: number;
  editMode = false;
  recipeForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private recipeService: RecipeService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(
      (params: Params) => {
        this.id = +params['id'];
        this.editMode = params['id'] != null;
        this.initForm();
      }
    );
  }

  get ingredientControls() {
    return (this.recipeForm.get('ingredients') as FormArray).controls;
  }

  private initForm() {
    let recipeName = '';
    let recipeImagePath = '';
    let recipeDescription = '';
    const recipeIngredients = new FormArray([]);

    if (this.editMode) {
      const recipe = this.recipeService.getRecipeById(this.id);
      if (!recipe) {
        this.router.navigate(['/recipes']);
        return;
      }
      recipeName = recipe.name;
      recipeImagePath = recipe.imagePath;
      recipeDescription = recipe.description;
      if (recipe.ingredients) {
        for (const ingredient of recipe.ingredients) {
          recipeIngredients.push(this.createIngredient(ingredient));
        }
      }
    }

    this.recipeForm = new FormGroup({
      'name': new FormControl(recipeName, requiredText),
      'imagePath': new FormControl(recipeImagePath, requiredText),
      'description': new FormControl(recipeDescription, requiredText),
      'ingredients': recipeIngredients
    });
  }

  private createIngredient(ingredient?: Ingredient) {
    return new FormGroup({
      'name': new FormControl(ingredient ? ingredient.name : null, requiredText),
      'amount': new FormControl(ingredient ? ingredient.amount : null, positiveInteger)
    });
  }

  isInvalid(path: (string | number)[]) {
    const control = this.recipeForm.get(path);
    return control.invalid && control.touched;
  }

  onSubmit() {
    if (this.recipeForm.invalid) {
      this.recipeForm.markAllAsTouched();
      return;
    }

    const value = this.recipeForm.value;
    const recipe = new Recipe(
      value.name.trim(),
      value.description.trim(),
      value.imagePath.trim(),
      value.ingredients.map((item: Ingredient) => new Ingredient(item.name.trim(), +item.amount))
    );
    if (this.editMode) {
      this.recipeService.updateRecipe(this.id, recipe);
    } else {
      this.recipeService.addRecipe(recipe);
    }
    this.onCancel();
  }

  onAddIngredient() {
    (this.recipeForm.get('ingredients') as FormArray).push(this.createIngredient());
  }

  onDeleteIngredient(index: number) {
    (this.recipeForm.get('ingredients') as FormArray).removeAt(index);
  }

  onCancel() {
    this.router.navigate(['../'], { relativeTo: this.route });
  }
}
