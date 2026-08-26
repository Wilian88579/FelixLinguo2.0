
import { Achievement, EnglishLevel } from './types';

export const LEVEL_THRESHOLDS = [
  { level: 1, minXP: 0, title: EnglishLevel.NONE },
  { level: 2, minXP: 150, title: EnglishLevel.NONE },
  { level: 3, minXP: 400, title: EnglishLevel.BASIC },
  { level: 4, minXP: 800, title: EnglishLevel.BASIC },
  { level: 5, minXP: 1300, title: EnglishLevel.INTERMEDIATE },
  { level: 6, minXP: 2000, title: EnglishLevel.INTERMEDIATE },
  { level: 7, minXP: 2800, title: EnglishLevel.ADVANCED },
  { level: 8, minXP: 3800, title: EnglishLevel.ADVANCED },
  { level: 9, minXP: 5000, title: EnglishLevel.FLUENT },
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: '1',
    title: 'Primeiros Passos',
    description: 'Complete sua primeira aula.',
    icon: '🚀',
    requirement: 1,
    unlocked: false
  },
  {
    id: '2',
    title: 'Colecionador de Gemas',
    description: 'Acumule 100 gemas.',
    icon: '💎',
    requirement: 100,
    unlocked: false
  },
  {
    id: '3',
    title: 'Mestre da Persistência',
    description: 'Complete 5 aulas seguidas.',
    icon: '🔥',
    requirement: 5,
    unlocked: false
  },
  {
    id: '4',
    title: 'Poliglota em Ascensão',
    description: 'Alcance 1000 pontos de experiência.',
    icon: '🌍',
    requirement: 1000,
    unlocked: false
  }
];

export const COLORS = {
  primary: 'blue-600',
  secondary: 'blue-400',
  dark: 'slate-900',
  darker: 'slate-950',
  accent: 'cyan-400'
};
