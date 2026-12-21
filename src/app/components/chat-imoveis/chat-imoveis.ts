import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Imovel, IMOVEIS } from '../../models/imovel';
import { BuscaIaService, MensagemChat } from '../../services/busca-ia';

interface MensagemTela {
  papel: 'user' | 'assistant';
  texto: string;
  imoveis?: Imovel[];
}

@Component({
  selector: 'app-chat-imoveis',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <!-- BOTÃO FLUTUANTE -->
    <button type="button" (click)="alternar()"
      [attr.aria-expanded]="aberto()" aria-controls="painel-chat"
      class="fixed bottom-6 right-6 z-[90] inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-4
             font-semibold text-white shadow-xl transition hover:bg-teal-700
             focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/40">
      <span class="material-symbols-outlined">{{ aberto() ? 'close' : 'chat' }}</span>
      <span class="hidden sm:inline">{{ aberto() ? 'Fechar' : 'Assistente' }}</span>
    </button>

    @if (aberto()) {
      <section id="painel-chat" role="dialog" aria-label="Assistente de imóveis" (keydown.escape)="aberto.set(false)"
        class="fixed bottom-24 right-4 z-[90] flex h-[34rem] max-h-[75vh] w-[calc(100vw-2rem)] flex-col
               overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6 sm:w-[24rem]">

        <!-- CABEÇALHO -->
        <header class="flex items-center gap-3 bg-teal-700 px-4 py-3 text-white">
          <span class="material-symbols-outlined">support_agent</span>
          <div class="min-w-0 flex-1">
            <p class="font-semibold leading-tight">Assistente de imóveis</p>
            <p class="text-xs text-teal-100">Feito com IA. Pode cometer erros.</p>
          </div>
          <button type="button" (click)="aberto.set(false)" aria-label="Fechar assistente"
            class="rounded-full p-1 transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <span class="material-symbols-outlined">close</span>
          </button>
        </header>

        <!-- MENSAGENS -->
        <div #lista class="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4" aria-live="polite">

          @for (m of mensagens(); track $index) {

            <div class="flex" [class.justify-end]="m.papel === 'user'">
              <p class="max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-6"
                [class]="m.papel === 'user'
                  ? 'rounded-br-sm bg-teal-600 text-white'
                  : 'rounded-bl-sm bg-white text-slate-800 shadow-sm ring-1 ring-slate-200'">
                {{ m.texto }}
              </p>
            </div>

            @if (m.imoveis?.length) {
              <div class="space-y-2">
                @for (imovel of m.imoveis; track imovel.id) {
                  <a [routerLink]="['/imovel', imovel.id]"
                    class="flex gap-3 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition
                           hover:ring-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
                    <img [src]="imovel.imagem" [alt]="imovel.titulo" class="h-16 w-20 shrink-0 rounded-lg object-cover">
                    <div class="min-w-0">
                      <p class="truncate text-sm font-semibold text-slate-900">{{ imovel.titulo }}</p>
                      <p class="truncate text-xs text-slate-500">{{ imovel.localizacao }}</p>
                      <p class="mt-1 text-sm font-bold text-teal-700">{{ imovel.preco }}</p>
                    </div>
                  </a>
                }
              </div>
            }
          }

          @if (digitando()) {
            <p class="text-sm text-slate-500">Digitando...</p>
          }

          @if (mensagens().length === 1) {
            <div class="flex flex-wrap gap-2 pt-1">
              @for (s of sugestoes; track s) {
                <button type="button" (click)="enviar(s)"
                  class="rounded-full border border-teal-200 bg-white px-3 py-1.5 text-xs text-slate-700 transition
                         hover:border-teal-600 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
                  {{ s }}
                </button>
              }
            </div>
          }

        </div>

        <!-- CAMPO -->
        <div class="border-t border-slate-200 bg-white p-3">
          <div class="flex gap-2">
            <label for="campo-chat" class="sr-only">Escreva sua mensagem</label>
            <input #campo id="campo-chat" type="text" [(ngModel)]="entrada" (keyup.enter)="enviar()"
              maxlength="500" placeholder="Escreva sua mensagem..."
              class="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900
                     outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15">
            <button type="button" (click)="enviar()" [disabled]="digitando()" aria-label="Enviar mensagem"
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white transition
                     hover:bg-teal-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/30">
              <span class="material-symbols-outlined">send</span>
            </button>
          </div>
          <p class="mt-2 text-center text-[11px] text-slate-400">Não compartilhe dados pessoais no chat.</p>
        </div>

      </section>
    }
  `,
})
export class ChatImoveis {
  private buscaIa = inject(BuscaIaService);

  aberto = signal(false);
  digitando = signal(false);

  mensagens = signal<MensagemTela[]>([
    {
      papel: 'assistant',
      texto:
        'Oi! Sou o assistente do localizaImóveis. Me conte o que você procura e eu ajudo a encontrar imóveis que combinam com você.',
    },
  ]);

  entrada = '';

  sugestoes = [
    'Quero uma casa para a minha família',
    'Apartamento até 400 mil',
    'Procuro um terreno para construir',
  ];

  private lista = viewChild<ElementRef<HTMLDivElement>>('lista');
  private campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  alternar(): void {
    this.aberto.update((v) => !v);

    if (this.aberto()) {
      setTimeout(() => {
        this.campo()?.nativeElement.focus();
        this.rolarParaOFim();
      }, 50);
    }
  }

  async enviar(texto: string = this.entrada): Promise<void> {
    const conteudo = texto.trim();

    if (!conteudo || this.digitando()) return;

    this.entrada = '';
    this.mensagens.update((m) => [...m, { papel: 'user', texto: conteudo }]);
    this.digitando.set(true);
    this.rolarParaOFim();

    // O histórico não inclui a saudação inicial (índice 0).
    const historico: MensagemChat[] = this.mensagens()
      .slice(1)
      .map((m) => ({ role: m.papel, content: m.texto }));

    try {
      const retorno = await this.buscaIa.conversar(historico);

      let texto = retorno.resposta;
      let imoveis: Imovel[] | undefined;

      // Os imóveis vêm sempre do catálogo real do site, nunca da IA.
      if (retorno.filtros) {
        imoveis = this.buscaIa.filtrar(IMOVEIS, retorno.filtros).slice(0, 3);

        if (imoveis.length === 0) {
          imoveis = undefined;
          texto += '\n\nNão encontrei imóveis com esses critérios no momento. Quer ampliar o orçamento ou a região?';
        }
      }

      this.mensagens.update((m) => [...m, { papel: 'assistant', texto, imoveis }]);
    } catch (e: any) {
      this.mensagens.update((m) => [
        ...m,
        { papel: 'assistant', texto: e.message || 'Não consegui responder agora. Tente novamente em instantes.' },
      ]);
    } finally {
      this.digitando.set(false);
      this.rolarParaOFim();
    }
  }

  private rolarParaOFim(): void {
    setTimeout(() => {
      const el = this.lista()?.nativeElement;

      if (el) el.scrollTop = el.scrollHeight;
    }, 60);
  }
}