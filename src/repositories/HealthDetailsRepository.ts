import type { HealthHistoryEntry, HealthOverview, SleepDetail, SleepRecord, StepsDetail } from '@/types';

export interface HealthDetailsRepository {
  getOverview(): Promise<HealthOverview>;
  getSleepDetail(): Promise<SleepDetail | null>;
  getStepsDetail(): Promise<StepsDetail | null>;
  listHistory(): Promise<HealthHistoryEntry[]>;
  listSleepRecords(): Promise<SleepRecord[]>;
  saveSleepRecord(record: Omit<SleepRecord, 'id' | 'source'>): Promise<SleepRecord[]>;
}
