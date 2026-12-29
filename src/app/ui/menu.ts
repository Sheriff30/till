import { CdkMenu, CdkMenuItem } from '@angular/cdk/menu';
import { Directive } from '@angular/core';

/** The panel of a menu, opened by a button with `[cdkMenuTriggerFor]`. */
@Directive({
  selector: '[appMenu]',
  hostDirectives: [CdkMenu],
  host: {
    class:
      'shadow-raised bg-surface-raised animate-in fade-in-0 duration-fast block min-w-52 rounded-lg p-1 outline-none',
  },
})
export class AppMenu {}

@Directive({
  selector: 'button[appMenuItem], a[appMenuItem]',
  hostDirectives: [{ directive: CdkMenuItem, outputs: ['cdkMenuItemTriggered: chosen'] }],
  host: {
    class:
      'text-fg hover:bg-hover focus:bg-hover flex h-control-md w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-start text-sm outline-none [&_svg]:size-4 [&_svg]:text-fg-muted',
  },
})
export class AppMenuItem {}
