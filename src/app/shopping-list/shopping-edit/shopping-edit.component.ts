import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Ingredient } from '../../shared/ingredient.model';
import { positiveInteger, requiredText } from '../../shared/validators';
import { ShoppingListService } from '../shopping-list.service';

@Component({
  selector: 'app-shopping-edit',
  standalone: false,
  templateUrl: './shopping-edit.component.html',
  styleUrl: './shopping-edit.component.css'
})
export class ShoppingEditComponent {
  private readonly shoppingList = inject(ShoppingListService);

  /** Null when adding an ingredient. */
  readonly editedIndex = signal<number | null>(null);
  /** Replaced as a whole on each edit, so the screen always follows the selected ingredient. */
  readonly form = signal(this.createForm());

  edit(index: number) {
    this.editedIndex.set(index);
    this.form.set(this.createForm(this.shoppingList.ingredients()[index]));
  }

  onSubmit() {
    const { name, amount } = this.form().getRawValue();
    const ingredient = new Ingredient(name.trim(), Number(amount));
    const index = this.editedIndex();
    if (index === null) {
      this.shoppingList.addIngredient(ingredient);
    } else {
      this.shoppingList.updateIngredient(index, ingredient);
    }
    this.onClear();
  }

  onDelete() {
    const index = this.editedIndex();
    if (index !== null) {
      this.shoppingList.deleteIngredient(index);
      this.onClear();
    }
  }

  onClear() {
    this.editedIndex.set(null);
    this.form.set(this.createForm());
  }

  private createForm(ingredient?: Ingredient) {
    return new FormGroup({
      name: new FormControl(ingredient?.name ?? '', { nonNullable: true, validators: requiredText }),
      amount: new FormControl<number | null>(ingredient?.amount ?? null, positiveInteger)
    });
  }
}
