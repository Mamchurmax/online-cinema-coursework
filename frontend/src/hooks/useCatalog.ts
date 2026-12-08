import { keepPreviousData, queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";

import { catalogApi } from "../api/catalog";
import type { CatalogFilters } from "../api/types";

export function useTitles(filters: CatalogFilters) {
  return useQuery({
    queryKey: ["titles", filters],
    queryFn: ({ signal }) => catalogApi.searchTitles(filters, signal),
    // Keep the previous page on screen while the next one loads (no flicker).
    placeholderData: keepPreviousData,
  });
}

const titleQuery = (id: number) =>
  queryOptions({
    queryKey: ["title", id],
    queryFn: ({ signal }) => catalogApi.getTitle(id, signal),
  });

export function useTitle(id: number) {
  return useQuery({ ...titleQuery(id), enabled: Number.isInteger(id) && id > 0 });
}

/**
 * Starts loading a title before the click lands (on hover or focus). The title page can
 * then render its poster at once, which the page transition needs to move the poster.
 */
export function usePrefetchTitle() {
  const queryClient = useQueryClient();
  return (id: number) => void queryClient.prefetchQuery({ ...titleQuery(id), staleTime: 60_000 });
}

/** Filter options change rarely, so they stay cached for the whole session. */
export function useGenres() {
  return useQuery({
    queryKey: ["genres"],
    queryFn: ({ signal }) => catalogApi.listGenres(signal),
    staleTime: Infinity,
  });
}

export function useCountries() {
  return useQuery({
    queryKey: ["countries"],
    queryFn: ({ signal }) => catalogApi.listCountries(signal),
    staleTime: Infinity,
  });
}
