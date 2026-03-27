export interface Definition {
  language: 'en' | 'ar';
  meaning: string;
}

export interface Example {
  urdu: string;
  transliteration: string;
  translation: string;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  transliteration: string;
  definitions: Definition[];
  partOfSpeech: string;
  examples: Example[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
}

export interface GrammarRule {
  id: string;
  pattern: string;
  description: string;
  examples: string[];
  category: 'syntax' | 'morphology' | 'agreement' | 'tense' | 'case';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface TranslationEntry {
  id: string;
  sourceText: string;
  sourceLanguage: 'ur' | 'en' | 'ar';
  targetLanguage: 'ur' | 'en' | 'ar';
  translatedText: string;
  context?: string;
}

export interface SentimentResult {
  score: number;
  label: 'positive' | 'negative' | 'neutral';
  confidence: number;
}

export interface PhoneticResult {
  original: string;
  phonetic: string;
  system: 'ipa' | 'roman';
}

export interface UserProgress {
  userId: string;
  wordsLearned: string[];
  exercisesCompleted: number;
  streak: number;
  lastActivity: Date;
}

export interface VocabularyList {
  id: string;
  name: string;
  description: string;
  wordIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Exercise {
  id: string;
  type: 'translation' | 'fill-in-blank' | 'matching' | 'pronunciation';
  question: string;
  options?: string[];
  correctAnswer: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}
