
export enum EnglishLevel {
  NONE = 'Iniciante',
  BASIC = 'Básico',
  INTERMEDIATE = 'Intermediário',
  ADVANCED = 'Avançado',
  FLUENT = 'Fluente'
}

export interface User {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password?: string; // Campo para autenticação e gestão de acesso
  level: EnglishLevel;
  levelNumber: number; // Nível numérico (1, 2, 3...)
  gems: number;
  points: number;
  completedLessons: number;
  registrationDate: string;
  isAdmin?: boolean; // Usuário com privilégios de administrador
}

export interface Question {
  id: string;
  type: 'translation' | 'multiple-choice' | 'fill-in-the-blanks';
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
  context?: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: number;
  unlocked: boolean;
}

export enum AppState {
  LOGIN = 'LOGIN', // Novo estado inicial para usuários cadastrados
  REGISTER = 'REGISTER',
  LEVEL_SELECTION = 'LEVEL_SELECTION',
  DASHBOARD = 'DASHBOARD',
  LESSON = 'LESSON',
  ADMIN = 'ADMIN',
  GRADUATION = 'GRADUATION'
}

export type CharacterEmotion = 'idle' | 'happy' | 'scared' | 'thinking';
