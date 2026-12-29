import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  template: `{{ letters() }}`,
  host: {
    'aria-hidden': 'true',
    class:
      'bg-hover text-fg flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-medium uppercase',
  },
})
export class AppAvatar {
  readonly name = input.required<string>();
  protected readonly letters = computed(() =>
    this.name()
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join(''),
  );
}
