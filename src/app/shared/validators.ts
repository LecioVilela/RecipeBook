import { Validators } from '@angular/forms';

/** Required for real: a text made only of spaces is not accepted. */
export const requiredText = [Validators.required, Validators.pattern(/\S/)];

export const positiveInteger = [Validators.required, Validators.pattern(/^[1-9]\d*$/)];
