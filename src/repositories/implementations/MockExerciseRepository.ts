import type { ExerciseRepository } from '@/repositories/ExerciseRepository';
import type { ExerciseItem } from '@/types';

export class MockExerciseRepository implements ExerciseRepository {
  private exercises: ExerciseItem[] = [
    { id: 'mother-01', audience: 'mother', title: 'Atividade pós-parto 01', description: 'Atividade aguardando validação profissional.' },
    { id: 'mother-02', audience: 'mother', title: 'Atividade pós-parto 02', description: 'Atividade aguardando validação profissional.' },
    { id: 'baby-roll', audience: 'baby', title: 'Estimular movimentos', description: 'Atividade aguardando validação profissional.' },
    { id: 'baby-sit', audience: 'baby', title: 'Rolar e sentar', description: 'Atividade aguardando validação profissional.' },
  ];
  async listExercises() {
    return this.exercises.map((item) => ({ ...item }));
  }
  async setCompleted(id: string, completed: boolean) {
    this.exercises = this.exercises.map((item) => item.id === id ? { ...item, completedAt: completed ? new Date().toISOString() : undefined } : item);
    return this.listExercises();
  }
}
