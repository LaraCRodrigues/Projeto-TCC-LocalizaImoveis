import { Injectable } from '@angular/core';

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

@Injectable({ providedIn: 'root' })
export class BuscaIaService {
  private url = 'http://localhost:3000/api/busca';

  // Envia a frase para o servidor e recebe os filtros.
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