const urduToRomanMap: Record<string, string> = {
  'ا': 'a', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ٹ': 't',
  'ث': 's', 'ج': 'j', 'چ': 'ch', 'ح': 'h', 'خ': 'kh',
  'د': 'd', 'ڈ': 'd', 'ذ': 'z', 'ر': 'r', 'ڑ': 'r',
  'ز': 'z', 'ژ': 'zh', 'س': 's', 'ش': 'sh', 'ص': 's',
  'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh',
  'ف': 'f', 'ق': 'q', 'ک': 'k', 'گ': 'g', 'ل': 'l',
  'م': 'm', 'ن': 'n', 'ں': 'n', 'و': 'w', 'ہ': 'h',
  'ھ': 'h', 'ی': 'y', 'ے': 'e', 'ئ': 'y', 'ء': "'",
  'آ': 'aa', 'ؤ': 'o', 'ۓ': 'e',
};

const compoundConsonants: Record<string, string> = {
  'ث': 's', 'ح': 'h', 'خ': 'kh', 'ذ': 'z', 'ش': 'sh',
  'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'ع': "'",
  'غ': 'gh', 'ق': 'q',
};

export function urduToRoman(urduText: string): string {
  let result = '';
  
  for (let i = 0; i < urduText.length; i++) {
    const char = urduText[i];
    
    if (char === ' ') {
      result += ' ';
      continue;
    }
    
    // Check for compound sounds
    if (i < urduText.length - 1) {
      const nextChar = urduText[i + 1];
      
      // Check for aspirated sounds
      if (nextChar === 'ھ' || nextChar === 'ہ') {
        const aspirated = char + 'h';
        if (['ک', 'پ', 'ت', 'ج', 'د', 'ب', 'گ'].includes(char)) {
          const mapping: Record<string, string> = {
            'ک': 'kh', 'پ': 'ph', 'ت': 'th', 'ج': 'jh',
            'د': 'dh', 'ب': 'bh', 'گ': 'gh'
          };
          result += mapping[char] || urduToRomanMap[char] || char;
          i++; // Skip the 'ھ'
          continue;
        }
      }
    }
    
    result += urduToRomanMap[char] || char;
  }
  
  return result;
}

export function isUrduCharacter(char: string): boolean {
  const code = char.charCodeAt(0);
  // Urdu Unicode range: U+0600 to U+06FF
  return code >= 0x0600 && code <= 0x06FF;
}

export function containsUrdu(text: string): boolean {
  return text.split('').some(isUrduCharacter);
}

export function tokenizeUrdu(text: string): string[] {
  // Simple tokenization - split by spaces and punctuation
  return text
    .replace(/[۔،!؟\?\.\,]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

export function normalizeUrdu(text: string): string {
  return text
    .replace(/\u064A/g, '\u06CC') // Replace Arabic yeh with Urdu yeh
    .replace(/\u0649/g, '\u06CC') // Replace Arabic alef maksura with Urdu yeh
    .replace(/\u0643/g, '\u06A9') // Replace Arabic kaf with Urdu kaf
    .trim();
}
