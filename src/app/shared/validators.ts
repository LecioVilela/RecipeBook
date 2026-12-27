import { Validators } from '@angular/forms';

/** Obrigatório de verdade: um texto só com espaços não vale. */
export const requiredText = [Validators.required, Validators.pattern(/\S/)];

export const positiveInteger = [Validators.required, Validators.pattern(/^[1-9]\d*$/)];
