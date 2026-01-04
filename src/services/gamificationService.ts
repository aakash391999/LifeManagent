import { getDBConnection } from './database';

interface UserStats {
    level: number;
    current_xp: number;
    total_xp: number;
    current_streak: number;
    next_level_xp: number;
}

const XP_PER_LEVEL_BASE = 100;

export const getUserStats = async (): Promise<UserStats> => {
    const db = await getDBConnection();
    let stats = await db.getAllAsync<any>('SELECT * FROM user_stats LIMIT 1');

    if (!stats || stats.length === 0) {
        // Initialize if empty
        await db.runAsync(`
            INSERT INTO user_stats (level, current_xp, total_xp, current_streak, last_activity_date)
            VALUES (1, 0, 0, 0, ?)
        `, [new Date().toISOString()]);
        stats = await db.getAllAsync<any>('SELECT * FROM user_stats LIMIT 1');
    }

    const start = stats[0];
    const nextLevelXp = calculateNextLevelXp(start.level);

    return {
        level: start.level,
        current_xp: start.current_xp,
        total_xp: start.total_xp,
        current_streak: start.current_streak,
        next_level_xp: nextLevelXp
    };
};

export const addXP = async (amount: number): Promise<{ newLevel: number, leveledUp: boolean }> => {
    const db = await getDBConnection();
    const currentStats = await getUserStats();

    let { level, current_xp, total_xp } = currentStats;
    let leveledUp = false;

    current_xp += amount;
    total_xp += amount;

    // Check for level up
    let requiredXp = calculateNextLevelXp(level);
    while (current_xp >= requiredXp) {
        current_xp -= requiredXp;
        level++;
        leveledUp = true;
        requiredXp = calculateNextLevelXp(level);
    }

    await db.runAsync(`
        UPDATE user_stats 
        SET level = ?, current_xp = ?, total_xp = ?, last_activity_date = ?
    `, [level, current_xp, total_xp, new Date().toISOString()]);

    return { newLevel: level, leveledUp };
};

const calculateNextLevelXp = (level: number) => {
    return level * XP_PER_LEVEL_BASE;
};
