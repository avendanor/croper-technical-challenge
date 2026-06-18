import { spanishPaginatorIntl } from './paginator-intl';

describe('spanishPaginatorIntl', () => {
  const intl = spanishPaginatorIntl();

  it('translates the labels to Spanish', () => {
    expect(intl.itemsPerPageLabel).toBe('Por página:');
    expect(intl.nextPageLabel).toBe('Siguiente');
    expect(intl.previousPageLabel).toBe('Anterior');
  });

  it('formats the range label', () => {
    expect(intl.getRangeLabel(0, 5, 14)).toBe('1 – 5 de 14');
    expect(intl.getRangeLabel(2, 5, 14)).toBe('11 – 14 de 14');
  });

  it('handles an empty list', () => {
    expect(intl.getRangeLabel(0, 5, 0)).toBe('0 de 0');
  });
});
