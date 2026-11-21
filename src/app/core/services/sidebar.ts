import { Injectable, signal, effect } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SidebarService {
  readonly collapsed = signal(
    localStorage.getItem('sidebar-collapsed') === 'true'
  );

  constructor() {
    effect(() =>
      localStorage.setItem('sidebar-collapsed', String(this.collapsed()))
    );
  }

  toggle() {
    this.collapsed.update((v) => !v);
  }
}