import { SentimentResult } from '@/types';
import { tokenizeUrdu } from '@/lib/urdu-helpers';

class NLPService {
  // Positive sentiment words in Urdu
  private positiveWords: Set<string>;
  // Negative sentiment words in Urdu
  private negativeWords: Set<string>;
  // Intensifiers
  private intensifiers: Set<string>;
  // Negation words
  private negationWords: Set<string>;

  constructor() {
    this.positiveWords = new Set([
      'اچھا', 'خوبصورت', 'پیار', 'محبت', 'خوش', 'خوشی', 'بہتر', 'بہترین',
      'عظیم', 'شاندار', 'پیارا', 'پیاری', 'مزہ', 'خوشگوار', 'شکریہ',
      'تعریف', 'کامیاب', 'فتح', 'فائدہ', 'دوست', 'دوستی', 'امید', 'خواب',
      'صحت', 'قابل', 'عزت', 'مبارک', 'نیک', 'صحیح', 'سچ', 'ایمانداری',
    ]);

    this.negativeWords = new Set([
      'برا', 'غصہ', 'نفرت', 'غم', 'دکھ', 'مشکل', 'پریشانی', 'مسئلہ',
      'خطرہ', 'ناکام', 'ناکامی', 'ہار', 'ڈر', 'خوف', 'بیمار', 'بیماری',
      'موت', 'غلط', 'جھوٹ', 'بدصورت', 'کمزور', 'غریب', 'تنہا', 'بےروزگار',
      'ظلم', 'جنگ', 'لڑائی', 'دشمن', 'غداری', 'ناامیدی', 'افسوس',
    ]);

    this.intensifiers = new Set([
      'بہت', 'انتہائی', 'بالکل', 'حقیقی', 'بےحد', 'نہایت', 'کافی',
    ]);

    this.negationWords = new Set([
      'نہیں', 'نہ', 'بغیر', 'کوئی', 'نکما', 'نا', 'ممنوع',
    ]);
  }

  analyzeSentiment(text: string): SentimentResult {
    const tokens = tokenizeUrdu(text);
    
    let positiveScore = 0;
    let negativeScore = 0;
    let multiplier = 1;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const nextToken = tokens[i + 1];

      // Check for intensifiers
      if (this.intensifiers.has(token)) {
        multiplier = 1.5;
        continue;
      }

      // Check for negation
      const isNegated = i > 0 && this.negationWords.has(tokens[i - 1]);
      const effectiveMultiplier = isNegated ? -multiplier : multiplier;

      if (this.positiveWords.has(token)) {
        positiveScore += 1 * Math.abs(effectiveMultiplier);
        if (isNegated) {
          // Negated positive becomes negative
          negativeScore += 0.5;
        }
      } else if (this.negativeWords.has(token)) {
        negativeScore += 1 * Math.abs(effectiveMultiplier);
        if (isNegated) {
          // Negated negative becomes positive
          positiveScore += 0.5;
        }
      }

      // Reset multiplier
      multiplier = 1;
    }

    // Calculate final score
    const totalScore = positiveScore + negativeScore;
    if (totalScore === 0) {
      return {
        score: 0,
        label: 'neutral',
        confidence: 1.0,
      };
    }

    const sentimentScore = (positiveScore - negativeScore) / totalScore;
    
    let label: 'positive' | 'negative' | 'neutral';
    if (sentimentScore > 0.1) {
      label = 'positive';
    } else if (sentimentScore < -0.1) {
      label = 'negative';
    } else {
      label = 'neutral';
    }

    const confidence = Math.min(Math.abs(sentimentScore) + 0.5, 0.95);

