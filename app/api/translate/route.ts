import { translationService } from '@/services/translation.service';
import { successResponse, errorResponse, validateRequiredFields } from '@/lib/utils';

// GET - Get supported languages
export async function GET() {
  const languages = translationService.getSupportedLanguages();
  return successResponse({ languages });
}

// POST - Translate text
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const validationError = validateRequiredFields(body, ['text', 'targetLanguage']);
    if (validationError) {
      return errorResponse(validationError);
    }

    const { text, sourceLanguage, targetLanguage } = body;

    // Validate language codes
    const validLanguages = ['ur', 'en', 'ar'];
    if (!validLanguages.includes(targetLanguage)) {
      return errorResponse(`Invalid targetLanguage. Must be one of: ${validLanguages.join(', ')}`);
    }

    if (sourceLanguage && !validLanguages.includes(sourceLanguage)) {
      return errorResponse(`Invalid sourceLanguage. Must be one of: ${validLanguages.join(', ')}`);
    }

    // Auto-detect if source not provided
    const detectedSource = sourceLanguage || translationService.detectLanguage(text);

    // Can't translate to same language
    if (detectedSource === targetLanguage) {
      return successResponse({
        sourceText: text,
        translatedText: text,
        sourceLanguage: detectedSource,
        targetLanguage,
        confidence: 1.0,
        detected: !sourceLanguage,
      }, 'Source and target languages are the same');
    }

    const result = translationService.translate(
      text,
      detectedSource as 'ur' | 'en' | 'ar',
      targetLanguage as 'ur' | 'en' | 'ar'
    );

    if (!result) {
      return errorResponse('Translation failed', 500);
    }

    return successResponse({
      sourceText: text,
      translatedText: result.translatedText,
      sourceLanguage: detectedSource,
      targetLanguage,
      confidence: result.confidence,
      detected: !sourceLanguage,
    });

  } catch (error) {
    console.error('Translation error:', error);
    return errorResponse('Failed to process translation request', 500);
  }
}
