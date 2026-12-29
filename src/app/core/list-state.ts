import { inject } from '@angular/core';
import { Router } from '@angular/router';

/** `?page=` as a page number: 1 for anything that isn't one. */
export const toPage = (value: unknown) => Math.max(1, Math.trunc(Number(value)) || 1);

/**
 * Keeps a list's page, search and order in the address: a link opens the same list, and Back undoes the last step. The page
 * reads them as inputs. Null takes one out; searching and sorting start again from the first page.
 */
export const injectListState = () => {
  const router = inject(Router);
  return {
    turnTo: (page: number) =>
      router.navigate([], { queryParams: { page: page > 1 ? page : null }, queryParamsHandling: 'merge' }),
    change: (queryParams: Record<string, string | null>) =>
      router.navigate([], {
        queryParams: { ...queryParams, page: null },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      }),
  };
};
