import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'app-logo',
  imports: [TranslocoDirective],
  template: `
    <img src="favicon.svg" alt="" width="24" height="24" />
    <span *transloco="let t">{{ t('app.name') }}</span>
  `,
  host: { class: 'text-fg flex items-center gap-2 font-display font-semibold' },
})
export class Logo {}
