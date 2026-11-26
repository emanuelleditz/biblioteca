import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AvisoService {
  readonly mensagem = signal<string | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  mostrar(texto: string) {
    this.mensagem.set(texto);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.mensagem.set(null), 4000);
  }
}