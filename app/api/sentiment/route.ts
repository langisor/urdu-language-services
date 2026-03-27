import { nlpService } from '@/services/nlp.service';
import { successResponse, errorResponse, validateRequiredFields } from '@/lib/utils';

// GET - Get sentiment analysis info
export async function GET() {
  return successResponse({
    description: 'Sentiment analysis for Urdu, English, and Arabic text',
    labels: ['positive', 'negative', 'neutral'],
    features: ['sentiment', 'keyPhrases', 'entities', 'languageDetection'],
  });
}

// POST - Analyze sentiment
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const validationError = validateRequiredFields(body, ['text']);
    if (validationError) {
      return errorResponse(validationError);
    }

    const { text, features = ['sentiment'] } = body;

    const result: Record<string, unknown> = {
      text,
      textLength: text.length,
    };

    // Sentiment analysis
    if (features.includes('sentiment') || features.includes('all')) {
      const sentiment = nlpService.analyzeSentiment(text);
      result.sentiment = sentiment;
    }

    // Key phrases extraction
    if (features.includes('keyPhrases') || features.includes('all')) {
      const keyPhrases = nlpService.extractKeyPhrases(text);
      result.keyPhrases = keyPhrases;
    }

    // Tokenization with POS
    if (features.includes('pos') || features.includes('all')) {
      const pos = nlpService.tokenizeWithPOS(text);
      result.tokens = pos;
    }

    // Named entity detection
    if (features.includes('entities') || features.includes('all')) {
      const entities = nlpService.detectEntities(text);
      result.entities = entities;
    }

    // Language detection
    if (features.includes('language') || features.includes('all')) {
      const language = nlpService.detectLanguageConfidence(text);
      result.language = language;
    }

    return successResponse(result);

  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return errorResponse('Failed to analyze sentiment', 500);
  }
}
