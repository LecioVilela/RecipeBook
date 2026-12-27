import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { DataStorageService } from '../shared/data-storage.service';

const FETCH_MESSAGES = {
  loaded: 'Saved data loaded.',
  empty: 'There is no saved data in this browser.',
  damaged: 'The saved data is damaged and was not loaded.'
};

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  private readonly storage = inject(DataStorageService);
  private readonly router = inject(Router);

  readonly message = signal('');

  onSaveData() {
    this.message.set(this.storage.save() ? 'Data saved in this browser.' : 'This browser could not save the data.');
  }

  onFetchData() {
    const result = this.storage.fetch();
    this.message.set(FETCH_MESSAGES[result]);
    if (result === 'loaded') {
      // The open recipe or ingredient may not exist in the loaded data.
      this.router.navigate(['/recipes']);
    }
  }
}
