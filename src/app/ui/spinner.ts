import { Component } from '@angular/core';
import { LucideLoaderCircle } from '@lucide/angular';

@Component({
  selector: 'app-spinner',
  imports: [LucideLoaderCircle],
  template: `<svg lucideLoaderCircle aria-hidden="true" class="size-4 animate-spin motion-reduce:animate-none"></svg>`,
  host: { class: 'inline-flex' },
})
export class AppSpinner {}
