import { pagesAround } from './pagination';

describe('pagesAround', () => {
  it('shows the ends and the neighbours, with 0 for a gap', () => {
    expect(pagesAround(1, 1)).toEqual([1]);
    expect(pagesAround(1, 5)).toEqual([1, 2, 0, 5]);
    expect(pagesAround(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pagesAround(6, 12)).toEqual([1, 0, 5, 6, 7, 0, 12]);
  });
});
