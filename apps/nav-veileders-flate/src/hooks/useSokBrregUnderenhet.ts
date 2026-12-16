import { keepPreviousData, useQuery } from '@tanstack/react-query'

import useDebounce from './useDebounce'
import { sokUnderenhet } from '../api/api-enkeltplass'

// Søk etter org i Brønnøysundregisteret

export const ARRANGOR_SOK_MAX_TEGN = 80

export function useSokBrregUnderenhet(sokestreng: string, enhetId: string) {
  const begrensetSokestreng = sokestreng.slice(0, ARRANGOR_SOK_MAX_TEGN)
  const debouncedSok = useDebounce(begrensetSokestreng, 300).trim()

  return useQuery({
    queryKey: ['sokBrregUnderenhet', debouncedSok],
    queryFn: () => sokUnderenhet(debouncedSok, enhetId),
    enabled: debouncedSok.length > 0,
    placeholderData: keepPreviousData,
    throwOnError: false
  })
}
