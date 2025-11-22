/**
 * Types TypeScript pour les questions et tests de QI
 * Utilisés dans toute l'application pour la cohérence des types
 */

/**
 * Catégories de questions disponibles
 */
export type QuestionCategory = 'logic' | 'spatial' | 'numerical' | 'pattern';

/**
 * Option de réponse brute (avec champs sensibles)
 */
export interface RawOption {
  id: string;
  image: string;
  alt: string;
  isCorrect: boolean;
}

/**
 * Option de réponse publique (sans champs sensibles)
 */
export interface PublicOption {
  id: string;
  image: string;
  alt: string;
}

/**
 * Question brute (avec champs sensibles : points, isCorrect)
 */
export interface RawQuestion {
  id: number;
  category: QuestionCategory;
  difficulty: number;
  questionText: string;
  questionImage: string;
  instructions: string;
  options: RawOption[];
  timeWeight: number;
  points: number;
}

/**
 * Question publique (sans champs sensibles)
 */
export interface PublicQuestion {
  id: number;
  category: QuestionCategory;
  difficulty: number;
  questionText: string;
  questionImage: string;
  instructions: string;
  options: PublicOption[];
  timeWeight: number;
}

/**
 * Structure complète des données de questions (format JSON)
 */
export interface RawQuestionsData {
  version: string;
  metadata: {
    totalQuestions: number;
    categories: string[];
    difficulties: number[];
    estimatedDuration: number;
  };
  questions: RawQuestion[];
}

/**
 * Métadonnées des questions (version publique)
 */
export interface QuestionsMetadata {
  totalQuestions: number;
  estimatedDuration: number;
  categories: string[];
}

