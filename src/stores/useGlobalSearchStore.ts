import { useQuery } from "@tanstack/react-query";
import { instructorFetch } from "@/lib/api/resolve-url";
import { parseApiError } from "@/lib/api/error";
import type { APIInstructorGlobalSearchResult } from "@/data/globalSearch";

export async function fetchInstructorGlobalSearch(
  query: string,
): Promise<APIInstructorGlobalSearchResult[]> {
  const params = new URLSearchParams({ query });
  const response = await instructorFetch(`/api/instructor/search?${params.toString()}`);
  if (!response.ok) {
    throw await parseApiError(response, "Impossible d'effectuer la recherche globale.");
  }
  const payload: { data: APIInstructorGlobalSearchResult[] } = await response.json();
  return payload.data;
}

export function useInstructorGlobalSearch(term: string, enabled = true) {
  const normalizedTerm = term.trim();
  const query = useQuery({
    queryKey: ["instructor-global-search", normalizedTerm],
    queryFn: () => fetchInstructorGlobalSearch(normalizedTerm),
    enabled: enabled && normalizedTerm.length >= 2,
    staleTime: 30_000,
  });

  return {
    items: query.data ?? [],
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
  };
}
