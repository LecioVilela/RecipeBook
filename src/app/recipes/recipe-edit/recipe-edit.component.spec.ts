import { Location } from '@angular/common';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from '../../app.component';
import { AppModule } from '../../app.module';
import { RecipeService } from '../recipe.service';

describe('Recipe form', () => {
  let fixture: ComponentFixture<AppComponent>;
  let recipes: RecipeService;

  const settle = () => { fixture.detectChanges(); tick(); fixture.detectChanges(); };
  const open = (url: string) => { fixture.ngZone.run(() => TestBed.inject(Router).navigateByUrl(url)); settle(); };
  const page = () => fixture.nativeElement as HTMLElement;
  const field = (selector: string, index = 0) => page().querySelectorAll('app-recipe-edit ' + selector)[index] as HTMLInputElement;
  const type = (input: HTMLInputElement, value: string) => { input.value = value; input.dispatchEvent(new Event('input')); settle(); };
  const click = (text: string) => {
    Array.from(page().querySelectorAll<HTMLButtonElement>('app-recipe-edit button'))
      .find(button => button.textContent.trim() === text).click();
    settle();
  };
  const fillRecipe = (name: string) => {
    type(field('#name'), name);
    type(field('#description'), 'Sweet');
    type(field('#imagePath'), 'http://example.test/cake.png');
  };

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({ imports: [AppModule, RouterTestingModule] });
    fixture = TestBed.createComponent(AppComponent);
    recipes = TestBed.inject(RecipeService);
    settle();
  }));

  it('adds a recipe and refreshes the list', fakeAsync(() => {
    open('/recipes/new');
    fillRecipe('  Cake ');
    click('Add Ingredient');
    type(field('[formControlName=name][placeholder]'), 'Flour');
    type(field('[formControlName=amount]'), '2');
    click('Save');

    expect(recipes.getRecipes()[2].name).toBe('Cake');
    expect(recipes.getRecipes()[2].ingredients[0].amount).toBe(2);
    expect(page().querySelector('app-recipe-list').textContent).toContain('Cake');
  }));

  it('updates only the edited recipe', fakeAsync(() => {
    open('/recipes/0/edit');
    type(field('#name'), 'Boiled eggs');
    click('Save');

    expect(recipes.getRecipes().map(recipe => recipe.name)).toEqual(['Boiled eggs', 'Steak']);
    expect(TestBed.inject(Location).path()).toBe('/recipes/0');
  }));

  it('discards the changes on cancel', fakeAsync(() => {
    open('/recipes/0/edit');
    type(field('#name'), 'Changed');
    type(field('[formControlName=name][placeholder]'), 'Changed');
    click('Cancel');

    expect(recipes.getRecipeById(0).name).toBe('Eggs');
    expect(recipes.getRecipeById(0).ingredients[0].name).toBe('Meat');
  }));

  it('explains why a blank name cannot be saved', fakeAsync(() => {
    open('/recipes/new');
    fillRecipe('   ');
    click('Save');

    expect(recipes.getRecipes().length).toBe(2);
    expect(page().querySelector('app-recipe-edit').textContent).toContain('Please enter a name.');
  }));

  ['0', '-1', '1.5', ''].forEach(amount => {
    it(`rejects "${amount}" as an ingredient amount`, fakeAsync(() => {
      open('/recipes/0/edit');
      type(field('[formControlName=amount]'), amount);
      click('Save');

      expect(recipes.getRecipeById(0).ingredients[0].amount).toBe(1);
      expect(page().querySelector('app-recipe-edit').textContent).toContain('Use a whole number above zero.');
    }));
  });

  ['/recipes/99', '/recipes/99/edit'].forEach(url => {
    it(`goes back to the list when ${url} does not exist`, fakeAsync(() => {
      open(url);
      settle(); // the redirect starts when the component is created

      expect(TestBed.inject(Location).path()).toBe('/recipes');
    }));
  });
});
