import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/api/errors";
import type { PaginatedResponse } from "@/api/types/common.types";

/** A list that loads a page at a time. Starts again whenever it is given a different loader. */
export function usePages<T extends { id: string }>(
  loadPage: (page: number) => Promise<{ data: PaginatedResponse<T> }>,
) {
  const [items, setItems] = useState<T[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const position = useRef({ page: 0, totalPages: 1, isBusy: false, request: 0 });

  const load = useCallback(
    async (page: number) => {
      if (page > 1 && position.current.isBusy) return;
      // Starting again overtakes whatever is still loading, so late replies are dropped.
      const request = ++position.current.request;
      const isStale = () => request !== position.current.request;
      position.current.isBusy = true;
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await loadPage(page);
        if (isStale()) return;
        position.current.page = page;
        position.current.totalPages = data.pagination.totalPages;
        setItems((current) => {
          if (page === 1) return data.data;
          // New rows push older ones onto the next page, so skip any already shown.
          const shown = new Set(current.map(({ id }) => id));
          return [...current, ...data.data.filter(({ id }) => !shown.has(id))];
        });
      } catch (loadError) {
        if (!isStale()) setError(errorMessage(loadError));
      } finally {
        if (!isStale()) {
          position.current.isBusy = false;
          setIsLoading(false);
        }
      }
    },
    [loadPage],
  );

  const refresh = useCallback(() => load(1), [load]);
  const loadMore = useCallback(() => {
    const { page, totalPages } = position.current;
    if (page > 0 && page < totalPages) load(page + 1);
  }, [load]);

  useEffect(() => {
    setItems([]);
    refresh();
  }, [refresh]);

  return { items, setItems, error, isLoading, refresh, loadMore };
}
