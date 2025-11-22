import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  getPublicQuestions,
  getQuestionsMetadata,
} from '@/lib/data/questions';
import type { PublicQuestion, QuestionsMetadata } from '@/lib/types/test.types';

/**
 * Réponse de l'API pour les questions
 */
export interface QuestionsResponse {
  success: boolean;
  data?: {
    questions: PublicQuestion[];
    metadata: QuestionsMetadata;
  };
  error?: string;
  timestamp: string;
}

/**
 * Route Handler GET /api/questions
 * Expose les questions de test de manière sécurisée (sans réponses correctes ni points)
 * 
 * Utilise la couche d'abstraction lib/data/questions.ts pour charger les données
 * et garantir la cohérence avec le reste de l'application.
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<QuestionsResponse>> {
  try {
    // Chargement des questions publiques (sans champs sensibles)
    // Randomisation à chaque requête pour éviter la mémorisation
    const publicQuestions = getPublicQuestions(true);

    // Récupération des métadonnées
    const metadata = getQuestionsMetadata();

    // Préparation de la réponse
    const response: QuestionsResponse = {
      success: true,
      data: {
        questions: publicQuestions,
        metadata,
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        // CORS headers pour sécurité
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  } catch (error) {
    // Log de l'erreur côté serveur (ne pas exposer les détails au client)
    console.error('[API /questions] Error loading questions:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Unable to load questions',
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      }
    );
  }
}

