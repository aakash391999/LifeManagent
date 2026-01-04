import { getDBConnection } from './database';

export interface Insight {
    type: 'spending' | 'mood' | 'productivity' | 'general';
    message: string;
    icon: string;
    color: string;
}

export const generateDailyInsight = async (): Promise<Insight | null> => {
    const db = await getDBConnection();

    // 1. Weekend Spending Check
    try {
        const spending = await db.getAllAsync<{ day: string, total: number }>(`
            SELECT 
                CASE CAST(strftime('%w', date) AS INTEGER) 
                    WHEN 0 THEN 'Weekend' 
                    WHEN 6 THEN 'Weekend' 
                    ELSE 'Weekday' 
                END as day_type,
                AVG(amount) as total
            FROM expenses
            GROUP BY day_type
        `);

        const weekend = spending.find(s => s.day === 'Weekend')?.total || 0;
        const weekday = spending.find(s => s.day === 'Weekday')?.total || 0;

        if (weekend > weekday * 1.2) {
            return {
                type: 'spending',
                message: `You spend ${Math.round((weekend / weekday - 1) * 100)}% more on weekends!`,
                icon: 'card',
                color: '#EF4444' // Red
            };
        }
    } catch (e) {
        // Ignore errors if not enough data
    }

    // 2. Mood & Productivity Correlation (Placeholder Logic)
    // Real logic would be: Join tasks completed on days where mood > 3 vs < 3

    // 3. Fallback: Generic Motivation
    const motivations = [
        "Small steps every day lead to big results.",
        "Track your habits to build consistency.",
        "Review your expenses to save more.",
        "A cluttered space equals a cluttered mind."
    ];

    return {
        type: 'general',
        message: motivations[Math.floor(Math.random() * motivations.length)],
        icon: 'bulb',
        color: '#F59E0B' // Amber
    };
};
