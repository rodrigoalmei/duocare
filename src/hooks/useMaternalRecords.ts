import { useCallback } from 'react';
import { repositories } from '@/repositories';
import type { MaternalRecord } from '@/types';
import { useRepositoryQuery } from './useRepositoryQuery';

export function useMaternalRecords(area: MaternalRecord['area']) {
  const loader = useCallback(() => repositories.maternalRecords.list(area), [area]);
  return useRepositoryQuery(loader);
}
