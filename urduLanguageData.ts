// Urdu Language Data Structures

// Example structure for Urdu language data

interface UrduLanguageData {
    id: number;
    text: string;
    translation: string;
    context?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Example usage
const exampleData: UrduLanguageData = {
    id: 1,
    text: 'السلام علیکم',
    translation: 'Peace be upon you',
    context: 'Common greeting',
    createdAt: new Date(),
    updatedAt: new Date(),
};
