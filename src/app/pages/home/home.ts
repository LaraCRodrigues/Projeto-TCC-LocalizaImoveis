import { Component, OnDestroy, inject, signal } from '@angular/core';
import { BuscaIaService, FiltrosIA } from '../../services/busca-ia';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { Imovel, IMOVEIS } from '../../models/imovel';
import { RouterLinkActive } from '@angular/router';
import { ChatImoveis } from '../../components/chat-imoveis/chat-imoveis';

@Component({
  selector: 'app-home',
  standalone: true,

  imports: [
    FormsModule,
    RouterLink,
    NgClass,
     RouterLink,
  RouterLinkActive,
  ChatImoveis
  ],

  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnDestroy {

  // ==========================================
  // USUÁRIO
  // ==========================================

  usuarioLogado = false;
  usuarioNome = '';
  menuUsuarioAberto = false;
  perfilUsuario = 'usuario';


  // ==========================================
  // BUSCA
  // ==========================================

  termoBusca = '';
  tipoFiltro = 'Todos';


  // ==========================================
  // IMÓVEIS
  // ==========================================

  imoveis: Imovel[] = IMOVEIS;

  imoveisFiltrados: Imovel[] = [...this.imoveis];


  // ==========================================
  // CARROSSEL
  // ==========================================

  slideAtual = 0;

  private intervaloCarrossel:
    ReturnType<typeof setInterval> | undefined;


  // ==========================================
  // CORRETORES
  // ==========================================

  contatoCorretorAberto = false;
  mensagemCorretor = '';


  // ==========================================
  // CONSTRUTOR
  // ==========================================

  constructor(
    private router: Router
  ) {

    this.carregarUsuario();

    this.iniciarCarrossel();

  }
  // ==========================================
  // busca por ia
  // ==========================================
private buscaIaService = inject(BuscaIaService);

  buscaIA = '';

  exemplosBusca = [
    'Casa com 3 quartos em Camaçari',
    'Apartamento até 400 mil',
    'Terreno em Abrantes',
  ];

  buscandoIA = signal(false);
  erroIA = signal('');
  filtrosIA = signal<FiltrosIA | null>(null);
  resultadosIA = signal<Imovel[]>([]);


  // ==========================================
  // CARROSSEL
  // ==========================================

  proximoSlide(): void {

    const total = this.imoveisFiltrados.length;

    if (total === 0) {
      return;
    }

    this.slideAtual =
      (this.slideAtual + 1) % total;
  }


  slideAnterior(): void {

    const total = this.imoveisFiltrados.length;

    if (total === 0) {
      return;
    }

    this.slideAtual =
      (this.slideAtual - 1 + total) % total;
  }


  irParaSlide(index: number): void {

    if (
      index >= 0 &&
      index < this.imoveisFiltrados.length
    ) {
      this.slideAtual = index;
    }

  }


  iniciarCarrossel(): void {

    this.pararCarrossel();

    this.intervaloCarrossel =
      setInterval(() => {

        this.proximoSlide();

      }, 5000);

  }


  pararCarrossel(): void {

    if (this.intervaloCarrossel) {

      clearInterval(
        this.intervaloCarrossel
      );

      this.intervaloCarrossel = undefined;
    }

  }

private rotulosPrioridade: Record<string, string> = {
    seguranca: 'Segurança',
    transporte: 'Transporte',
    comercio: 'Comércio',
    escolas: 'Escolas',
    hospitais: 'Hospitais',
    lazer: 'Lazer',
  };

  async buscarComIA(texto: string = this.buscaIA): Promise<void> {
    const consulta = texto.trim();

    if (!consulta) return;

    this.buscaIA = consulta;
    this.buscandoIA.set(true);
    this.erroIA.set('');

    try {
      const filtros = await this.buscaIaService.interpretar(consulta);

      this.filtrosIA.set(filtros);
      this.resultadosIA.set(this.buscaIaService.filtrar(this.imoveis, filtros));
    } catch (e: any) {
      this.erroIA.set(e.message || 'Erro ao buscar.');
    } finally {
      this.buscandoIA.set(false);
    }
  }

  limparBuscaIA(): void {
    this.buscaIA = '';
    this.filtrosIA.set(null);
    this.resultadosIA.set([]);
    this.erroIA.set('');
  }

  get prioridadesBusca(): string[] {
    return this.filtrosIA()?.prioridades ?? [];
  }

  rotuloPrioridade(p: string): string {
    return this.rotulosPrioridade[p] ?? p;
  }

  notaPrioridade(imovel: Imovel, p: string): number {
    return (imovel as any)[p] ?? 0;
  }

  get filtrosEntendidos(): string[] {
    const f = this.filtrosIA();

    if (!f) return [];

    const moeda = (v: number) => 'R$ ' + v.toLocaleString('pt-BR');
    const chips: string[] = [];

    if (f.tipo) chips.push(f.tipo);
    if (f.cidade) chips.push(f.cidade);
    if (f.precoMin !== null) chips.push('A partir de ' + moeda(f.precoMin));
    if (f.precoMax !== null) chips.push('Até ' + moeda(f.precoMax));
    if (f.quartosMin !== null) chips.push(f.quartosMin + '+ quartos');
    if (f.banheirosMin !== null) chips.push(f.banheirosMin + '+ banheiros');
    if (f.vagasMin !== null) chips.push(f.vagasMin + '+ vagas');

    f.prioridades.forEach((p) => chips.push('Prioridade: ' + this.rotuloPrioridade(p).toLowerCase()));

    return chips;
  }
  // ==========================================
  // USUÁRIO LOGADO
  // ==========================================

  carregarUsuario(): void {

    const usuarioLogado =
      localStorage.getItem('usuarioLogado');

    const usuarioSalvo =
      localStorage.getItem('usuario');


    if (
      usuarioLogado === 'true' &&
      usuarioSalvo
    ) {

      try {

        const usuario =
          JSON.parse(usuarioSalvo);

        this.usuarioLogado = true;

        this.usuarioNome =
          usuario.nome || 'Usuário';

        this.perfilUsuario =
          usuario.perfil || 'usuario';

      } catch {

        this.usuarioLogado = false;
        this.usuarioNome = '';
        this.perfilUsuario = 'usuario';

      }

    } else {

      this.usuarioLogado = false;
      this.usuarioNome = '';
      this.perfilUsuario = 'usuario';

    }

  }


  // ==========================================
  // MENU DO USUÁRIO
  // ==========================================

  toggleMenuUsuario(): void {

    this.menuUsuarioAberto =
      !this.menuUsuarioAberto;

  }


  fecharMenuUsuario(): void {

    this.menuUsuarioAberto = false;

  }


  // ==========================================
  // SAIR
  // ==========================================

  sair(): void {

    localStorage.removeItem('usuarioLogado');
    localStorage.removeItem('usuario');

    this.usuarioLogado = false;
    this.usuarioNome = '';
    this.perfilUsuario = 'usuario';
    this.menuUsuarioAberto = false;

    this.router.navigate(['/home']);

  }


  // ==========================================
  // PESQUISA E FILTRO
  // ==========================================

  pesquisar(): void {

    this.filtrarImoveis();

  }


  filtrarImoveis(): void {

    const busca =
      this.termoBusca
        .trim()
        .toLowerCase();


    this.imoveisFiltrados =
      this.imoveis.filter(
        (imovel: Imovel) => {

          // ================================
          // FILTRO POR TIPO
          // ================================

          const correspondeTipo =
            this.tipoFiltro === 'Todos' ||
            imovel.tipo.toLowerCase() ===
            this.tipoFiltro.toLowerCase();


          // ================================
          // FILTRO PELA BUSCA
          // ================================

          const correspondeBusca =
            !busca ||

            imovel.titulo
              .toLowerCase()
              .includes(busca) ||

            imovel.tipo
              .toLowerCase()
              .includes(busca) ||

            imovel.localizacao
              .toLowerCase()
              .includes(busca);


          return (
            correspondeTipo &&
            correspondeBusca
          );

        }
      );


    // ======================================
    // CORRIGE O SLIDE APÓS FILTRAR
    // ======================================

    if (
      this.slideAtual >=
      this.imoveisFiltrados.length
    ) {

      this.slideAtual = 0;

    }

  }


  // ==========================================
  // LIMPAR PESQUISA
  // ==========================================

  limparBusca(): void {

    this.termoBusca = '';
    this.tipoFiltro = 'Todos';

    this.slideAtual = 0;

    this.filtrarImoveis();

  }


  // ==========================================
  // CONTATO COM CORRETOR
  // ==========================================

  abrirContatoCorretor(): void {

    this.contatoCorretorAberto = true;

  }


  fecharContatoCorretor(): void {

    this.contatoCorretorAberto = false;
    this.mensagemCorretor = '';

  }


  enviarMensagemCorretor(): void {

    if (
      !this.mensagemCorretor.trim()
    ) {

      return;

    }


    const mensagem =
      encodeURIComponent(
        this.mensagemCorretor.trim()
      );


    window.location.href =
      `mailto:contato@localizaimoveis.com?subject=Contato com corretor&body=${mensagem}`;

  }


  // ==========================================
  // DESTRUIR COMPONENTE
  // ==========================================

  ngOnDestroy(): void {

    this.pararCarrossel();

  }

}