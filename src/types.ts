export interface GradeLevel {
  id: string;
  name: string;
  order: number;
}

export interface Subject {
  id: string;
  gradeId: string;
  name: string;
  icon: string;
  description: string;
}

export interface Lesson {
  id: string;
  subjectId: string;
  gradeId: string;
  title: string;
  description: string;
  youtubeId: string;
  order: number;
  duration?: string;
}

export interface MCQQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option
}

export interface MCQSet {
  id: string;
  lessonId: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: MCQQuestion[];
  createdBy: string;
}

export interface TestResult {
  id: string;
  userId: string;
  mcqSetId: string;
  score: number;
  total: number;
  pointsEarned: number;
  timestamp: any;
}
