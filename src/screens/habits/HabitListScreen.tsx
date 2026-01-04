import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Animated,
    StatusBar,
    Dimensions,
    ScrollView,
    Platform
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { getHabits, toggleHabitCompletion, Habit } from '../../services/habitService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = height * 0.35;
const HABIT_ITEM_HEIGHT = 160;

const getStreakIcon = (streak: number) => {
    if (streak >= 30) return 'flame';
    if (streak >= 14) return 'rocket';
    if (streak >= 7) return 'star';
    return 'trending-up';
};

const getCategoryColor = (category: string = 'default') => {
    const colors: { [key: string]: string } = {
        morning: '#F59E0B',
        evening: '#8B5CF6',
        health: '#10B981',
        work: '#3B82F6',
        default: '#4F46E5'
    };
    return colors[category?.toLowerCase()] || colors.default;
};

const HabitItem = ({ item, index, navigation, handleToggle }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const habitColor = item.color || theme.primary;
    const cardAnimation = useRef(new Animated.Value(0)).current;
    const checkboxScale = useRef(new Animated.Value(item.completed_today ? 1.1 : 1)).current;

    useEffect(() => {
        Animated.spring(cardAnimation, {
            toValue: 1,
            delay: index * 50,
            useNativeDriver: true,
            friction: 8,
            tension: 40
        }).start();

        Animated.spring(checkboxScale, {
            toValue: item.completed_today ? 1.1 : 1,
            useNativeDriver: true,
            friction: 8,
            tension: 40
        }).start();
    }, [item.completed_today]);

    const streakIcon = getStreakIcon(item.streak);
    const categoryColor = getCategoryColor(item.category);

    return (
        <Animated.View
            style={{
                opacity: cardAnimation,
                transform: [
                    {
                        translateY: cardAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [30, 0]
                        })
                    }
                ]
            }}
        >
            <TouchableOpacity
                activeOpacity={0.9}
                style={styles.habitTouchable}
                onPress={() => { Haptics.selectionAsync(); navigation.navigate('HabitDetail', { habit: item }); }}
            >
                <GlassCard
                    intensity={isDark ? 10 : 30}
                    style={[
                        styles.habitCard,
                        {
                            borderLeftWidth: 6,
                            borderLeftColor: habitColor,
                        }
                    ]}
                >
                    <View style={styles.habitIconWrapper}>
                        <LinearGradient
                            colors={[habitColor, `${habitColor}DD`]}
                            style={styles.habitIconContainer}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon
                                name={(item.icon || 'checkbox-outline') as any}
                                size={22}
                                color="#FFFFFF"
                            />
                        </LinearGradient>
                    </View>

                    <View style={styles.habitContent}>
                        <View style={styles.habitHeader}>
                            <Typography
                                weight="700"
                                size="m"
                                color={theme.text}
                                style={[
                                    styles.habitName,
                                    item.completed_today && {
                                        textDecorationLine: 'line-through',
                                        opacity: 0.6,
                                    }
                                ]}
                                numberOfLines={1}
                            >
                                {item.name}
                            </Typography>
                        </View>

                        <View style={styles.tagsContainer}>
                            {item.category && (
                                <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '15' }]}>
                                    <Icon name="pricetag-outline" size={12} color={categoryColor} style={{ marginRight: 4 }} />
                                    <Typography size="xs" weight="800" style={{ color: categoryColor }}>
                                        {item.category}
                                    </Typography>
                                </View>
                            )}

                            <View style={[styles.streakContainer, { backgroundColor: habitColor + '10' }]}>
                                <Icon name={streakIcon as any} size={14} color={habitColor} />
                                <Typography size="xs" weight="800" style={{ color: habitColor, marginLeft: 4 }}>
                                    {item.streak} {t('habitList.days')}
                                </Typography>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={styles.checkboxWrapper}
                        onPress={() => handleToggle(item)}
                        activeOpacity={0.8}
                    >
                        <Animated.View style={{ transform: [{ scale: checkboxScale }] }}>
                            {item.completed_today ? (
                                <LinearGradient
                                    colors={[habitColor, `${habitColor}EE`]}
                                    style={styles.completedCheckbox}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name="checkmark" size={18} color="#FFFFFF" />
                                </LinearGradient>
                            ) : (
                                <View style={[styles.pendingCheckbox, { borderColor: habitColor + '40', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}>
                                    <View style={[styles.innerDot, { backgroundColor: habitColor + '20' }]} />
                                </View>
                            )}
                        </Animated.View>
                    </TouchableOpacity>
                </GlassCard>
            </TouchableOpacity>
        </Animated.View>
    );
};

