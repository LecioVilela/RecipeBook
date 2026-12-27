import { Directive, ElementRef, inject, signal } from '@angular/core';

@Directive({
  selector: '[appDropdown]',
  standalone: false,
  exportAs: 'appDropdown',
  host: { '(document:click)': 'toggle($event)' }
})
export class DropdownDirective {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly isOpen = signal(false);

  toggle(event: Event) {
    const clickedInside = this.element.nativeElement.contains(event.target as Node);
    this.isOpen.update(open => clickedInside && !open);
  }
}
