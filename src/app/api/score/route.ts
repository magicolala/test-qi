import { NextResponse } from 'next/server';
import { z } from 'zod';
import type { NextRequest } from 'next/server';
import { loadRawQuestions } from '@/lib/data/questions';
import type { RawQuestion } from '@/lib/types/test.types';

// Types for the incoming payload and outgoing response
interface AnswerInput {
  questionId: number;
  optionId: string;
  timeSpent: number;
}

interface SessionMetadataInput {
  startTime: string;
  endTime: string;
  userAgent?: string;
}

interface ScoreResponse {
  success: boolean;
  data?: {
    iqScore: number;
    percentile: number;
    rawScore: number;
    maxScore: number;
    categoryBreakdown: Array<{
      category: string;
      score: number;
      total: number;
      percentage: number;
    }>;
    metadata: {
      totalTimeSpent: number;
      avgTimePerQuestion: number;
      completionRate: number;
    };
  };
  sessionId?: string;
  error?: string;
  timestamp: string;
}

// Zod schema for validation
const isoDateSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Invalid ISO date',
  });

const answerSchema = z.object({
  questionId: z.number().int().positive(),
  optionId: z.string().min(1),
  timeSpent: z.number().nonnegative(),
});

const requestSchema = z
  .object({
    answers: z.array(answerSchema).min(1, 'answers cannot be empty'),
    sessionMetadata: z.object({
      startTime: isoDateSchema,
      endTime: isoDateSchema,
      userAgent: z.string().optional(),
    }),
  })
  .superRefine((payload, ctx) => {
    const seen = new Set<number>();
    payload.answers.forEach((answer, index) => {
      if (seen.has(answer.questionId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['answers', index, 'questionId'],
          message: 'Duplicate questionId detected',
        });
      }
      seen.add(answer.questionId);
    });
  });

class BadRequestError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}

const IQ_MEAN = 100;
const IQ_STD_DEV = 15;
const MIN_IQ = 40;
const MAX_IQ = 160;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalCdf(z: number): number {
  // Abramowitz and Stegun approximation for the error function
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z * 0.5);
  const probability =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));

  return z > 0 ? 1 - probability : probability;
}

function calculateZScore(percentScore: number): number {
  const boundedPercent = clamp(percentScore, 0, 1);
  return (boundedPercent - 0.5) * 8;
}

function mapZScoreToIq(zScore: number): number {
  const iq = IQ_MEAN + zScore * IQ_STD_DEV;
  return clamp(iq, MIN_IQ, MAX_IQ);
}

function buildQuestionLookup(questions: RawQuestion[]): Map<number, RawQuestion> {
  return new Map(questions.map((question) => [question.id, question]));
}

function computeRecommendedTimes(
  questions: RawQuestion[],
  estimatedDurationMinutes: number
): Map<number, number> {
  const totalWeight = questions.reduce((sum, question) => sum + question.timeWeight, 0);
  const fallbackSeconds = 45;
  const baseSeconds =
    totalWeight > 0 && estimatedDurationMinutes > 0
      ? (estimatedDurationMinutes * 60) / totalWeight
      : fallbackSeconds;

  return new Map(
    questions.map((question) => [question.id, baseSeconds * question.timeWeight])
  );
}

function verifyAnswerTargets(
  answers: AnswerInput[],
  questionMap: Map<number, RawQuestion>
): void {
  for (const answer of answers) {
    const question = questionMap.get(answer.questionId);
    if (!question) {
      throw new BadRequestError(`Unknown questionId: ${answer.questionId}`);
    }
    const optionExists = question.options.some((option) => option.id === answer.optionId);
    if (!optionExists) {
      throw new BadRequestError(
        `Invalid optionId: ${answer.optionId} for question ${answer.questionId}`
      );
    }
  }
}

function computeScores(
  answers: AnswerInput[],
  questionMap: Map<number, RawQuestion>
): { rawScore: number; maxScore: number; correctByQuestion: Map<number, boolean> } {
  let rawScore = 0;
  let maxScore = 0;
  const correctByQuestion = new Map<number, boolean>();

  for (const question of questionMap.values()) {
    maxScore += question.points;
    const answer = answers.find((entry) => entry.questionId === question.id);
    if (!answer) {
      correctByQuestion.set(question.id, false);
      continue;
    }
    const selectedOption = question.options.find((option) => option.id === answer.optionId);
    const isCorrect = Boolean(selectedOption?.isCorrect);
    correctByQuestion.set(question.id, isCorrect);
    if (isCorrect) {
      rawScore += question.points;
    }
  }

  return { rawScore, maxScore, correctByQuestion };
}

