import { contractPending } from '@/repositories/contractPending';
import type { MaternalRecordRepository } from '@/repositories/MaternalRecordRepository';

export class HttpMaternalRecordRepository implements MaternalRecordRepository {
  async list() { return contractPending('registros maternos'); }
  async add() { return contractPending('registro materno'); }
}
