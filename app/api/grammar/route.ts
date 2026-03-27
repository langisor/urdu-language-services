import { grammarService } from '@/services/grammar.service';
import { successResponse, errorResponse, validateRequiredFields } from '@/lib/utils';

// GET - Get grammar rules
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const category = searchParams.get('category') as 'syntax' | 'morphology' | 'agreement' | 'tense' | 'case' | null;
    const difficulty = searchParams.get('difficulty') as 'beginner' | 'intermediate' | 'advanced' | null;
    const query = searchParams.get('q');
    const id = searchParams.get('id');

    // Get single rule by ID
    if (id) {
      const rule = grammarService.getRuleById(id);
      if (!rule) {
        return errorResponse('Grammar rule not found', 404);
      }
      return successResponse({ rule });
    }

    // Search rules
    if (query) {
      const results = grammarService.searchRules(query);
      return successResponse({
        query,
        rules: results,
        count: results.length,
      });
    }

    // Filter by category
    if (category) {
      const rules = grammarService.getRulesByCategory(category);
      return successResponse({
        filter: { category },
        rules,
        count: rules.length,
      });
    }

    // Filter by difficulty
    if (difficulty) {
      const rules = grammarService.getRulesByDifficulty(difficulty);
      return successResponse({
        filter: { difficulty },
        rules,
        count: rules.length,
      });
    }

    // Get all rules with categories
    const rules = grammarService.getAllRules();
    const categories = grammarService.getCategories();

    return successResponse({ rules, categories });

  } catch (error) {
    console.error('Grammar error:', error);
    return errorResponse('Failed to process grammar request', 500);
  }
}

// POST - Check grammar or analyze sentence structure
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const { text, action = 'check' } = body;

    if (!text) {
      return errorResponse('Text is required');
    }

    if (action === 'check') {
      // Check grammar issues
      const issues = grammarService.checkGrammar(text);
      return successResponse({
        text,
        issues,
        issueCount: issues.length,
        hasIssues: issues.length > 0,
      });
    }

    if (action === 'analyze') {
      // Analyze sentence structure
      const structure = grammarService.analyzeStructure(text);
      return successResponse({
        text,
        structure,
      });
    }

    return errorResponse('Invalid action. Must be "check" or "analyze"');

  } catch (error) {
    console.error('Grammar check error:', error);
    return errorResponse('Failed to check grammar', 500);
  }
}
