export interface User {
  id: string;
  name: string;
  email: string;
  role: 'tutor' | 'student';
  classCode?: string;
  studentCount?: number;
  tutor?: any;
}

export interface Lesson {
  _id: string;
  title: string;
  description: string;
  content: string;
  tutor: string;
  attachments: Attachment[];
  videoUrl?: string;
  duration: number;
  isPublished: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  filename: string;
  url: string;
  type: 'pdf' | 'image' | 'video' | 'other';
}

export interface Assignment {
  _id: string;
  title: string;
  description: string;
  tutor: string;
  questions: Question[];
  dueDate?: string;
  timeLimit: number;
  totalPoints: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  _id: string;
  type: 'multiple_choice' | 'essay' | 'true_false';
  question: string;
  options?: Option[];
  points: number;
  correctAnswer?: string;
}

export interface Option {
  text: string;
  isCorrect: boolean;
}

export interface TestSubmission {
  _id: string;
  student: string;
  assignment: Assignment;
  answers: Answer[];
  score: number;
  totalPoints: number;
  percentage: number;
  timeSpent: number;
  submittedAt: string;
  isGraded: boolean;
}

export interface Answer {
  question: string;
  answer: any;
  isCorrect?: boolean;
  pointsAwarded: number;
  tutorFeedback?: string;
}