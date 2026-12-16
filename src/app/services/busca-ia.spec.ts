import { TestBed } from '@angular/core/testing';
import { BuscaIa } from './busca-ia';

describe('BuscaIa', () => {
  let service: BuscaIa;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BuscaIa);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