    return {
      score: sentimentScore,
      label,
      confidence,
    };
  }

  /**
   * Extract key phrases from text
   */
  extractKeyPhrases(text: string): string[] {
    const tokens = tokenizeUrdu(text);
    const phrases: string[] = [];
    
    // Look for noun phrases (simple heuristic: adjective + noun patterns)
    for (let i = 0; i < tokens.length - 1; i++) {
      const current = tokens[i];
      const next = tokens[i + 1];
      
      // Common patterns
      if (this.positiveWords.has(current) || this.negativeWords.has(current)) {
        phrases.push(`${current} ${next}`);
      }
    }
    
    return phrases;
  }

  /**
   * Simple tokenization with part-of-speech hints
   */
  tokenizeWithPOS(text: string): Array<{
    token: string;
    pos: 'noun' | 'verb' | 'adj' | 'adv' | 'unknown';
  }> {
    const tokens = tokenizeUrdu(text);
    
    return tokens.map(token => {
      let pos: 'noun' | 'verb' | 'adj' | 'adv' | 'unknown' = 'unknown';
      
      // Verb endings
      if (/تا$|تی$|تے$|نا$|نی$|نے$/.test(token)) {
        pos = 'verb';
      }
      // Adjective patterns
      else if (/ا$|ی$|ے$/.test(token) && token.length > 2) {
        pos = 'adj';
      }
      // Adverbs (intensifiers)
      else if (this.intensifiers.has(token)) {
        pos = 'adv';
      }
      // Known nouns (simplified)
      else if (token.length > 2) {
        pos = 'noun';
      }
      
      return { token, pos };
    });
  }

  /**
   * Detect named entities (simplified - looks for capitalized words in Roman Urdu or common names)
   */
  detectEntities(text: string): Array<{
    entity: string;
    type: 'person' | 'location' | 'organization' | 'unknown';
  }> {
    const entities: Array<{ entity: string; type: 'person' | 'location' | 'organization' | 'unknown' }> = [];
    
    // Common Pakistani/Indian names
    const commonNames = ['علی', 'حسن', 'حسین', 'محمد', 'احمد', 'فاطمہ', 'عائشہ', 'خدیجہ'];
    // Common locations
    const commonLocations = ['پاکستان', 'لاہور', 'کراچی', 'اسلام آباد', 'پنجاب', 'سندھ'];
    
    const tokens = tokenizeUrdu(text);
    
    for (const token of tokens) {
      if (commonNames.includes(token)) {
        entities.push({ entity: token, type: 'person' });
      } else if (commonLocations.includes(token)) {
        entities.push({ entity: token, type: 'location' });
      }
    }
    
    return entities;
  }

  /**
   * Language detection confidence
   */
  detectLanguageConfidence(text: string): {
    language: 'ur' | 'en' | 'ar' | 'unknown';
    confidence: number;
  } {
    let urduChars = 0;
    let arabicChars = 0;
    let englishChars = 0;
    let totalChars = 0;

    for (const char of text) {
      const code = char.charCodeAt(0);
      
      // Urdu/Arabic range
      if (code >= 0x0600 && code <= 0x06FF) {
        // Arabic-specific characters
        if (code >= 0x0660 && code <= 0x0669) {
          arabicChars++;
        } else {
          urduChars++;
        }
        totalChars++;
      }
      // Latin/English
      else if ((code >= 0x0041 && code <= 0x005A) || (code >= 0x0061 && code <= 0x007A)) {
        englishChars++;
        totalChars++;
      }
    }

    if (totalChars === 0) {
      return { language: 'unknown', confidence: 0 };
    }

    const urduScore = urduChars / totalChars;
    const arabicScore = arabicChars / totalChars;
    const englishScore = englishChars / totalChars;

    if (urduScore > 0.5) {
      return { language: 'ur', confidence: urduScore };
    } else if (arabicScore > 0.3 || (urduScore > 0 && arabicScore > 0.1)) {
      return { language: 'ar', confidence: arabicScore + urduScore };
    } else if (englishScore > 0.5) {
      return { language: 'en', confidence: englishScore };
    }

    return { language: 'unknown', confidence: 0 };
  }
}

export const nlpService = new NLPService();
