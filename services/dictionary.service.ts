import { DictionaryEntry } from '@/types';
import dictionaryData from '@/data/dictionary.json';

class DictionaryService {
  private entries: Map<string, DictionaryEntry>;

  constructor() {
    this.entries = new Map();
    this.loadData();
  }

  private loadData() {
    const { entries } = dictionaryData as { entries: DictionaryEntry[] };
    entries.forEach((entry) => {
      this.entries.set(entry.id, entry);
      // Also index by word for quick lookup
      this.entries.set(`word:${entry.word}`, entry);
      this.entries.set(`trans:${entry.transliteration.toLowerCase()}`, entry);
    });
  }

  getAllEntries(): DictionaryEntry[] {
    const uniqueEntries = new Set<DictionaryEntry>();
    this.entries.forEach((entry, key) => {
      if (!key.includes(':')) {
        uniqueEntries.add(entry);
      }
    });
    return Array.from(uniqueEntries);
  }

  getEntryById(id: string): DictionaryEntry | null {
    return this.entries.get(id) || null;
  }

  lookup(word: string): DictionaryEntry | null {
    const normalized = word.trim();
    
    // Try exact match by word
    const byWord = this.entries.get(`word:${normalized}`);
    if (byWord) return byWord;

    // Try transliteration match
    const byTrans = this.entries.get(`trans:${normalized.toLowerCase()}`);
    if (byTrans) return byTrans;

    // Case-insensitive search through all entries
    for (const entry of this.getAllEntries()) {
      if (entry.word === normalized || 
          entry.transliteration.toLowerCase() === normalized.toLowerCase()) {
        return entry;
      }
    }

    return null;
  }

  search(query: string): DictionaryEntry[] {
    const normalizedQuery = query.toLowerCase().trim();
    const results: DictionaryEntry[] = [];

    for (const entry of this.getAllEntries()) {
      // Search in word, transliteration, definitions
      const matches = 
        entry.word.includes(normalizedQuery) ||
        entry.transliteration.toLowerCase().includes(normalizedQuery) ||
        entry.definitions.some(def => 
          def.meaning.toLowerCase().includes(normalizedQuery)
        ) ||
        entry.tags.some(tag => 
          tag.toLowerCase().includes(normalizedQuery)
        );

      if (matches) {
        results.push(entry);
      }
    }

    return results;
  }

  getByPartOfSpeech(pos: string): DictionaryEntry[] {
    return this.getAllEntries().filter(
      entry => entry.partOfSpeech.toLowerCase() === pos.toLowerCase()
    );
  }

  getByDifficulty(level: 'beginner' | 'intermediate' | 'advanced'): DictionaryEntry[] {
    return this.getAllEntries().filter(
      entry => entry.difficulty === level
    );
  }

  getByTags(tags: string[]): DictionaryEntry[] {
    return this.getAllEntries().filter(
      entry => tags.some(tag => entry.tags.includes(tag.toLowerCase()))
    );
  }

  addEntry(entry: Omit<DictionaryEntry, 'id'>): DictionaryEntry {
    const id = `word-${Date.now()}`;
    const newEntry: DictionaryEntry = { ...entry, id };
    this.entries.set(id, newEntry);
    this.entries.set(`word:${newEntry.word}`, newEntry);
    this.entries.set(`trans:${newEntry.transliteration.toLowerCase()}`, newEntry);
    return newEntry;
  }

  getPartsOfSpeech(): string[] {
    const posSet = new Set<string>();
    this.getAllEntries().forEach(entry => posSet.add(entry.partOfSpeech));
    return Array.from(posSet);
  }

  getAllTags(): string[] {
    const tagSet = new Set<string>();
    this.getAllEntries().forEach(entry => {
      entry.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }
}

export const dictionaryService = new DictionaryService();