export const HabitListScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [habits, setHabits] = useState<Habit[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [activeCategory, setActiveCategory] = useState<string>('all');

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const scrollY = useRef(new Animated.Value(0)).current;

    const headerTranslateY = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [0, -40],
        extrapolate: 'clamp'
    });

    const categories = [
        { id: 'all', label: t('habitList.allHabits'), icon: 'apps-outline' },
        { id: 'morning', label: t('habitList.morning'), icon: 'sunny-outline' },
        { id: 'evening', label: t('habitList.evening'), icon: 'moon-outline' },
        { id: 'health', label: t('habitList.health'), icon: 'medkit-outline' },
        { id: 'work', label: t('habitList.work'), icon: 'briefcase-outline' },
    ];

    const loadData = async () => {
        setRefreshing(true);
        try {
            const data = await getHabits();
            setHabits(data);

            // Animate progress
            const rate = calculateRate(data);
            Animated.timing(progressAnim, {
                toValue: rate / 100,
                duration: 1000,
                useNativeDriver: false
            }).start();
        } catch (err) {
            console.error(err);
        }
        setRefreshing(false);
    };

    const calculateRate = (data: Habit[]) => {
        if (data.length === 0) return 0;
        const completed = data.filter(h => h.completed_today).length;
        return Math.round((completed / data.length) * 100);
    };

    useFocusEffect(
        React.useCallback(() => {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }).start();
            loadData();
        }, [])
    );

    const handleToggle = async (habit: Habit) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        const today = new Date().toISOString().split('T')[0];
        await toggleHabitCompletion(habit.id, today);
        loadData();
    };

    const completionRate = calculateRate(habits);
    const completedCount = habits.filter(h => h.completed_today).length;
    const totalCount = habits.length;

    const filteredHabits = activeCategory === 'all'
        ? habits
        : habits.filter(h => h.category?.toLowerCase() === activeCategory);

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor="transparent" translucent />

            {/* Premium Header */}
            <Animated.View
                style={[
                    styles.headerBackground,
                    {
                        transform: [{ translateY: headerTranslateY }],
                        height: HEADER_HEIGHT
                    }
                ]}
            >
                <LinearGradient
                    colors={[theme.primary, theme.primaryLight || theme.primary]}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.floatingCircles}>
                        <View style={[styles.circle, styles.circle1]} />
                        <View style={[styles.circle, styles.circle2]} />
                    </View>

                    <View style={styles.headerContent}>
                        <View style={styles.topNav}>
                            <TouchableOpacity
                                onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}
                                style={styles.navButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.navButtonGradient}
                                >
                                    <Icon name="arrow-back" size={22} color={theme.onPrimary} />
                                </LinearGradient>
                            </TouchableOpacity>
                            <Typography weight="800" size="l" color={theme.onPrimary} style={styles.headerTitle}>
                                {t('habitList.title')}
                            </Typography>
                            <TouchableOpacity
                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); navigation.navigate('HabitStats'); }}
                                style={styles.navButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.navButtonGradient}
                                >
                                    <Icon name="stats-chart-outline" size={22} color={theme.onPrimary} />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        {/* Stats Card */}
                        <Animated.View style={[styles.statsCard, { opacity: fadeAnim }]}>
                            <GlassCard intensity={20} style={styles.statsCardContent}>
                                <View style={styles.statsMain}>
                                    <View>
                                        <Typography size="s" color={theme.onPrimary} opacity={0.8} weight="700">
                                            {t('habitList.completion')}
                                        </Typography>
                                        <View style={styles.rateDisplay}>
                                            <Typography size="xxxl" color={theme.onPrimary} weight="800">
                                                {completionRate}%
                                            </Typography>
                                            <View style={styles.progressTrack}>
                                                <Animated.View
                                                    style={[
                                                        styles.progressFill,
                                                        {
                                                            width: progressAnim.interpolate({
                                                                inputRange: [0, 1],
                                                                outputRange: ['0%', '100%']
                                                            }),
                                                            backgroundColor: theme.onPrimary
                                                        }
                                                    ]}
                                                />
                                            </View>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.miniStatsGrid}>
                                    <View style={styles.miniStatItem}>
                                        <Icon name="checkmark-circle-outline" size={18} color={theme.onPrimary} opacity={0.7} />
                                        <View style={{ marginLeft: 8 }}>
                                            <Typography size="l" weight="800" color={theme.onPrimary}>{completedCount}/{totalCount}</Typography>
                                            <Typography size="xs" color={theme.onPrimary} opacity={0.6} weight="600">{t('habitList.completed')}</Typography>
                                        </View>
                                    </View>
                                    <View style={styles.vDivider} />
                                    <View style={styles.miniStatItem}>
                                        <Icon name="flame-outline" size={18} color={theme.onPrimary} opacity={0.7} />
                                        <View style={{ marginLeft: 8 }}>
                                            <Typography size="l" weight="800" color={theme.onPrimary}>{habits.reduce((s, h) => s + (h.streak || 0), 0)}</Typography>
                                            <Typography size="xs" color={theme.onPrimary} opacity={0.6} weight="600">{t('habitList.streaks')}</Typography>
                                        </View>
                                    </View>
                                </View>
                            </GlassCard>
                        </Animated.View>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* Main Content */}
            <Animated.FlatList
                data={filteredHabits}
                renderItem={({ item, index }) => (
                    <HabitItem
                        item={item}
                        index={index}
                        navigation={navigation}
                        handleToggle={handleToggle}
                    />
                )}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={[
                    styles.listContainer,
                    filteredHabits.length === 0 && { minHeight: height * 0.5 }
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={loadData}
                        tintColor="#4F46E5"
                    />
                }
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        {/* Categories Horizontal Scroll */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.categoryScroll}
                        >
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    style={[
                                        styles.categoryTab,
                                        activeCategory === cat.id && { backgroundColor: theme.primary }
                                    ]}
                                    onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setActiveCategory(cat.id); }}
                                >
                                    <Icon
                                        name={cat.icon as any}
                                        size={16}
                                        color={activeCategory === cat.id ? '#FFFFFF' : theme.textSecondary}
                                    />
                                    <Typography
                                        size="s"
                                        weight="600"
                                        color={activeCategory === cat.id ? '#FFFFFF' : theme.textSecondary}
                                        style={{ marginLeft: 8 }}
                                    >
                                        {cat.label}
                                    </Typography>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={styles.actionRow}>
                            <Typography weight="800" size="xl" color={theme.text}>
                                {t('habitList.yourHabits')}
                            </Typography>
                            <TouchableOpacity
                                style={styles.addHabitButton}
                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); navigation.navigate('CreateHabit'); }}
                            >
                                <LinearGradient
                                    colors={['#EF4444', '#F59E0B']}
                                    style={styles.addHabitGradient}
                                >
                                    <Icon name="add" size={20} color="#FFFFFF" />
                                    <Typography weight="700" size="s" color="#FFFFFF" style={{ marginLeft: 6 }}>
                                        {t('habitList.newHabit')}
                                    </Typography>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconBox}>
                            <Icon name="repeat-outline" size={48} color="#4F46E5" />
                        </View>
                        <Typography weight="800" size="xl" color={theme.text} style={{ marginTop: 24 }}>
                            {t('habitList.empty.title')}
                        </Typography>
                        <Typography weight="500" size="m" color={theme.textSecondary} align="center" style={{ marginTop: 12, paddingHorizontal: 40 }}>
                            {t('habitList.empty.subtitle')}
                        </Typography>
                        <PremiumButton
                            title={t('habitList.empty.action')}
                            onPress={() => navigation.navigate('CreateHabit')}
                            style={{ marginTop: 32 }}
                        />
                    </View>
                }
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    headerGradient: {
        flex: 1,
    },
    floatingCircles: {
        ...StyleSheet.absoluteFillObject,
    },
    circle: {
        position: 'absolute',
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    circle1: {
        width: 150,
        height: 150,
        top: -30,
        right: -50,
    },
    circle2: {
        width: 100,
        height: 100,
        bottom: 30,
        left: -20,
    },
    headerContent: {
        flex: 1,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: SPACING.l,
        paddingBottom: 20,
    },
    topNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    navButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
    },
    navButtonGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    statsCard: {
        marginTop: 'auto',
        borderRadius: 24,
        overflow: 'hidden',
    },
    statsCardContent: {
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    statsMain: {
        marginBottom: 24,
    },
    rateDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        marginTop: 4,
    },
    progressTrack: {
        flex: 1,
        height: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 4,
    },
    miniStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    miniStatItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    vDivider: {
        width: 1,
        height: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginHorizontal: 16,
    },
    listContainer: {
        paddingTop: HEADER_HEIGHT + 20,
        paddingHorizontal: SPACING.l,
        paddingBottom: 100,
    },
    listHeader: {
        marginBottom: 24,
    },
    categoryScroll: {
        paddingBottom: 20,
        gap: 12,
    },
    categoryTab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: 'rgba(150, 150, 150, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.1)',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    addHabitButton: {
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    addHabitGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    habitTouchable: {
        marginBottom: 16,
    },
    habitCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.1)',
    },
    habitIconWrapper: {
        marginRight: 16,
    },
    habitIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    habitContent: {
        flex: 1,
    },
    habitHeader: {
        marginBottom: 4,
    },
    habitName: {
        marginBottom: 8,
    },
    tagsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    categoryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    streakContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    checkboxWrapper: {
        marginLeft: 12,
    },
    completedCheckbox: {
        width: 32,
        height: 32,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pendingCheckbox: {
        width: 32,
        height: 32,
        borderRadius: 12,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    innerDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyIconBox: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
    },
});