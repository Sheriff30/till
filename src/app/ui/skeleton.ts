import { Component } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  template: '',
  host: { 'aria-hidden': 'true', class: 'shimmer bg-hover block h-4 rounded-md' },
})
export class AppSkeleton {}
