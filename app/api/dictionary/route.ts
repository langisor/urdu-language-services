import { dictionaryService } from '@/services/dictionary.service';
import { successResponse, errorResponse, validateRequiredFields, notFoundResponse } from '@/lib/utils';

// GET - Search or get all dictionary entries
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const query = searchParams.get('q');
    const word = searchParams.get('word');
    const id = searchParams.get('id');
    const partOfSpeech = searchParams.get('pos');
    const difficulty = searchParams.get('difficulty') as 'beginner' | 'intermediate' | 'advanced' | null;
    const tags = searchParams.get('tags');

    // Get single entry by ID
    if (id) {
      const entry = dictionaryService.getEntryById(id);
      if (!entry) {
        return notFoundResponse('Dictionary entry');
      }
      return successResponse({ entry });
    }

    // Lookup specific word
    if (word) {
      const entry = dictionaryService.lookup(word);
      if (!entry) {
        return notFoundResponse(`Word "${word}"`);
      }
      return successResponse({ entry });
    }

    // Search with query
    if (query) {
      const results = dictionaryService.search(query);
      return successResponse({
        query,
        results,
        count: results.length,
      });
    }

    // Filter by part of speech
    if (partOfSpeech) {
      const results = dictionaryService.getByPartOfSpeech(partOfSpeech);
      return successResponse({
        filter: { partOfSpeech },
        results,
        count: results.length,
      });
    }

    // Filter by difficulty
    if (difficulty) {
      const results = dictionaryService.getByDifficulty(difficulty);
      return successResponse({
        filter: { difficulty },
        results,
        count: results.length,
      });
    }

    // Filter by tags
    if (tags) {
      const tagList = tags.split(',').map(t => t.trim());
      const results = dictionaryService.getByTags(tagList);
      return successResponse({
        filter: { tags: tagList },
        results,
        count: results.length,
      });
    }

    // Get all entries
    const entries = dictionaryService.getAllEntries();
    
    // Also return metadata
    const metadata = {
      partsOfSpeech: dictionaryService.getPartsOfSpeech(),
      allTags: dictionaryService.getAllTags(),
      totalEntries: entries.length,
    };

    return successResponse({ entries, metadata });

  } catch (error) {
    console.error('Dictionary error:', error);
    return errorResponse('Failed to process dictionary request', 500);
  }
}

// POST - Add new word
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const validationError = validateRequiredFields(body, ['word', 'transliteration', 'definitions', 'partOfSpeech']);
    if (validationError) {
      return errorResponse(validationError);
    }

    const newEntry = dictionaryService.addEntry(body);

    return successResponse({ entry: newEntry }, 'Dictionary entry added successfully');

  } catch (error) {
    console.error('Dictionary add error:', error);
    return errorResponse('Failed to add dictionary entry', 500);
  }
}
