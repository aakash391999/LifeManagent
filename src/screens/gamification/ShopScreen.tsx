import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { Icon } from '../../components/ui/Icon';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { SHOP_ITEMS, ShopItem, getUnlockedItems, purchaseItem } from '../../services/shopService';
import { getUserStats } from '../../services/gamificationService';

export default function ShopScreen({ navigation }: any) {
    const { theme, isDark, setAccentColor } = useTheme();
    const { t } = useTranslation();
    const [stats, setStats] = useState({ current_xp: 0 });
    const [unlockedItems, setUnlockedItems] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const loadData = async () => {
        const s = await getUserStats();
        const unlocked = await getUnlockedItems();
        setStats(s);
        setUnlockedItems(unlocked);
    };

    useEffect(() => {
        loadData();
    }, []);

    const handlePurchase = async (item: ShopItem) => {
        if (unlockedItems.includes(item.id)) {
            // Already owned, apply it
            if (item.type === 'theme') {
                setAccentColor(item.value);
                Alert.alert('Applied', `${item.name} theme applied!`);
            }
            return;
        }

        Alert.alert(
            'Confirm Purchase',
            `Buy ${item.name} for ${item.cost} XP?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Buy',
                    onPress: async () => {
                        setLoading(true);
                        const result = await purchaseItem(item.id);
                        setLoading(false);

                        if (result.success) {
                            await loadData(); // Refresh XP and unlocks
                            Alert.alert('Success', result.message);
                        } else {
                            Alert.alert('Failed', result.message);
                        }
                    }
                }
            ]
        );
    };

    const renderItem = (item: ShopItem) => {
        const isUnlocked = unlockedItems.includes(item.id);
        const canAfford = stats.current_xp >= item.cost;

        return (
            <TouchableOpacity
                key={item.id}
                style={[styles.itemCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                onPress={() => handlePurchase(item)}
                disabled={loading}
            >
                <View style={[styles.previewBox, { backgroundColor: item.previewColor || theme.primary }]}>
                    {item.type === 'badge' && <Icon name={item.value as any} size={32} color="#FFF" />}
                    {item.type === 'theme' && <View style={styles.colorCircle} />}
                </View>

                <View style={styles.itemInfo}>
                    <Typography weight="700" size="m">{item.name}</Typography>
                    <Typography size="xs" color={theme.textSecondary} numberOfLines={2}>{item.description}</Typography>

                    <View style={styles.costRow}>
                        {isUnlocked ? (
                            <View style={styles.ownedBadge}>
                                <Icon name="checkmark-circle" size={14} color="#10B981" />
                                <Typography size="xs" color="#10B981" weight="700" style={{ marginLeft: 4 }}>OWNED</Typography>
                            </View>
                        ) : (
                            <View style={styles.costBadge}>
                                <Typography
                                    size="s"
                                    weight="700"
                                    color={canAfford ? theme.primary : theme.textSecondary}
                                >
                                    {item.cost} XP
                                </Typography>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <ScreenWrapper>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Icon name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <Typography weight="700" size="xl">XP Shop</Typography>
                <View style={styles.xpBalance}>
                    <Typography weight="700" color={theme.primary}>{stats.current_xp} XP</Typography>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Typography size="l" weight="800" style={styles.sectionTitle}>Themes</Typography>
                <View style={styles.grid}>
                    {SHOP_ITEMS.filter(i => i.type === 'theme').map(renderItem)}
                </View>

                <Typography size="l" weight="800" style={styles.sectionTitle}>Badges</Typography>
                <View style={styles.grid}>
                    {SHOP_ITEMS.filter(i => i.type === 'badge').map(renderItem)}
                </View>
            </ScrollView>
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.l,
    },
    backButton: { padding: 4 },
    xpBalance: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 12,
    },
    content: { padding: SPACING.l, paddingBottom: 40 },
    sectionTitle: { marginTop: 12, marginBottom: 16 },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    itemCard: {
        width: '48%',
        borderRadius: BORDER_RADIUS.m,
        overflow: 'hidden',
        borderWidth: 1,
        marginBottom: 8,
    },
    previewBox: {
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
    },
    colorCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.4)',
        borderWidth: 2,
        borderColor: '#FFF'
    },
    itemInfo: {
        padding: 12,
    },
    costRow: {
        marginTop: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    ownedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    costBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
});
