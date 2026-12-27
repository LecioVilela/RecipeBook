import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppModule } from '../../app.module';
import { ShoppingListComponent } from '../shopping-list.component';

describe('Shopping list', () => {
  let fixture: ComponentFixture<ShoppingListComponent>;

  const page = () => fixture.nativeElement as HTMLElement;
  const input = (selector: string) => page().querySelector(selector) as HTMLInputElement;
  const items = () => Array.from(page().querySelectorAll<HTMLElement>('.list-group-item'));
  const texts = () => items().map(item => item.textContent?.trim());
  const button = (text: string) =>
    Array.from(page().querySelectorAll('button')).find(item => item.textContent?.trim() === text) as HTMLButtonElement;

  const type = async (selector: string, value: string) => {
    input(selector).value = value;
    input(selector).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const click = async (target: HTMLElement) => {
    target.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [AppModule] });
    fixture = TestBed.createComponent(ShoppingListComponent);
    await fixture.whenStable();
  });

  it.each(['0', '-3', '1.5'])('does not allow adding the amount %s', async amount => {
    await type('#name', 'Rice');
    await type('#amount', amount);

    expect(button('Add').disabled).toBe(true);
  });

  it('adds, updates and deletes an ingredient', async () => {
    await type('#name', 'Rice');
    await type('#amount', '3');
    await click(button('Add'));
    expect(texts()).toEqual(['Apple (5)', 'Tomatoes (10)', 'Rice (3)']);

    await click(items()[2]);
    await type('#amount', '4');
    await click(button('Update'));
    expect(texts()).toEqual(['Apple (5)', 'Tomatoes (10)', 'Rice (4)']);

    await click(items()[0]);
    await click(button('Delete'));
    expect(texts()).toEqual(['Tomatoes (10)', 'Rice (4)']);
  });

  it('shows the selected ingredient again after an invalid edit', async () => {
    await click(items()[0]);
    await type('#amount', '0');
    expect(button('Update').disabled).toBe(true);

    await click(items()[0]);
    expect(input('#amount').value).toBe('5');
    expect(button('Update').disabled).toBe(false);
  });

  it('clears the form', async () => {
    await click(items()[0]);
    await click(button('Clear'));

    expect(input('#name').value).toBe('');
    expect(button('Add').disabled).toBe(true);
  });
});
