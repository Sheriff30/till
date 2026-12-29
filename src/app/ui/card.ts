import { Directive } from '@angular/core';

@Directive({
  selector: '[appCard]',
  host: { class: 'border-border bg-surface relative rounded-lg border p-5' },
})
export class AppCard {}
