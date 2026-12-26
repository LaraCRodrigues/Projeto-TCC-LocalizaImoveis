import { Injectable } from '@angular/core';
import { Imovel } from '../models/imovel';

export interface FiltrosIA {
  tipo: string | null;
  cidade: string | null;
  precoMin: number | null;
  precoMax: number | null;
  quartosMin: number | null;
  banheirosMin: number | null;
  vagasMin: number | null;
  prioridades: string[];
}

export interface MensagemChat {
  role: 'user' | 'assistant';
  content: string;
}

export interface RecomendadoChat {
  id: number;
  motivo: string;
}

export interface RespostaChat {
  resposta: string;
  filtros: FiltrosIA | null;
  recomendados: RecomendadoChat[];
  sugestoes: string[];
}

// Resumo de um imóvel enviado ao assistente para ele conhecer o catálogo.
export interface ItemCatalogo {
  id: number;
  titulo: string;
  tipo: string;
  localizacao: string;
  preco: string;
  quartos: number;
  banheiros: number;
  vagas: number;
  area: number;
  seguranca: number;
  transporte: number;
  comercio: number;
  escolas: number;
  hospitais: number;
  lazer: number;
  extras: string[];
}

// Só os campos que a busca usa. Serve tanto para o IMOVEIS do model
// quanto para a lista local do explorar-imoveis.
export interface ImovelBusca {
  tipo: string;
  localizacao: string;
  preco: string;
  quartos: number;
  banheiros: number;
  vagas: number;
  seguranca?: number;
  transporte?: number;
  comercio?: number;
  escolas?: number;
  hospitais?: number;
  lazer?: number;
}

const ROTULOS_PRIORIDADE: Record<string, string> = {
  seguranca: 'segurança',
  transporte: 'transporte',
  comercio: 'comércio',
  escolas: 'escolas',
  hospitais: 'hospitais',
  lazer: 'lazer',
};

@Injectable({ providedIn: 'root' })
export class BuscaIaService {
  private url = 'http://localhost:3000/api/busca';
  private urlChat = 'http://localhost:3000/api/chat';

  async interpretar(consulta: string): Promise<FiltrosIA> {
    const resposta = await fetch(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ consulta }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Erro ao interpretar a busca.');
    }

    return dados.filtros as FiltrosIA;
  }

  // Conversa com o assistente: envia o histórico e o resumo do catálogo.
  async conversar(mensagens: MensagemChat[], catalogo: ItemCatalogo[]): Promise<RespostaChat> {
    let resposta: Response;

    try {
      resposta = await fetch(this.urlChat, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensagens, catalogo }),
        signal: AbortSignal.timeout(30000),
      });
    } catch (e: any) {
      if (e?.name === 'TimeoutError') {
        throw new Error('A resposta demorou mais do que o esperado.');
      }

      throw new Error('Não consegui me conectar ao assistente. Verifique se a API está rodando.');
    }

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Erro ao conversar com o assistente.');
    }

    return {
      resposta: dados.resposta ?? '',
      filtros: dados.filtros ?? null,
      recomendados: dados.recomendados ?? [],
      sugestoes: dados.sugestoes ?? [],
    };
  }

  // Transforma os imóveis do site no resumo que o assistente recebe.
  montarCatalogo(imoveis: Imovel[]): ItemCatalogo[] {
    return imoveis.map((i) => ({
      id: i.id,
      titulo: i.titulo,
      tipo: i.tipo,
      localizacao: i.localizacao,
      preco: i.preco,
      quartos: i.quartos,
      banheiros: i.banheiros,
      vagas: i.vagas,
      area: i.area,
      seguranca: i.seguranca,
      transporte: i.transporte,
      comercio: i.comercio,
      escolas: i.escolas,
      hospitais: i.hospitais,
      lazer: i.lazer,
      extras: [...(i.comodidades ?? []), ...(i.caracteristicas ?? [])].slice(0, 8),
    }));
  }

  // Etiquetas legíveis do que a IA entendeu (ex.: "Casa", "Até R$ 500.000").
  descreverFiltros(f: FiltrosIA): string[] {
    const moeda = (v: number) => 'R$ ' + v.toLocaleString('pt-BR');
    const chips: string[] = [];

    if (f.tipo) chips.push(f.tipo);
    if (f.cidade) chips.push(f.cidade);
    if (f.precoMin !== null) chips.push('A partir de ' + moeda(f.precoMin));
    if (f.precoMax !== null) chips.push('Até ' + moeda(f.precoMax));
    if (f.quartosMin !== null) chips.push(f.quartosMin + '+ quartos');
    if (f.banheirosMin !== null) chips.push(f.banheirosMin + '+ banheiros');
    if (f.vagasMin !== null) chips.push(f.vagasMin + '+ vagas');

    f.prioridades.forEach((p) => chips.push('Perto de: ' + (ROTULOS_PRIORIDADE[p] ?? p)));

    return chips;
  }

  // Aplica os filtros e ordena pelas prioridades (notas da região).
  filtrar<T extends ImovelBusca>(imoveis: T[], f: FiltrosIA): T[] {
    const resultado = imoveis.filter((i) => {
      const preco = this.precoParaNumero(i.preco);

      if (f.tipo && this.norm(i.tipo) !== this.norm(f.tipo)) return false;
      if (f.cidade && !this.norm(i.localizacao).includes(this.norm(f.cidade))) return false;
      if (f.precoMin !== null && preco < f.precoMin) return false;
      if (f.precoMax !== null && preco > f.precoMax) return false;
      if (f.quartosMin !== null && i.quartos < f.quartosMin) return false;
      if (f.banheirosMin !== null && i.banheiros < f.banheirosMin) return false;
      if (f.vagasMin !== null && i.vagas < f.vagasMin) return false;

      return true;
    });

    if (!f.prioridades.length) return resultado;

    const pontos = (i: T) =>
      f.prioridades.reduce((soma, p) => soma + ((i as any)[p] ?? 0), 0);

    return [...resultado].sort((a, b) => pontos(b) - pontos(a));
  }

  // 'R$ 1.850.000' -> 1850000
  private precoParaNumero(preco: string): number {
    return Number(String(preco).replace(/\D/g, '')) || 0;
  }

  // minúsculas e sem acento, para comparar "Camaçari" com "camacari"
  private norm(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
}