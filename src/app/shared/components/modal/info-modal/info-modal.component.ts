import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { InfoModalConfig } from '../modal.models';

@Component({
  selector: 'app-info-modal',
  templateUrl: './info-modal.component.html',
  styleUrl: './info-modal.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoModalComponent implements OnDestroy {
  private readonly document = inject(DOCUMENT);

  readonly config = input.required<InfoModalConfig>();
  readonly closed = output<void>();

  private readonly btnAceptar = viewChild.required<ElementRef<HTMLButtonElement>>('btnAceptar');
  private readonly dialogo = viewChild.required<ElementRef<HTMLElement>>('dialogo');

  constructor() {
    this.document.body.style.overflow = 'hidden';
    afterNextRender(() => {
      // En una alerta el foco va al diálogo (no al botón) para que solo se cierre con un clic
      // o llegando a "Aceptar" con Tab a propósito.
      const destino = this.config().alerta ? this.dialogo() : this.btnAceptar();
      destino.nativeElement.focus();
    });
  }

  ngOnDestroy(): void {
    this.document.body.style.overflow = '';
  }

  aceptar(): void {
    this.closed.emit();
  }
}
