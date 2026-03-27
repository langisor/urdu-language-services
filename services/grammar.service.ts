import { GrammarRule } from '@/types';
import grammarData from '@/data/grammar-rules.json';

class GrammarService {
  private rules: Map<string, GrammarRule>;

  constructor() {
    this.rules = new Map();
    this.loadData();
  }

  private loadData() {
    const { rules } = grammarData as { rules: GrammarRule[] };
    rules.forEach((rule) => {
      this.rules.set(rule.id, rule);
    });
  }

  getAllRules(): GrammarRule[] {
    return Array.from(this.rules.values());
  }

  getRuleById(id: string): GrammarRule | null {
    return this.rules.get(id) || null;
  }

  getRulesByCategory(category: GrammarRule['category']): GrammarRule[] {
    return this.getAllRules().filter(rule => rule.category === category);
  }

  getRulesByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): GrammarRule[] {
    return this.getAllRules().filter(rule => rule.difficulty === difficulty);
  }

  searchRules(query: string): GrammarRule[] {
    const normalizedQuery = query.toLowerCase().trim();
    return this.getAllRules().filter(rule =>
      rule.pattern.toLowerCase().includes(normalizedQuery) ||
      rule.description.toLowerCase().includes(normalizedQuery) ||
      rule.examples.some(ex => ex.toLowerCase().includes(normalizedQuery))
    );
  }

  getCategories(): string[] {
    const categories = new Set<string>();
    this.getAllRules().forEach(rule => categories.add(rule.category));
    return Array.from(categories);
  }

  /**
   * Basic grammar check - checks for common patterns
   * Returns array of found issues with suggestions
   */
  checkGrammar(text: string): Array<{
    issue: string;
    position: number;
    suggestion: string;
    severity: 'info' | 'warning' | 'error';
  }> {
    const issues: Array<{
      issue: string;
      position: number;
      suggestion: string;
      severity: 'info' | 'warning' | 'error';
    }> = [];

    // Check for common Urdu grammar patterns
    
    // 1. Check for sentence ending with appropriate punctuation
    if (!text.match(/[۔!؟\?\.]$/)) {
      issues.push({
        issue: 'Sentence should end with proper punctuation (۔ or ! or ؟)',
        position: text.length,
        suggestion: text + '۔',
        severity: 'warning',
      });
    }

    // 2. Check for common word order issues (simplified)
    // Look for English SVO patterns that might need correction
    const commonPatterns = [
      { pattern: /میں\s+ہوں\s+(.+?)\s+(پڑھتا|پڑھتی|کھاتا|کھاتی|جاتا|جاتی)/, msg: 'Possible word order issue' },
    ];

    commonPatterns.forEach(({ pattern, msg }) => {
      const match = text.match(pattern);
      if (match) {
        issues.push({
          issue: msg,
          position: match.index || 0,
          suggestion: 'Check if verb should be at the end (SOV order)',
          severity: 'info',
        });
      }
    });

    // 3. Check for gender agreement (simplified heuristic)
    const masculineSubjects = ['لڑکا', 'مرد', 'دوست'];
    const feminineSubjects = ['لڑکی', 'عورت', 'دوستی'];
    const masculineVerbs = ['پڑھتا', 'کھاتا', 'جاتا', 'ہوتا'];
    const feminineVerbs = ['پڑھتی', 'کھاتی', 'جاتی', 'ہوتی'];

    const words = text.split(/\s+/);
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      
      // Check if masculine subject followed by feminine verb
      if (masculineSubjects.some(s => word.includes(s))) {
        // Look ahead for verb
        for (let j = i + 1; j < Math.min(i + 5, words.length); j++) {
          if (feminineVerbs.some(v => words[j].includes(v))) {
            issues.push({
              issue: 'Possible gender agreement error',
              position: text.indexOf(words[j]),
              suggestion: `Use masculine verb form instead of ${words[j]}`,
              severity: 'warning',
            });
          }
        }
      }
      
      // Check if feminine subject followed by masculine verb
      if (feminineSubjects.some(s => word.includes(s))) {
        for (let j = i + 1; j < Math.min(i + 5, words.length); j++) {
          if (masculineVerbs.some(v => words[j].includes(v))) {
            issues.push({
              issue: 'Possible gender agreement error',
              position: text.indexOf(words[j]),
              suggestion: `Use feminine verb form instead of ${words[j]}`,
              severity: 'warning',
            });
          }
        }
      }
    }

    return issues;
  }

  /**
   * Analyze sentence structure
   */
  analyzeStructure(text: string): {
    words: string[];
    possibleSubjects: string[];
    possibleVerbs: string[];
    possibleObjects: string[];
  } {
    const words = text.split(/\s+/).filter(w => w.length > 0);
    
    // Common Urdu verb endings
    const verbEndings = ['تا', 'تی', 'تے', 'ا', 'ی', 'ے', 'نا', 'نی', 'نے'];
    const subjectMarkers = ['نے', 'کا', 'کی', 'کے'];
    
    const possibleVerbs = words.filter(w => 
      verbEndings.some(ending => w.endsWith(ending))
    );
    
    const possibleSubjects = words.filter(w => 
      subjectMarkers.some(marker => w.includes(marker)) ||
      ['میں', 'تم', 'آپ', 'وہ', 'یہ', 'وہ'].includes(w)
    );
    
    const possibleObjects = words.filter(w => 
      !possibleVerbs.includes(w) && !possibleSubjects.includes(w)
    );

    return {
      words,
      possibleSubjects,
      possibleVerbs,
      possibleObjects,
    };
  }
}

export const grammarService = new GrammarService();
