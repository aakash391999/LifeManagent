import { getDBConnection } from './database';
import { addXP } from './gamificationService';

export interface Habit {
    id: number;
    name: string;
    frequency: string;
    reminder_time?: string;
    color?: string;
    archived: boolean;
    streak?: number;
    completed_today?: boolean;
    category?: string;
    icon?: string;
}

export const createHabit = async (habit: Omit<Habit, 'id' | 'archived'>) => {
    const db = await getDBConnection();
    const result = await db.runAsync(
        'INSERT INTO habits (name, frequency, reminder_time, color, category, icon) VALUES (?, ?, ?, ?, ?, ?)',
        [habit.name, habit.frequency, habit.reminder_time || null, habit.color || '#4CAF50', habit.category || null, habit.icon || null]
    );
    return result.lastInsertRowId;
};

export const getHabits = async () => {
    const db = await getDBConnection();
    const today = new Date().toISOString().split('T')[0];

    // Get all active habits
    const habits = await db.getAllAsync<Habit>('SELECT * FROM habits WHERE archived = 0', []);

    // Enrich with streak and today's status (This is N+1, optimize later with JOIN if needed)
    // For MVP, simple queries are fine
    const enrichedHabits = await Promise.all(habits.map(async (h) => {
        // Check today
        const todayLog = await db.getFirstAsync('SELECT * FROM habit_logs WHERE habit_id = ? AND date = ?', [h.id, today]);

        // Calculate Streak
        // Fetch recent logs to check continuity
        const logs = await db.getAllAsync<{ date: string }>('SELECT date FROM habit_logs WHERE habit_id = ? ORDER BY date DESC LIMIT 365', [h.id]);

        let currentStreak = 0;
        const logDates = new Set(logs.map(l => l.date));

        // Start checking from today
        let checkDate = new Date();
        // Reset time part to ensure string comparison works
        checkDate.setHours(0, 0, 0, 0);

        // If not completed today, we can still have a streak if completed yesterday
        const todayStr = checkDate.toISOString().split('T')[0];
        if (!logDates.has(todayStr)) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        while (true) {
            const dateStr = checkDate.toISOString().split('T')[0];
            if (logDates.has(dateStr)) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        return {
            ...h,
            completed_today: !!todayLog,
            streak: currentStreak
        };
    }));

    return enrichedHabits;
};

export const toggleHabitCompletion = async (habitId: number, date: string) => {
    const db = await getDBConnection();
    // Check if exists
    const existing = await db.getFirstAsync('SELECT * FROM habit_logs WHERE habit_id = ? AND date = ?', [habitId, date]);

    if (existing) {
        await db.runAsync('DELETE FROM habit_logs WHERE habit_id = ? AND date = ?', [habitId, date]);
        return false; // Removed
    } else {
        await db.runAsync('INSERT INTO habit_logs (habit_id, date, status) VALUES (?, ?, ?)', [habitId, date, 'completed']);
        await addXP(20); // 20 XP per habit check-in
        return true; // Added
    }
};
