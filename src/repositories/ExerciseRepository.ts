import type { ExerciseItem } from '@/types';

export interface ExerciseRepository {
  listExercises(): Promise<ExerciseItem[]>;
  setCompleted(id: string, completed: boolean): Promise<ExerciseItem[]>;
}
