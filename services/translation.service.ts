import { TranslationEntry } from '@/types';
import translationData from '@/data/sample-translations.json';

class TranslationService {
  private translations: Map<string, TranslationEntry>;

  constructor() {
    this.translations = new Map();
    this.loadData();
  }

  private loadData() {
    const { translations } = translationData as { translations: TranslationEntry[] };
    translations.forEach((trans) => {
      this.translations.set(trans.id, trans);
    });
  }

  translate(
    text: string,
    sourceLanguage: 'ur' | 'en' | 'ar',
    targetLanguage: 'ur' | 'en' | 'ar'
  ): { translatedText: string; confidence: number } | null {
    // First, try exact match from sample data
    const exactMatch = this.findExactMatch(text, sourceLanguage, targetLanguage);
    if (exactMatch) {
      return { translatedText: exactMatch.translatedText, confidence: 1.0 };
    }

    // Simulate translation for demo purposes
    return this.mockTranslate(text, sourceLanguage, targetLanguage);
  }

  private findExactMatch(
    text: string,
    sourceLang: string,
    targetLang: string
  ): TranslationEntry | null {
    for (const trans of this.translations.values()) {
      if (trans.sourceText.toLowerCase() === text.toLowerCase() &&
          trans.sourceLanguage === sourceLang &&
          trans.targetLanguage === targetLang) {
        return trans;
      }
    }
    return null;
  }

  private mockTranslate(
    text: string,
    sourceLang: 'ur' | 'en' | 'ar',
    targetLang: 'ur' | 'en' | 'ar'
  ): { translatedText: string; confidence: number } | null {
    // Simple mock translations for demo
    const commonPhrases: Record<string, Record<string, string>> = {
      'en': {
        'hello': 'السلام علیکم',
        'thank you': 'شکریہ',
        'good morning': 'صبح بخیر',
        'good night': 'شب بخیر',
        'how are you': 'آپ کیسے ہیں',
        'my name is': 'میرا نام ہے',
        'i love you': 'میں تم سے پیار کرتا ہوں',
        'welcome': 'خوش آمدید',
        'goodbye': 'خدا حافظ',
        'yes': 'جی ہاں',
        'no': 'نہیں',
        'please': 'براہ کرم',
        'sorry': 'معاف کیجیے',
        'water': 'پانی',
        'food': 'کھانا',
      },
      'ur': {
        'السلام علیکم': 'hello',
        'شکریہ': 'thank you',
        'صبح بخیر': 'good morning',
        'شب بخیر': 'good night',
        'آپ کیسے ہیں': 'how are you',
        'میرا نام ہے': 'my name is',
        'میں تم سے پیار کرتا ہوں': 'i love you',
        'خوش آمدید': 'welcome',
        'خدا حافظ': 'goodbye',
        'جی ہاں': 'yes',
        'نہیں': 'no',
        'براہ کرم': 'please',
        'معاف کیجیے': 'sorry',
        'پانی': 'water',
        'کھانا': 'food',
      },
    };

    const lowerText = text.toLowerCase().trim();
    
    // Check for exact match in common phrases
    if (commonPhrases[sourceLang] && commonPhrases[sourceLang][lowerText]) {
      return {
        translatedText: commonPhrases[sourceLang][lowerText],
        confidence: 0.9,
      };
    }

    // Word-by-word translation attempt for known words
    const words = lowerText.split(/\s+/);
    const translatedWords: string[] = [];
    let knownWords = 0;

    for (const word of words) {
      const translated = commonPhrases[sourceLang]?.[word];
      if (translated) {
        translatedWords.push(translated);
        knownWords++;
      } else {
        // Keep original if unknown
        translatedWords.push(`[${word}]`);
      }
    }

    if (knownWords > 0) {
      return {
        translatedText: translatedWords.join(' '),
        confidence: knownWords / words.length,
      };
    }

    // Return a simulated translation for any input
    return {
      translatedText: `[${targetLang === 'ur' ? 'اردو ترجمہ' : targetLang === 'ar' ? 'الترجمة العربية' : 'English translation'}]: ${text}`,
      confidence: 0.3,
    };
  }

  detectLanguage(text: string): 'ur' | 'en' | 'ar' {
    // Simple heuristic detection
    const urduRange = /[\u0600-\u06FF]/;
    const arabicSpecific = /[\u0660-\u0669]/; // Arabic numerals
    
    if (urduRange.test(text)) {
      // Check if it's more likely Arabic vs Urdu
      // This is simplified - in production you'd use a proper library
      return 'ur';
    }
    
    // Default to English
    return 'en';
  }

  getSupportedLanguages(): Array<{ code: string; name: string; nativeName: string }> {
    return [
      { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
      { code: 'en', name: 'English', nativeName: 'English' },
      { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
    ];
  }

  batchTranslate(
    texts: string[],
    sourceLanguage: 'ur' | 'en' | 'ar',
    targetLanguage: 'ur' | 'en' | 'ar'
  ): Array<{ sourceText: string; translatedText: string; confidence: number }> {
    return texts.map(text => {
      const result = this.translate(text, sourceLanguage, targetLanguage);
      return {
        sourceText: text,
        translatedText: result?.translatedText || text,
        confidence: result?.confidence || 0,
      };
    });
  }
}

export const translationService = new TranslationService();
