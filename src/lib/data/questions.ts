/**
 * Gestion du chargement et de la validation des questions depuis JSON
 * Couche d'abstraction pour l'accès aux données de questions
 */

import type {
  RawQuestion,
  RawQuestionsData,
  PublicQuestion,
  PublicOption,
  QuestionsMetadata,
} from '../types/test.types';
import questionsData from '../../../data/questions.json';

/**
 * Supprime les champs sensibles d'une option (isCorrect)
 * @param option - Option brute avec champs sensibles
 * @returns Option publique sans champs sensibles
 */
function removeSensitiveDataFromOption(option: { isCorrect: boolean } & PublicOption): PublicOption {
  const { isCorrect, ...publicOption } = option;
  return publicOption;
}

/**
 * Supprime les champs sensibles d'une question (points, isCorrect dans les options)
 * @param question - Question brute avec champs sensibles
 * @returns Question publique sans champs sensibles
 */
function removeSensitiveDataFromQuestion(question: RawQuestion): PublicQuestion {
  const { points, ...questionWithoutPoints } = question;
  return {
    ...questionWithoutPoints,
    options: question.options.map(removeSensitiveDataFromOption),
  };
}

/**
 * Mélange aléatoirement un tableau en utilisant l'algorithme Fisher-Yates
 * @param array - Tableau à mélanger
 * @returns Nouveau tableau mélangé
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Valide que les données JSON sont bien formatées
 * @param data - Données à valider
 * @returns true si valide, false sinon
 */
function validateQuestionsData(data: unknown): data is RawQuestionsData {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const rawData = data as Partial<RawQuestionsData>;

  if (
    !rawData.metadata ||
    !Array.isArray(rawData.questions) ||
    rawData.questions.length === 0
  ) {
    return false;
  }

  // Validation basique de la structure des questions
  return rawData.questions.every(
    (q) =>
      typeof q.id === 'number' &&
      typeof q.category === 'string' &&
      Array.isArray(q.options) &&
      q.options.length > 0
  );
}

/**
 * Charge et valide les questions depuis le fichier JSON
 * @returns Les questions brutes avec validation
 * @throws Error si les données sont invalides
 */
export function loadRawQuestions(): RawQuestionsData {
  if (!validateQuestionsData(questionsData)) {
    throw new Error('Invalid questions data structure');
  }
  return questionsData as RawQuestionsData;
}

/**
 * Récupère toutes les questions brutes (avec champs sensibles)
 * Utile pour le calcul des scores côté serveur
 * @returns Tableau de questions brutes
 */
export function getRawQuestions(): RawQuestion[] {
  const data = loadRawQuestions();
  return data.questions;
}

/**
 * Récupère une question brute par son ID (avec champs sensibles)
 * @param questionId - ID de la question
 * @returns Question brute ou undefined si non trouvée
 */
export function getRawQuestionById(questionId: number): RawQuestion | undefined {
  const questions = getRawQuestions();
  return questions.find((q) => q.id === questionId);
}

/**
 * Récupère les questions publiques (sans champs sensibles)
 * @param shuffle - Si true, mélange l'ordre des questions (défaut: false)
 * @returns Tableau de questions publiques
 */
export function getPublicQuestions(shuffle: boolean = false): PublicQuestion[] {
  const data = loadRawQuestions();
  const publicQuestions = data.questions.map(removeSensitiveDataFromQuestion);
  return shuffle ? shuffleArray(publicQuestions) : publicQuestions;
}

/**
 * Récupère les métadonnées des questions (version publique)
 * @returns Métadonnées des questions
 */
export function getQuestionsMetadata(): QuestionsMetadata {
  const data = loadRawQuestions();
  return {
    totalQuestions: data.metadata.totalQuestions,
    estimatedDuration: data.metadata.estimatedDuration,
    categories: data.metadata.categories,
  };
}

/**
 * Vérifie si une réponse est correcte pour une question donnée
 * @param questionId - ID de la question
 * @param optionId - ID de l'option sélectionnée
 * @returns true si la réponse est correcte, false sinon
 */
export function isAnswerCorrect(questionId: number, optionId: string): boolean {
  const question = getRawQuestionById(questionId);
  if (!question) {
    return false;
  }
  const option = question.options.find((opt) => opt.id === optionId);
  return option?.isCorrect ?? false;
}

