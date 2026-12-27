import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AppComponent } from '../app.component';
import { AppModule } from '../app.module';
import { RecipeService } from '../recipes/recipe.service';
import { Ingredient } from '../shared/ingredient.model';
import { ShoppingListService } from '../shopping-list/shopping-list.service';

describe('Save and fetch data', () => {
  let fixture: ComponentFixture<AppComponent>;

  const page = () => fixture.nativeElement as HTMLElement;
  const recipes = () => TestBed.inject(RecipeService);
  const shoppingList = () => TestBed.inject(ShoppingListService);
  const recipeNames = () => recipes().recipes().map(recipe => recipe.name);
  const itemNames = () => shoppingList().ingredients().map(item => item.name);
  const message = () => page().querySelector('[role=status]')?.textContent?.trim();

  const click = async (text: string) => {
    const button = Array.from(page().querySelectorAll<HTMLButtonElement>('app-header button')).find(item => item.textContent?.trim() === text);
    expect(button?.disabled).toBe(false);
    button?.click();
    await fixture.whenStable();
  };
  /** Starts the app again with the initial data, as a page reload does. */
  const start = async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [AppModule] });
    fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl('/recipes');
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    await start();
  });

  afterEach(() => vi.restoreAllMocks());

  it('brings back the saved recipes and shopping list after a reload', async () => {
    recipes().deleteRecipe(0);
    shoppingList().addIngredient(new Ingredient('Rice', 3));
    await click('Save Data');
    expect(message()).toBe('Data saved in this browser.');

    await start();
    expect(recipeNames()).toEqual(['Eggs', 'Steak']);
    await click('Fetch Data');

    expect(recipeNames()).toEqual(['Steak']);
    expect(recipes().recipes()[0].ingredients).toEqual([{ name: 'Buns', amount: 2 }, { name: 'Meat', amount: 1 }]);
    expect(itemNames()).toEqual(['Apple', 'Tomatoes', 'Rice']);
    expect(page().querySelectorAll('app-recipe-item').length).toBe(1);
    expect(message()).toBe('Saved data loaded.');
  });

  it('keeps the current data when nothing was saved', async () => {
    await click('Fetch Data');

    expect(recipeNames()).toEqual(['Eggs', 'Steak']);
    expect(message()).toBe('There is no saved data in this browser.');
  });

  it.each([
    'not json',
    'null',
    '{"recipes":[]}',
    '{"recipes":[{"name":"Cake"}],"shoppingList":[]}',
    '{"recipes":[],"shoppingList":[{"name":"Rice","amount":"3"}]}'
  ])('keeps the current data when the saved data is damaged: %s', async saved => {
    localStorage.setItem('recipe-book', saved);

    await click('Fetch Data');

    expect(recipeNames()).toEqual(['Eggs', 'Steak']);
    expect(itemNames()).toEqual(['Apple', 'Tomatoes']);
    expect(message()).toBe('The saved data is damaged and was not loaded.');
  });

  it('can save and fetch empty lists', async () => {
    recipes().replaceRecipes([]);
    shoppingList().replaceIngredients([]);
    await click('Save Data');
    await start();
    await click('Fetch Data');

    expect(recipeNames()).toEqual([]);
    expect(itemNames()).toEqual([]);
  });

  it('leaves the open recipe, which may not exist in the saved data', async () => {
    recipes().deleteRecipe(1);
    await click('Save Data');
    await start();
    await TestBed.inject(Router).navigateByUrl('/recipes/1/edit');
    await fixture.whenStable();

    await click('Fetch Data');

    expect(TestBed.inject(Location).path()).toBe('/recipes');
  });

  it('explains when the browser refuses to save', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });

    await click('Save Data');

    expect(message()).toBe('This browser could not save the data.');
  });
});
