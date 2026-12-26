import { Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Imovel, IMOVEIS } from '../../models/imovel';
import { BuscaIaService, MensagemChat } from '../../services/busca-ia';

interface Recomendacao {
  imovel: Imovel;
  motivo: string;
}

interface MensagemTela {
  papel: 'user' | 'assistant';
  texto: string;
  recomendacoes?: Recomendacao[];
  filtros?: string[];
  sugestoes?: string[];
  erro?: boolean;
}

// Versão da mensagem guardada no navegador (guarda só o id do imóvel).
interface MensagemSalva extends Omit<MensagemTela, 'recomendacoes'> {
  recomendacoes?: { id: number; motivo: string }[];
}

const CHAVE_CONVERSA = 'chat-imoveis-conversa';

const SAUDACAO: MensagemTela = {
  papel: 'assistant',
  texto:
    'Oi! Sou a assistente do localizaImóveis. Me conte o que você procura e eu te ajudo a encontrar o imóvel certo.',
  sugestoes: ['Quero uma casa para a família', 'Apartamento até 400 mil', 'Procuro um terreno'],
};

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
        class="fixed bottom-24 right-4 z-[90] flex h-[36rem] max-h-[78vh] w-[calc(100vw-2rem)] flex-col
               overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6 sm:w-[25rem]">

        <!-- CABEÇALHO -->
        <header class="flex items-center gap-3 bg-teal-700 px-4 py-3 text-white">
          <span class="material-symbols-outlined">support_agent</span>
          <div class="min-w-0 flex-1">
            <p class="font-semibold leading-tight">Assistente de imóveis</p>
            <p class="text-xs text-teal-100">Feito com IA. Pode cometer erros.</p>
          </div>
          <button type="button" (click)="novaConversa()" aria-label="Começar uma nova conversa" title="Nova conversa"
            class="rounded-full p-1 transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <span class="material-symbols-outlined">restart_alt</span>
          </button>
          <button type="button" (click)="aberto.set(false)" aria-label="Fechar assistente"
            class="rounded-full p-1 transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            <span class="material-symbols-outlined">close</span>
          </button>
        </header>

        <!-- MENSAGENS -->
        <div #lista role="log" aria-live="polite" class="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">

          @for (m of mensagens(); track $index) {

            <div class="flex" [class.justify-end]="m.papel === 'user'">
              <p class="max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-6"
                [class]="m.papel === 'user'
                  ? 'rounded-br-sm bg-teal-600 text-white'
                  : m.erro
                    ? 'rounded-bl-sm bg-red-50 text-red-800 ring-1 ring-red-200'
                    : 'rounded-bl-sm bg-white text-slate-800 shadow-sm ring-1 ring-slate-200'">
                {{ m.texto }}
              </p>
            </div>

            @if (m.erro) {
              <button type="button" (click)="tentarNovamente()" [disabled]="digitando()"
                class="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-3 py-1.5 text-xs
                       font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400">
                <span class="material-symbols-outlined text-[16px]">refresh</span>
                Tentar novamente
              </button>
            }

            @if (m.filtros?.length) {
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-xs text-slate-500">Entendi:</span>
                @for (f of m.filtros; track f) {
                  <span class="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-medium text-teal-800">{{ f }}</span>
                }
              </div>
            }

            @if (m.recomendacoes?.length) {
              <div class="space-y-2">
                @for (r of m.recomendacoes; track r.imovel.id) {
                  <a [routerLink]="['/imovel', r.imovel.id]"
                    class="flex gap-3 rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition
                           hover:ring-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
                    <img [src]="r.imovel.imagem" [alt]="r.imovel.titulo" class="h-20 w-24 shrink-0 rounded-lg object-cover">
                    <div class="min-w-0 flex-1">
                      <p class="truncate text-sm font-semibold text-slate-900">{{ r.imovel.titulo }}</p>
                      <p class="truncate text-xs text-slate-500">{{ r.imovel.localizacao }}</p>
                      <p class="text-xs text-slate-500">{{ resumoImovel(r.imovel) }}</p>
                      <p class="mt-0.5 text-sm font-bold text-teal-700">{{ r.imovel.preco }}</p>
                      @if (r.motivo) {
                        <p class="mt-1 flex items-start gap-1 text-xs leading-4 text-teal-800">
                          <span class="material-symbols-outlined text-[14px] leading-4">check_circle</span>
                          {{ r.motivo }}
                        </p>
                      }
                    </div>
                  </a>
                }
              </div>
            }
          }

          @if (digitando()) {
            <div class="flex" role="status" aria-label="A assistente está digitando">
              <div class="flex gap-1 rounded-2xl rounded-bl-sm bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                @for (d of pontos; track d) {
                  <span class="h-2 w-2 animate-bounce rounded-full bg-slate-400 motion-reduce:animate-none"
                    [style.animation-delay]="d * 150 + 'ms'"></span>
                }
              </div>
            </div>
          }

          @if (sugestoesAtuais().length && !digitando()) {
            <div class="flex flex-wrap gap-2 pt-1">
              @for (s of sugestoesAtuais(); track s) {
                <button type="button" (click)="enviar(s)"
                  class="rounded-full border border-teal-300 bg-white px-3 py-1.5 text-xs text-teal-800 transition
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
              maxlength="500" placeholder="Escreva sua mensagem..." autocomplete="off"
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
  mensagens = signal<MensagemTela[]>(this.carregarConversa() ?? [SAUDACAO]);

  entrada = '';
  pontos = [0, 1, 2];

  // Sugestões de resposta rápida da última mensagem da assistente.
  sugestoesAtuais = computed(() => {
    const lista = this.mensagens();
    const ultima = lista[lista.length - 1];

    return ultima?.papel === 'assistant' && !ultima.erro ? (ultima.sugestoes ?? []) : [];
  });

  private lista = viewChild<ElementRef<HTMLDivElement>>('lista');
  private campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  constructor() {
    // Guarda a conversa no navegador para não se perder ao navegar entre páginas.
    effect(() => this.salvarConversa(this.mensagens()));
  }

  alternar(): void {
    this.aberto.update((v) => !v);

    if (this.aberto()) {
      setTimeout(() => {
        this.campo()?.nativeElement.focus();
        this.rolarParaOFim();
      }, 50);
    }
  }

  novaConversa(): void {
    if (this.digitando()) return;

    this.mensagens.set([SAUDACAO]);
    this.entrada = '';
    setTimeout(() => this.campo()?.nativeElement.focus(), 0);
  }

  async enviar(texto: string = this.entrada): Promise<void> {
    const conteudo = texto.trim();

    if (!conteudo || this.digitando()) return;

    this.entrada = '';
    this.mensagens.update((m) => [...m, { papel: 'user', texto: conteudo }]);

    await this.responder();
  }

  async tentarNovamente(): Promise<void> {
    if (this.digitando()) return;

    this.mensagens.update((m) => m.filter((x) => !x.erro));

    await this.responder();
  }

  resumoImovel(i: Imovel): string {
    const quartos = i.quartos > 0 ? `${i.quartos} quartos · ` : '';

    return `${quartos}${i.area} m²`;
  }

  // ---------------------------------------------------------------

  private async responder(): Promise<void> {
    this.digitando.set(true);
    this.rolarParaOFim();

    // O histórico não inclui a saudação inicial nem mensagens de erro.
    const historico: MensagemChat[] = this.mensagens()
      .filter((m) => !m.erro)
      .slice(1)
      .map((m) => ({ role: m.papel, content: m.texto }));

    try {
      const retorno = await this.buscaIa.conversar(historico, this.buscaIa.montarCatalogo(IMOVEIS));

      // Os imóveis vêm sempre do catálogo real do site, nunca da IA.
      const elegiveis = retorno.filtros ? this.buscaIa.filtrar(IMOVEIS, retorno.filtros) : IMOVEIS;

      // 1) Recomendações da IA, conferidas contra os filtros.
      let recomendacoes: Recomendacao[] = [];

      for (const r of retorno.recomendados) {
        const imovel = elegiveis.find((i) => i.id === r.id);

        if (imovel && !recomendacoes.some((x) => x.imovel.id === imovel.id)) {
          recomendacoes.push({ imovel, motivo: r.motivo });
        }
      }

      // 2) Se a IA buscou, mas não indicou nenhum válido, mostra os melhores pelos filtros.
      if (!recomendacoes.length && retorno.filtros) {
        recomendacoes = elegiveis.slice(0, 3).map((imovel) => ({ imovel, motivo: '' }));
      }

      let texto = retorno.resposta;

      if (retorno.filtros && !elegiveis.length && !/não (encontr|há|tenho|existe)/i.test(texto)) {
        texto += '\n\nNão encontrei imóveis com esses critérios por aqui. Quer ampliar o orçamento ou a região?';
      }

      const filtros = retorno.filtros ? this.buscaIa.descreverFiltros(retorno.filtros) : [];

      this.mensagens.update((m) => [
        ...m,
        {
          papel: 'assistant',
          texto,
          recomendacoes: recomendacoes.length ? recomendacoes : undefined,
          filtros: filtros.length ? filtros : undefined,
          sugestoes: retorno.sugestoes.length ? retorno.sugestoes : undefined,
        },
      ]);
    } catch (e: any) {
      this.mensagens.update((m) => [
        ...m,
        {
          papel: 'assistant',
          texto: e?.message || 'Não consegui responder agora. Tente novamente em instantes.',
          erro: true,
        },
      ]);
    } finally {
      this.digitando.set(false);
      this.rolarParaOFim();
      setTimeout(() => this.campo()?.nativeElement.focus(), 0);
    }
  }

  private rolarParaOFim(): void {
    setTimeout(() => {
      const el = this.lista()?.nativeElement;

      if (el) el.scrollTop = el.scrollHeight;
    }, 60);
  }

  private salvarConversa(mensagens: MensagemTela[]): void {
    try {
      const salvas: MensagemSalva[] = mensagens
        .filter((m) => !m.erro)
        .map((m) => ({
          ...m,
          recomendacoes: m.recomendacoes?.map((r) => ({ id: r.imovel.id, motivo: r.motivo })),
        }));

      sessionStorage.setItem(CHAVE_CONVERSA, JSON.stringify(salvas));
    } catch {
      // Sem armazenamento disponível: a conversa só não será lembrada.
    }
  }

  private carregarConversa(): MensagemTela[] | null {
    try {
      const bruto = sessionStorage.getItem(CHAVE_CONVERSA);

      if (!bruto) return null;

      const salvas = JSON.parse(bruto) as MensagemSalva[];

      if (!Array.isArray(salvas) || salvas.length === 0) return null;

      return salvas.map((m) => ({
        ...m,
        recomendacoes: m.recomendacoes
          ?.map((r) => ({ imovel: IMOVEIS.find((i) => i.id === r.id), motivo: r.motivo }))
          .filter((r): r is Recomendacao => !!r.imovel),
      }));
    } catch {
      return null;
    }
  }
}