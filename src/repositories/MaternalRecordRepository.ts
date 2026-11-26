import type { MaternalRecord } from '@/types';

export interface MaternalRecordRepository {
  list(area: MaternalRecord['area']): Promise<MaternalRecord[]>;
  add(record: Omit<MaternalRecord, 'id'>): Promise<MaternalRecord[]>;
}
