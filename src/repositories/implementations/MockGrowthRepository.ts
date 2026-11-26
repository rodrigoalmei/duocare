import { babyMock } from '@/mocks/baby.mock';
import type { GrowthRepository } from '@/repositories/GrowthRepository';
import type { GrowthRecord } from '@/types';

export class MockGrowthRepository implements GrowthRepository {
  private records: GrowthRecord[] = [];
  async getGrowth() {
    return { baby: { ...babyMock }, records: this.records.map((record) => ({ ...record })) };
  }
  async addRecord(record: Omit<GrowthRecord, 'id'>) {
    this.records = [...this.records, { ...record, id: `growth-${Date.now()}` }];
    return this.getGrowth();
  }
}
