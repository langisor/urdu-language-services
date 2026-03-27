import { PhoneticResult } from '@/types';
import { urduToRoman } from '@/lib/urdu-helpers';

class PhoneticsService {
  /**
   * Convert Urdu text to Roman Urdu (phonetic/romanized)
   */
  toRomanUrdu(text: string): PhoneticResult {
    const phonetic = urduToRoman(text);
    
    return {
      original: text,
      phonetic,
      system: 'roman',
    };
  }

  /**
   * Simple IPA approximation for Urdu sounds
   * This is a basic implementation - a full IPA conversion would require
   * more complex phonetic rules
   */
  toIPA(text: string): PhoneticResult {
    const words = text.split(/\s+/);
    const ipaWords: string[] = [];

    for (const word of words) {
      let ipa = this.wordToIPA(word);
      ipaWords.push(ipa);
    }

    return {
      original: text,
      phonetic: ipaWords.join(' '),
      system: 'ipa',
    };
  }

  private wordToIPA(word: string): string {
    // Basic Urdu to IPA mapping
    const ipaMap: Record<string, string> = {
      'ا': 'aː',
      'آ': 'aː',
      'ب': 'b',
      'پ': 'pʰ',
      'ت': 'tʰ',
      'ٹ': 'ʈ',
      'ث': 's',
      'ج': 'dʒ',
      'چ': 'tʃʰ',
      'ح': 'h',
      'خ': 'x',
      'د': 'dʰ',
      'ڈ': 'ɖ',
      'ذ': 'z',
      'ر': 'r',
      'ڑ': 'ɽ',
      'ز': 'z',
      'ژ': 'ʒ',
      'س': 's',
      'ش': 'ʃ',
      'ص': 's',
      'ض': 'z',
      'ط': 't',
      'ظ': 'z',
      'ع': 'ʔ',
      'غ': 'ɣ',
      'ف': 'f',
      'ق': 'q',
      'ک': 'kʰ',
      'گ': 'ɡ',
      'ل': 'l',
      'م': 'm',
      'ن': 'n',
      'ں': '◌̃',
      'و': 'ʋ',
      'ہ': 'h',
      'ھ': 'ʰ',
      'ی': 'j',
      'ے': 'eː',
      'ئ': 'ʔ',
      'ء': 'ʔ',
    };

    let result = '';
    for (const char of word) {
      result += ipaMap[char] || char;
    }

    return result;
  }

  /**
   * Get pronunciation guide for a word
   */
  getPronunciationGuide(word: string): {
    word: string;
    syllables: string[];
    stress: number;
    audioHint: string;
  } {
    // Simple syllable counting based on vowel patterns
    const vowels = /[اآویے]/g;
    const vowelMatches = word.match(vowels) || [];
    
    // Rough syllable split
    const syllables: string[] = [];
    let currentSyllable = '';
    let vowelCount = 0;

    for (let i = 0; i < word.length; i++) {
      const char = word[i];
      currentSyllable += char;
      
      if (vowels.test(char)) {
        vowelCount++;
        if (vowelCount % 2 === 0 || i === word.length - 1) {
          syllables.push(currentSyllable);
          currentSyllable = '';
        }
      }
    }
    
    if (currentSyllable) {
      syllables.push(currentSyllable);
    }

    return {
      word,
      syllables: syllables.length > 0 ? syllables : [word],
      stress: syllables.length > 2 ? 1 : 0, // Simplified stress rule
      audioHint: this.generateAudioHint(word),
    };
  }

  private generateAudioHint(word: string): string {
    // Generate a simple pronunciation hint in English
    const roman = urduToRoman(word);
    
    const commonHints: Record<string, string> = {
      'salaam': 'suh-LAHM',
      'shukriya': 'shook-REE-yah',
      'paani': 'PAH-nee',
      'dost': 'dohst',
      'ghar': 'ghar',
      'khush': 'khush',
      'kitaab': 'kee-TAHB',
      'waqt': 'wahkt',
      'samajhna': 'suh-MUJH-nah',
      'mohabbat': 'moh-HUB-but',
    };

    return commonHints[roman.toLowerCase()] || roman;
  }

  /**
   * Compare pronunciation of two words
   */
  comparePronunciation(word1: string, word2: string): {
    similarity: number;
    similarSounds: string[];
    differences: string[];
  } {
    const roman1 = urduToRoman(word1).toLowerCase();
    const roman2 = urduToRoman(word2).toLowerCase();

    // Simple similarity based on shared substrings
    let sharedChars = 0;
    const minLength = Math.min(roman1.length, roman2.length);
    
    for (let i = 0; i < minLength; i++) {
      if (roman1[i] === roman2[i]) {
        sharedChars++;
      }
    }

    const similarity = sharedChars / Math.max(roman1.length, roman2.length);

    // Find similar sounds
    const similarSounds: string[] = [];
    const differences: string[] = [];

    const sounds1 = new Set(roman1.split(''));
    const sounds2 = new Set(roman2.split(''));

    sounds1.forEach(sound => {
      if (sounds2.has(sound)) {
        similarSounds.push(sound);
      } else {
        differences.push(`${sound} (in word 1)`);
      }
    });

    sounds2.forEach(sound => {
      if (!sounds1.has(sound)) {
        differences.push(`${sound} (in word 2)`);
      }
    });

    return {
      similarity,
      similarSounds,
      differences,
    };
  }

  /**
   * Batch transcribe multiple texts
   */
  batchTranscribe(texts: string[], system: 'ipa' | 'roman' = 'roman'): PhoneticResult[] {
    return texts.map(text => {
      if (system === 'ipa') {
        return this.toIPA(text);
      }
      return this.toRomanUrdu(text);
    });
  }
}

export const phoneticsService = new PhoneticsService();
