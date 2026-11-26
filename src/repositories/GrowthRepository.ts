import type { GrowthSnapshot } from '@/types';

export interface GrowthRepository {
  getGrowth(): Promise<GrowthSnapshot | null>;
  addRecord(record: Omit<import('@/types').GrowthRecord, 'id'>): Promise<GrowthSnapshot>;
}
