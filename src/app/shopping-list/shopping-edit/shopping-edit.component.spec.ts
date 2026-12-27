import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AppModule } from '../../app.module';
import { Ingredient } from '../../shared/ingredient.model';
import { ShoppingListComponent } from '../shopping-list.component';
import { ShoppingListService } from '../shopping-list.service';

describe('Shopping list form', () => {
  let fixture: ComponentFixture<ShoppingListComponent>;
  let service: ShoppingListService;

  const settle = () => { fixture.detectChanges(); tick(); fixture.detectChanges(); };
  const page = () => fixture.nativeElement as HTMLElement;
  const type = (selector: string, value: string) => {
    const input = page().querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    settle();
  };
  const button = (text: string) => Array.from(page().querySelectorAll('button')).find(item => item.textContent.trim() === text);

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({ imports: [AppModule] });
    fixture = TestBed.createComponent(ShoppingListComponent);
    service = TestBed.inject(ShoppingListService);
    settle();
  }));

  ['0', '-3', '1.5'].forEach(amount => {
    it(`does not allow adding the amount ${amount}`, fakeAsync(() => {
      type('#name', 'Rice');
      type('#amount', amount);

      expect(button('Add').disabled).toBe(true);
    }));
  });

  it('adds, updates and deletes an ingredient', fakeAsync(() => {
    type('#name', 'Rice');
    type('#amount', '3');
    button('Add').click();
    settle();
    expect(service.getIngredients()[2]).toEqual(new Ingredient('Rice', 3));

    (page().querySelectorAll('.list-group-item')[2] as HTMLElement).click();
    settle();
    type('#amount', '4');
    button('Update').click();
    settle();
    expect(service.getIngredients()[2].amount).toBe(4);

    (page().querySelectorAll('.list-group-item')[2] as HTMLElement).click();
    settle();
    button('Delete').click();
    settle();
    expect(service.getIngredients().length).toBe(2);
  }));
});
