import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, Animated, StatusBar, LayoutAnimation, Platform, UIManager } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { getCategories, createCategory, Category } from '../../services/taskService';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PRESET_COLORS = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#06B6D4'];

export const TaskCategoriesScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [categories, setCategories] = useState<Category[]>([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
    const [showAdd, setShowAdd] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        loadData();
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();
    }, []);

    const loadData = async () => {
        const data = await getCategories();
        setCategories(data);
    };

    const toggleAdd = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setShowAdd(!showAdd);
    };

    const handleCreate = async () => {
        if (!newCategoryName.trim()) return;
        await createCategory(newCategoryName.trim(), selectedColor);
        setNewCategoryName('');
        setShowAdd(false);
        loadData();
    };

    const renderCategoryItem = ({ item }: { item: Category }) => (
        <GlassCard intensity={isDark ? 10 : 25} style={styles.card}>
            <View style={[styles.colorStrip, { backgroundColor: item.color }]} />
            <View style={styles.cardContent}>
                <Typography weight="700" size="m">{item.name}</Typography>
                <Typography size="xs" color={theme.textSecondary} style={{ marginTop: 2 }}>
                    {t('taskCategories.taskCount')}
                </Typography>
            </View>
            <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Icon name="ellipsis-vertical" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
        </GlassCard>
    );

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" />

            <LinearGradient
                colors={[theme.primary, theme.secondary]}
                style={styles.headerGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
                        <Icon name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Typography weight="800" size="xl" color="#FFFFFF">{t('taskCategories.title')}</Typography>
                    <TouchableOpacity onPress={toggleAdd} style={styles.headerButton}>
                        <Icon name={showAdd ? 'close' : 'add'} size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.headerInfo}>
                    <Typography color="#FFFFFF" opacity={0.8} weight="600">
                        {categories.length} {t('taskCategories.total')}
                    </Typography>
                </View>
            </LinearGradient>

            <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <FlatList
                    data={categories}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderCategoryItem}
                    contentContainerStyle={styles.list}
                    ListHeaderComponent={
                        showAdd ? (
                            <GlassCard intensity={isDark ? 15 : 40} style={styles.addCard}>
                                <Typography weight="800" size="s" color={theme.textSecondary} style={styles.label}>
                                    {t('taskCategories.newName')}
                                </Typography>
                                <TextInput
                                    style={[styles.input, { color: theme.text, backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}
                                    placeholder={t('taskCategories.placeholder')}
                                    placeholderTextColor={theme.textSecondary + '60'}
                                    value={newCategoryName}
                                    onChangeText={setNewCategoryName}
                                    autoFocus
                                />

                                <Typography weight="800" size="s" color={theme.textSecondary} style={[styles.label, { marginTop: 16 }]}>
                                    {t('taskCategories.selectColor')}
                                </Typography>
                                <View style={styles.colorRow}>
                                    {PRESET_COLORS.map(color => (
                                        <TouchableOpacity
                                            key={color}
                                            onPress={() => setSelectedColor(color)}
                                            style={[
                                                styles.colorCircle,
                                                { backgroundColor: color },
                                                selectedColor === color && { transform: [{ scale: 1.2 }], borderWidth: 2, borderColor: '#FFFFFF' }
                                            ]}
                                        />
                                    ))}
                                </View>

                                <PremiumButton
                                    title={t('common.add')}
                                    onPress={handleCreate}
                                    disabled={!newCategoryName.trim()}
                                    style={{ marginTop: 24 }}
                                />
                            </GlassCard>
                        ) : null
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Icon name="layers-outline" size={64} color={theme.textSecondary} opacity={0.2} />
                            <Typography color={theme.textSecondary} opacity={0.6} style={{ marginTop: 16 }}>
                                {t('taskCategories.empty')}
                            </Typography>
                        </View>
                    }
                />
            </Animated.View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerGradient: {
        paddingTop: 50,
        paddingBottom: 24,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
    },
    headerButton: {
        width: 44, height: 44, borderRadius: 22,
        justifyContent: 'center', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)'
    },
    headerInfo: { marginTop: 12, paddingHorizontal: SPACING.xl, alignItems: 'center' },
    list: { padding: SPACING.l, paddingTop: 20 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: BORDER_RADIUS.xl,
        marginBottom: 12,
        overflow: 'hidden',
    },
    colorStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
    cardContent: { flex: 1, marginLeft: 12 },
    addCard: { padding: 20, borderRadius: BORDER_RADIUS.xl, marginBottom: 24 },
    label: { marginBottom: 10, marginLeft: 4, letterSpacing: 0.5 },
    input: {
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
    },
    colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
    colorCircle: { width: 32, height: 32, borderRadius: 16 },
    emptyState: { marginTop: 80, alignItems: 'center' },
});
