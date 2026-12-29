import { Component } from '@angular/core';

@Component({
  selector: 'app-made-by',
  template: `<p lang="en" dir="ltr" class="px-4 py-6 text-center text-sm text-fg-muted">
    Made with love by Sherif Fouad
  </p>`,
  host: { class: 'block' },
})
export class MadeBy {}
