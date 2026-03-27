import { phoneticsService } from '@/services/phonetics.service';
import { successResponse, errorResponse, validateRequiredFields } from '@/lib/utils';

// GET - Get phonetic transcription info
export async function GET() {
  return successResponse({
    supportedSystems: ['roman', 'ipa'],
    description: 'Convert Urdu text to phonetic representations',
  });
}

// POST - Convert text to phonetic transcription
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const validationError = validateRequiredFields(body, ['text']);
    if (validationError) {
      return errorResponse(validationError);
    }

    const { text, system = 'roman', action = 'transcribe' } = body;

    // Validate system
    if (!['roman', 'ipa'].includes(system)) {
      return errorResponse('Invalid system. Must be "roman" or "ipa"');
    }

    if (action === 'transcribe') {
      // Transcribe text
      let result;
      if (system === 'ipa') {
        result = phoneticsService.toIPA(text);
      } else {
        result = phoneticsService.toRomanUrdu(text);
      }

      return successResponse({
        original: result.original,
        phonetic: result.phonetic,
        system: result.system,
      });
    }

    if (action === 'pronunciation') {
      // Get pronunciation guide
      const guide = phoneticsService.getPronunciationGuide(text);
      return successResponse({ guide });
    }

    if (action === 'compare') {
      // Compare two words
      const { word2 } = body;
      if (!word2) {
        return errorResponse('word2 is required for comparison');
      }
      const comparison = phoneticsService.comparePronunciation(text, word2);
      return successResponse({
        word1: text,
        word2,
        comparison,
      });
    }

    if (action === 'batch') {
      // Batch transcribe
      const { texts } = body;
      if (!Array.isArray(texts)) {
        return errorResponse('texts must be an array');
      }
      const results = phoneticsService.batchTranscribe(texts, system as 'roman' | 'ipa');
      return successResponse({ results, count: results.length });
    }

    return errorResponse('Invalid action. Must be "transcribe", "pronunciation", "compare", or "batch"');

  } catch (error) {
    console.error('Phonetics error:', error);
    return errorResponse('Failed to process phonetics request', 500);
  }
}
