import { z } from 'zod';

// Translation schemas
export const translateRequestSchema = z.object({
  text: z.string().min(1, 'Text is required'),
  sourceLanguage: z.enum(['ur', 'en', 'ar']).optional(),
  targetLanguage: z.enum(['ur', 'en', 'ar']),
});

// Dictionary schemas
export const dictionaryLookupSchema = z.object({
  word: z.string().min(1, 'Word is required'),
});

export const dictionaryAddSchema = z.object({
  word: z.string().min(1, 'Word is required'),
  transliteration: z.string().min(1, 'Transliteration is required'),
  definitions: z.array(z.object({
    language: z.enum(['en', 'ar']),
    meaning: z.string(),
  })).min(1, 'At least one definition is required'),
  partOfSpeech: z.string().min(1, 'Part of speech is required'),
  examples: z.array(z.object({
    urdu: z.string(),
    transliteration: z.string(),
    translation: z.string(),
  })).default([]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  tags: z.array(z.string()).default([]),
});

// Grammar schemas
export const grammarCheckSchema = z.object({
  text: z.string().min(1, 'Text is required'),
  action: z.enum(['check', 'analyze']).default('check'),
});

// Phonetics schemas
export const phoneticsRequestSchema = z.object({
  text: z.string().min(1, 'Text is required'),
  system: z.enum(['roman', 'ipa']).default('roman'),
  action: z.enum(['transcribe', 'pronunciation', 'compare', 'batch']).default('transcribe'),
  word2: z.string().optional(),
  texts: z.array(z.string()).optional(),
});

// Sentiment schemas
export const sentimentRequestSchema = z.object({
  text: z.string().min(1, 'Text is required'),
  features: z.array(z.enum(['sentiment', 'keyPhrases', 'entities', 'pos', 'language', 'all'])).default(['sentiment']),
});

// Common response schemas
export const apiSuccessResponseSchema = <T extends z.ZodType>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    message: z.string().nullable(),
    timestamp: z.string(),
  });

export const apiErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  timestamp: z.string(),
});
