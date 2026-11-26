import type { MaternalRecordRepository } from '@/repositories/MaternalRecordRepository';
import type { MaternalRecord } from '@/types';

export class MockMaternalRecordRepository implements MaternalRecordRepository {
  private records: MaternalRecord[] = [];
  async list(area: MaternalRecord['area']) { return this.records.filter((item) => item.area === area).map((item) => ({ ...item })); }
  async add(record: Omit<MaternalRecord, 'id'>) {
    this.records = [{ ...record, id: `maternal-${Date.now()}` }, ...this.records];
    return this.list(record.area);
  }
}
