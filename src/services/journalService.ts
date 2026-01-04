import { getDBConnection } from './database';

export interface MoodEntry {
    id: number;
    date: string;
    rating: number; // 1-5
    tags: string[]; // JSON array
    note?: string;
}

export const addMoodEntry = async (entry: Omit<MoodEntry, 'id'>) => {
    const db = await getDBConnection();
    const tagsJson = JSON.stringify(entry.tags || []);
    const result = await db.runAsync(
        'INSERT INTO mood_entries (date, rating, tags, note) VALUES (?, ?, ?, ?)',
        [entry.date, entry.rating, tagsJson, entry.note || '']
    );
    return result.lastInsertRowId;
};

export const getMoodEntries = async (limit: number = 7) => {
    const db = await getDBConnection();
    const entries = await db.getAllAsync<any>(
        `SELECT * FROM mood_entries ORDER BY date DESC LIMIT ?`,
        [limit]
    );
    return entries.map(e => ({
        ...e,
        tags: e.tags ? JSON.parse(e.tags) : []
    })) as MoodEntry[];
};

export const getTodayMood = async () => {
    const db = await getDBConnection();
    const today = new Date().toISOString().split('T')[0];
    const entry = await db.getFirstAsync<any>(
        'SELECT * FROM mood_entries WHERE date = ?',
        [today]
    );
    if (!entry) return null;
    return {
        ...entry,
        tags: entry.tags ? JSON.parse(entry.tags) : []
    } as MoodEntry;
};
