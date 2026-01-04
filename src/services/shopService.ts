import { getDBConnection } from './database';
import { getCurrentLevel, addXP } from './gamificationService';

export interface ShopItem {
    id: string;
    name: string;
    description: string;
    cost: number;
    type: 'theme' | 'badge';
    value: string; // Hex color for theme, icon name for badge
    previewColor?: string;
}

export const SHOP_ITEMS: ShopItem[] = [
    // Themes
    { id: 'theme_ocean', name: 'Ocean Blue', description: 'A calming deep blue theme.', cost: 500, type: 'theme', value: '#0EA5E9', previewColor: '#0EA5E9' },
    { id: 'theme_forest', name: 'Forest Green', description: 'Inspired by nature.', cost: 600, type: 'theme', value: '#10B981', previewColor: '#10B981' },
    { id: 'theme_sunset', name: 'Sunset Orange', description: 'Warm and energetic.', cost: 600, type: 'theme', value: '#F97316', previewColor: '#F97316' },
    { id: 'theme_cyber', name: 'Cyberpunk', description: 'High contrast neon.', cost: 1000, type: 'theme', value: '#D946EF', previewColor: '#D946EF' },
    { id: 'theme_midnight', name: 'Midnight', description: 'Darker than dark.', cost: 1200, type: 'theme', value: '#0F172A', previewColor: '#0F172A' },

    // Badges
    { id: 'badge_star', name: 'Super Star', description: 'Shine bright!', cost: 300, type: 'badge', value: 'star', previewColor: '#EAB308' },
    { id: 'badge_heart', name: 'Health Guru', description: 'For fitness lovers.', cost: 400, type: 'badge', value: 'heart', previewColor: '#EF4444' },
    { id: 'badge_rocket', name: 'Rocketman', description: 'Productivity mostly.', cost: 800, type: 'badge', value: 'rocket', previewColor: '#8B5CF6' },
];

export const getUnlockedItems = async (): Promise<string[]> => {
    const db = await getDBConnection();
    const result = await db.getAllAsync<any>('SELECT item_id FROM user_unlocks');
    return result.map(r => r.item_id);
};

export const purchaseItem = async (itemId: string): Promise<{ success: boolean; message: string }> => {
    const db = await getDBConnection();
    const item = SHOP_ITEMS.find(i => i.id === itemId);

    if (!item) return { success: false, message: 'Item not found.' };

    const userStats = await getCurrentLevel();
    if (userStats.current_xp < item.cost) {
        return { success: false, message: `You need ${item.cost - userStats.current_xp} more XP.` };
    }

    try {
        // Deduct XP (This is a bit hacky, normally we'd have a separate 'coins' field, 
        // but for now we spend XP to keep it simple or we could add a 'coins' column.
        // Let's assume we SPEND XP, effectively lowering level progress? 
        // OR we can add 'coins' to user_stats. 
        // LET'S SIMPLIFY: We just track 'total_xp' and 'spent_xp', or just deduct current_xp.
        // Deducting current_xp might de-level the user, which is annoying.
        // BETTER: Let's assume XP is currency for now. We will deduct it.
        // Ideally we should have migrated to have 'coins', but let's stick to the plan.

        await db.runAsync('UPDATE user_stats SET current_xp = current_xp - ? WHERE id = 1', [item.cost]);

        await db.runAsync(
            'INSERT INTO user_unlocks (item_id, item_type) VALUES (?, ?)',
            [item.id, item.type]
        );

        return { success: true, message: `Purchased ${item.name}!` };
    } catch (error) {
        console.error('Purchase failed', error);
        return { success: false, message: 'Already owned or error occurred.' };
    }
};
