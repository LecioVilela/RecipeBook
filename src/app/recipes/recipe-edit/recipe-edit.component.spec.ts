import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AppComponent } from '../../app.component';
import { AppModule } from '../../app.module';
import { ShoppingListService } from '../../shopping-list/shopping-list.service';
import { RecipeService } from '../recipe.service';

describe('Recipes', () => {
  let fixture: ComponentFixture<AppComponent>;
  let recipes: RecipeService;

  const page = () => fixture.nativeElement as HTMLElement;
  const path = () => TestBed.inject(Location).path();
  const names = () => recipes.recipes().map(recipe => recipe.name);
  const listed = () => Array.from(page().querySelectorAll('app-recipe-item h2'), item => item.textContent);
  const field = (selector: string) => page().querySelector(`app-recipe-edit ${selector}`) as HTMLInputElement;

  const open = async (url: string) => {
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
  };
  const type = async (selector: string, value: string) => {
    field(selector).value = value;
    field(selector).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const click = async (text: string) => {
    const target = Array.from(page().querySelectorAll<HTMLElement>('button, a')).find(item => item.textContent?.trim() === text);
    if (!target) {
      throw new Error(`"${text}" is not on the screen`);
    }
    target.click();
    await fixture.whenStable();
  };
  const fillRecipe = async (name: string) => {
    await type('#name', name);
    await type('#description', 'Sweet');
    await type('#imagePath', 'http://example.test/cake.png');
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [AppModule] });
    fixture = TestBed.createComponent(AppComponent);
    recipes = TestBed.inject(RecipeService);
    await open('/recipes');
  });

  it('adds a recipe and refreshes the list', async () => {
    await click('New Recipe');
    await fillRecipe('  Cake ');
    await click('Add Ingredient');
    await type('[aria-label="Ingredient name"]', 'Flour');
    await type('[aria-label="Ingredient amount"]', '2');
    await click('Save');

    expect(listed()).toEqual(['Eggs', 'Steak', 'Cake']);
    expect(recipes.recipes()[2].ingredients).toEqual([{ name: 'Flour', amount: 2 }]);
  });

  it('updates only the edited recipe', async () => {
    await open('/recipes/0');
    await click('Edit Recipe');
    await type('#name', 'Boiled eggs');
    await click('Save');

    expect(listed()).toEqual(['Boiled eggs', 'Steak']);
    expect(path()).toBe('/recipes/0');
    expect(page().querySelector('app-recipe-detail h1')?.textContent).toBe('Boiled eggs');
  });

  it('discards the changes on cancel', async () => {
    await open('/recipes/0/edit');
    await type('#name', 'Changed');
    await type('[aria-label="Ingredient name"]', 'Changed');
    await click('Cancel');

    expect(names()).toEqual(['Eggs', 'Steak']);
    expect(recipes.recipes()[0].ingredients[0].name).toBe('Meat');
    expect(path()).toBe('/recipes/0');
  });

  it('removes only the chosen ingredient', async () => {
    await open('/recipes/0/edit');
    await click('X');
    await click('Save');

    expect(recipes.recipes()[0].ingredients.map(item => item.name)).toEqual(['French Fries']);
  });

  it('loads the other recipe when only the id changes', async () => {
    await open('/recipes/0/edit');
    await type('#name', 'Changed');
    await open('/recipes/1/edit');
    expect(field('#name').value).toBe('Steak');

    await open('/recipes/0');
    await open('/recipes/1');
    expect(page().querySelector('app-recipe-detail h1')?.textContent).toBe('Steak');
  });

  it('explains why a blank name cannot be saved', async () => {
    await open('/recipes/new');
    await fillRecipe('   ');
    await click('Save');

    expect(names()).toEqual(['Eggs', 'Steak']);
    expect(page().textContent).toContain('Please enter a name.');
  });

  it.each(['0', '-1', '1.5', ''])('rejects "%s" as an ingredient amount', async amount => {
    await open('/recipes/0/edit');
    await type('[aria-label="Ingredient amount"]', amount);
    await click('Save');

    expect(recipes.recipes()[0].ingredients[0].amount).toBe(1);
    expect(page().textContent).toContain('Use a whole number above zero.');
  });

  it.each(['/recipes/99', '/recipes/99/edit', '/recipes/abc'])('goes back to the list when %s does not exist', async url => {
    await open(url);

    expect(path()).toBe('/recipes');
  });

  it('deletes the open recipe', async () => {
    await open('/recipes/0');
    await click('Delete Recipe');

    expect(listed()).toEqual(['Steak']);
    expect(path()).toBe('/recipes');
  });

  it('sends the ingredients to the shopping list', async () => {
    await open('/recipes/0');
    await click('Add to Shopping List');

    expect(TestBed.inject(ShoppingListService).ingredients().map(item => item.name)).toEqual(['Apple', 'Tomatoes', 'Meat', 'French Fries']);
  });

  it('opens the menu and closes it with a click outside', async () => {
    const menu = () => page().querySelector('app-header .dropdown-menu')?.classList.contains('show');
    document.body.appendChild(page());

    await click('Manage');
    expect(menu()).toBe(true);
    page().querySelector('main')?.click();
    await fixture.whenStable();
    expect(menu()).toBe(false);
  });
});
