import { babyMock } from '@/mocks/baby.mock';
import { contentMock } from '@/mocks/content.mock';
import type { DevelopmentRepository } from '@/repositories/DevelopmentRepository';
import type { DevelopmentMilestone } from '@/types';

const milestones: DevelopmentMilestone[] = [
  { id: 'phase-01', index: '1', title: '0–3 meses', description: 'Marcos aguardando validação profissional.' },
  { id: 'phase-02', index: '2', title: '4–6 meses', description: 'Marcos aguardando validação profissional.' },
  { id: 'phase-03', index: '3', title: '7–9 meses', description: 'Marcos aguardando validação profissional.' },
  { id: 'phase-04', index: '4', title: '10–12 meses', description: 'Marcos aguardando validação profissional.' },
];

export class MockDevelopmentRepository implements DevelopmentRepository {
  async getDevelopment() {
    const featuredContent = contentMock.find((item) => item.id === 'content-demo-02') ?? null;
    return {
      baby: { ...babyMock },
      milestones: milestones.map((item) => ({ ...item })),
      featuredContent: featuredContent ? { ...featuredContent } : null,
    };
  }
}