function applyTimeWeighting(
  rawScore: number,
  answers: AnswerInput[],
  recommendedTimes: Map<number, number>
): { adjustedScore: number; malusCount: number } {
  let multiplier = 1;
  let malusCount = 0;

  for (const answer of answers) {
    const recommendedTime = recommendedTimes.get(answer.questionId);
    if (!recommendedTime || recommendedTime <= 0) {
      continue;
    }
    if (answer.timeSpent < recommendedTime * 0.5) {
      multiplier *= 0.98;
      malusCount += 1;
    }
  }

  return { adjustedScore: rawScore * multiplier, malusCount };
}

function buildCategoryBreakdown(
  questions: RawQuestion[],
  correctByQuestion: Map<number, boolean>
): Array<{ category: string; score: number; total: number; percentage: number }> {
  const categoryMap = new Map<string, { score: number; total: number }>();

  for (const question of questions) {
    const entry = categoryMap.get(question.category) ?? { score: 0, total: 0 };
    entry.total += 1;
    if (correctByQuestion.get(question.id)) {
      entry.score += 1;
    }
    categoryMap.set(question.category, entry);
  }

  return Array.from(categoryMap.entries()).map(([category, { score, total }]) => ({
    category,
    score,
    total,
    percentage: total > 0 ? Number(((score / total) * 100).toFixed(2)) : 0,
  }));
}

function buildMetadata(
  answers: AnswerInput[],
  totalQuestions: number
): { totalTimeSpent: number; avgTimePerQuestion: number; completionRate: number } {
  const totalTimeSpent = answers.reduce((sum, answer) => sum + answer.timeSpent, 0);
  const answeredCount = answers.length;
  const avgTimePerQuestion = answeredCount > 0 ? totalTimeSpent / answeredCount : 0;
  const completionRate =
    totalQuestions > 0 ? Number(((answeredCount / totalQuestions) * 100).toFixed(2)) : 0;

  return {
    totalTimeSpent: Number(totalTimeSpent.toFixed(2)),
    avgTimePerQuestion: Number(avgTimePerQuestion.toFixed(2)),
    completionRate,
  };
}

export async function POST(request: NextRequest): Promise<NextResponse<ScoreResponse>> {
  try {
    const parsedBody = requestSchema.parse(await request.json());
    const { answers, sessionMetadata } = parsedBody;

    // Load questions and build lookups
    const questionsData = loadRawQuestions();
    const questions = questionsData.questions;
    const questionMap = buildQuestionLookup(questions);

    // Validate that every answer points to a known question/option
    verifyAnswerTargets(answers, questionMap);

    // Compute base scores
    const { rawScore, maxScore, correctByQuestion } = computeScores(answers, questionMap);

    // Time-based weighting (light malus for too-quick answers)
    const recommendedTimes = computeRecommendedTimes(
      questions,
      questionsData.metadata.estimatedDuration
    );
    const { adjustedScore } = applyTimeWeighting(rawScore, answers, recommendedTimes);

    const percentScore = maxScore > 0 ? adjustedScore / maxScore : 0;
    const zScore = calculateZScore(percentScore);
    const iqScore = Number(mapZScoreToIq(zScore).toFixed(1));
    const percentile = Number((normalCdf(zScore) * 100).toFixed(2));

    const categoryBreakdown = buildCategoryBreakdown(questions, correctByQuestion);
    const metadata = buildMetadata(answers, questions.length);

    const response: ScoreResponse = {
      success: true,
      data: {
        iqScore,
        percentile,
        rawScore: Number(rawScore.toFixed(2)),
        maxScore,
        categoryBreakdown,
        metadata,
      },
      sessionId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    });
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request payload',
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    console.error('[API /score] Unexpected error:', error, {
      path: request.url,
      sessionMetadata: (() => {
        try {
          return JSON.stringify((error as Error)?.name);
        } catch {
          return 'unserializable';
        }
      })(),
    });

    return NextResponse.json(
      {
        success: false,
        error: 'Server error while computing score',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
