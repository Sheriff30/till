import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppToaster } from '@/ui';

@Component({
  selector: 'app-root',
  imports: [AppToaster, RouterOutlet],
  template: `
    <router-outlet />
    <app-toaster />
  `,
})
export class App {}
