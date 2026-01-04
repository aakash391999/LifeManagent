import React, { useRef, useEffect, useState, useCallback } from 'react';
import { resetDatabaseConnection } from '../../services/database';
import { View, StyleSheet, ScrollView, TouchableOpacity, Animated, Dimensions, StatusBar, Platform, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../../components/ui/Icon';
import { useTranslation } from 'react-i18next';
import { getTasks } from '../../services/taskService';
import { getHabits } from '../../services/habitService';
import { getExpenses } from '../../services/expenseService';
import { getUserStats } from '../../services/gamificationService';
import { useFocusEffect } from '@react-navigation/native';
import { SPACING } from '../../constants/theme';

const { width, height } = Dimensions.get('window');
const STAT_CARD_WIDTH = (width - SPACING.l * 2 - 20) / 3;

export const HomeDashboardScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const { userData } = useAuth();

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const scrollY = useRef(new Animated.Value(0)).current;
    const headerScale = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.95],
        extrapolate: 'clamp'
    });

    const [statsValues, setStatsValues] = useState({
        tasks: '0',
        habits: '0/0',
        spent: '$0'
    });
    const [userLevel, setUserLevel] = useState({ level: 1, current_xp: 0, next_level_xp: 100, current_streak: 0 });

    const [insight, setInsight] = useState<{ message: string, icon: string, color: string } | null>(null);

    const loadDashboardData = async (retryCount = 0) => {
        try {
            const today = new Date().toISOString().split('T')[0];
            const tasks = await getTasks('today');
            const habits = await getHabits();
            const completedHabits = habits.filter(h => h.completed_today).length;
            const totalHabits = habits.length;
            const expenses = await getExpenses(today);
            const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);

            const levelStats = await getUserStats();
            setUserLevel(levelStats);

            setStatsValues({
                tasks: tasks.length.toString(),
                habits: `${completedHabits}/${totalHabits}`,
                spent: `$${totalSpent.toFixed(0)}`
            });

            // Load Insight
            const { generateDailyInsight } = require('../../services/analyticsService');
            const newInsight = await generateDailyInsight();
            setInsight(newInsight);


        } catch (e: any) {
            console.error("Failed to load dashboard data", e);

            // Retry logic for NPE in NativeDatabase.prepareAsync
            if (retryCount < 1 && e?.message && (e.message.includes('NativeDatabase.prepareAsync') || e.message.includes('NullPointerException'))) {
                console.log('Attempting to reset database connection and retry...');
                try {
                    await resetDatabaseConnection();
                    // Wait a moment for connection to clear
                    setTimeout(() => loadDashboardData(retryCount + 1), 500);
                } catch (resetError) {
                    console.error('Failed to reset database', resetError);
                }
            }
        }
    };

    const InsightWidget = () => {
        if (!insight) return null;
        return (
            <Animated.View style={[styles.insightCard, { opacity: fadeAnim, backgroundColor: theme.card }]}>
                <LinearGradient
                    colors={[insight.color + '10', insight.color + '05']}
                    style={styles.insightGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                >
                    <View style={[styles.insightIconBox, { backgroundColor: insight.color + '20' }]}>
                        <Icon name={insight.icon as any} size={20} color={insight.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Typography size="xs" weight="700" color={insight.color} style={{ marginBottom: 2 }}>INSIGHT</Typography>
                        <Typography size="s" color={theme.text} weight="500">{insight.message}</Typography>
                    </View>
                </LinearGradient>
            </Animated.View>
        );
    };

    useFocusEffect(
        useCallback(() => {
            loadDashboardData();
        }, [])
    );

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 800,
                easing: Easing.out(Easing.back(1.2)),
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 1,
                duration: 900,
                easing: Easing.out(Easing.elastic(1)),
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const stats = [
        {
            label: t('dashboard.stats.tasks'),
            value: statsValues.tasks,
            icon: 'checkbox',
            colors: ['#10B981', '#059669'] as [string, string],
            gradient: ['rgba(16, 185, 129, 0.1)', 'rgba(5, 150, 105, 0.05)'] as [string, string],
            iconGradient: ['#10B981', '#34D399'] as [string, string]
        },
        {
            label: t('dashboard.stats.habits'),
            value: statsValues.habits,
            icon: 'repeat',
            colors: ['#3B82F6', '#2563EB'] as [string, string],
            gradient: ['rgba(59, 130, 246, 0.1)', 'rgba(37, 99, 235, 0.05)'] as [string, string],
            iconGradient: ['#3B82F6', '#60A5FA'] as [string, string]
        },
        {
            label: t('dashboard.stats.spent'),
            value: statsValues.spent,
            icon: 'wallet',
            colors: ['#EF4444', '#DC2626'] as [string, string],
            gradient: ['rgba(239, 68, 68, 0.1)', 'rgba(220, 38, 38, 0.05)'] as [string, string],
            iconGradient: ['#EF4444', '#F87171'] as [string, string]
        },
    ];

    const quickActions = [
        { title: t('dashboard.actions.add_task'), icon: 'add-circle', color: '#10B981', screen: 'Tasks', params: { screen: 'AddTask' } },
        { title: t('dashboard.actions.log_expense'), icon: 'cash', color: '#8B5CF6', screen: 'Expenses', params: { screen: 'AddExpense' } },
        { title: t('dashboard.actions.new_goal'), icon: 'flag', color: '#F59E0B', screen: 'Goals', params: { screen: 'AddGoal' } },
        { title: t('dashboard.actions.mood'), icon: 'heart', color: '#EC4899', screen: 'Notes', params: { screen: 'DailyReflection' } },
        { title: t('dashboard.actions.scan'), icon: 'scan', color: '#3B82F6', screen: 'Documents', params: { screen: 'DocumentList' } },
    ];

    const modules = [
        { title: t('dashboard.modules.health.title'), icon: 'medkit', colors: ['#2DD4BF', '#0D9488'] as [string, string], screen: 'Health' },
        { title: t('dashboard.modules.goals.title'), icon: 'flag', colors: ['#A78BFA', '#7C3AED'] as [string, string], screen: 'Goals', route: { screen: 'GoalsList' } },
        { title: t('study.title'), icon: 'school', colors: ['#60A5FA', '#2563EB'] as [string, string], screen: 'Study' },
        { title: t('dashboard.modules.planner.title'), icon: 'calendar', colors: ['#FB923C', '#EA580C'] as [string, string], screen: 'Planner' },
    ];

    const features = [
        { title: t('dashboard.modules.notes.title'), icon: 'document-text', colors: ['#FACC15', '#EAB308'] as [string, string], screen: 'Notes' },
        { title: t('dashboard.modules.files.title'), icon: 'folder-open', colors: ['#94A3B8', '#475569'] as [string, string], screen: 'Documents' },
    ];

    const getTimeGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return t('common.greetings.morning');
        if (hour < 18) return t('common.greetings.afternoon');
        return t('common.greetings.evening');
    };

    const getGreetingIcon = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'sunny';
        if (hour < 18) return 'partly-sunny';
        return 'moon';
    };

    const renderStatItem = (item: any, index: number) => {
        const animationDelay = index * 100;
        const itemSlideAnim = useRef(new Animated.Value(50)).current;
        const itemFadeAnim = useRef(new Animated.Value(0)).current;

        useEffect(() => {
            Animated.sequence([
                Animated.delay(animationDelay),
                Animated.parallel([
                    Animated.timing(itemSlideAnim, {
                        toValue: 0,
                        duration: 600,
                        easing: Easing.out(Easing.back(1)),
                        useNativeDriver: true,
                    }),
                    Animated.timing(itemFadeAnim, {
                        toValue: 1,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();
        }, []);

        return (
            <Animated.View
                key={index}
                style={[
                    styles.statContainer,
                    {
                        opacity: itemFadeAnim,
                        transform: [{ translateY: itemSlideAnim }]
                    }
                ]}
            >
                <TouchableOpacity activeOpacity={0.9} style={styles.statTouchable}>
                    <LinearGradient
                        colors={item.gradient}
                        style={styles.statCardGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={[styles.statCard, { backgroundColor: theme.card }]}>
                            <View style={styles.statHeader}>
                                <LinearGradient
                                    colors={item.iconGradient}
                                    style={styles.statIconContainer}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name={item.icon as any} size={20} color="#FFFFFF" />
                                </LinearGradient>
                                <View style={styles.statIndicator}>
                                    <Icon name="trending-up" size={12} color={item.colors[0]} />
                                </View>
                            </View>
                            <View style={styles.statContent}>
                                <Typography weight="800" size="xxl" color={theme.text} style={styles.statValue}>
                                    {item.value}
                                </Typography>
                                <Typography weight="600" size="xs" color={theme.textSecondary} numberOfLines={1} style={styles.statLabel}>
                                    {item.label}
                                </Typography>
                            </View>
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const renderModuleItem = (item: any, index: number) => {
        const animationDelay = 300 + (index % 2) * 100;
        const itemSlideAnim = useRef(new Animated.Value(30)).current;
        const itemFadeAnim = useRef(new Animated.Value(0)).current;
        const scaleValue = useRef(new Animated.Value(0.9)).current;

        useEffect(() => {
            Animated.sequence([
                Animated.delay(animationDelay),
                Animated.parallel([
                    Animated.timing(itemSlideAnim, {
                        toValue: 0,
                        duration: 600,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(itemFadeAnim, {
                        toValue: 1,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(scaleValue, {
                        toValue: 1,
                        duration: 500,
                        easing: Easing.out(Easing.back(1)),
                        useNativeDriver: true,
                    }),
                ]),
            ]).start();
        }, []);

        return (
            <Animated.View
                key={index}
                style={[
                    styles.moduleCardContainer,
                    {
                        opacity: itemFadeAnim,
                        transform: [{ translateY: itemSlideAnim }, { scale: scaleValue }]
                    }
                ]}
            >
                <TouchableOpacity
                    onPress={() => navigation.navigate(item.screen, item.route)}
                    activeOpacity={0.85}
                    style={styles.moduleTouchable}
                >
                    <LinearGradient
                        colors={[theme.card, theme.card]}
                        style={styles.moduleCard}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <LinearGradient
                            colors={item.colors}
                            style={styles.moduleIconContainer}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name={item.icon as any} size={26} color="#FFFFFF" />
                        </LinearGradient>
                        <View style={styles.moduleTextContainer}>
                            <Typography weight="700" size="m" color={theme.text} style={styles.moduleTitle}>
                                {item.title}
                            </Typography>
                        </View>
                        <View style={styles.moduleArrowContainer}>
                            <Icon name="arrow-forward-circle" size={24} color={item.colors[0]} />
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    return (
        <ScreenWrapper style={styles.screen}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} translucent backgroundColor="transparent" />

            {/* Animated Header Background */}
            <Animated.View style={[styles.headerBackground, { transform: [{ scale: headerScale }] }]}>
                <LinearGradient
                    colors={[theme.primary, theme.secondary]}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                />
                <View style={styles.headerOverlay} />
            </Animated.View>

            {/* Floating Circles Decoration */}
            <View style={styles.decorationContainer}>
                <View style={[styles.floatingCircle, styles.circle1]} />
                <View style={[styles.floatingCircle, styles.circle2]} />
                <View style={[styles.floatingCircle, styles.circle3]} />
            </View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
            >
                {/* Header section */}
                <Animated.View style={[styles.header, {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }, { scale: scaleAnim }]
                }]}>
                    <View style={styles.greetingContainer}>
                        <View style={styles.greetingRow}>
                            <View style={styles.greetingIconContainer}>
                                <Icon name={getGreetingIcon()} size={24} color={theme.onPrimary} />
                            </View>
                            <View style={styles.greetingTextContainer}>
                                <Typography color={theme.onPrimary} opacity={0.9} size="m" weight="600">
                                    {getTimeGreeting()}
                                </Typography>
                                <Typography color={theme.onPrimary} size="xxxl" weight="800" style={styles.userName}>
                                    {userData?.name || t('common.explorer')}
                                </Typography>
                            </View>
                        </View>
                        <Typography color="rgba(255,255,255,0.8)" size="s" weight="500" style={styles.welcomeText}>
                            {t('dashboard.welcome_back')}
                        </Typography>
                    </View>

                    <TouchableOpacity
                        style={styles.searchButton}
                        onPress={() => navigation.navigate('Search')}
                        activeOpacity={0.7}
                    >
                        <LinearGradient
                            colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                            style={styles.searchButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Icon name="search" size={22} color={theme.onPrimary} />
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>


                <Animated.View style={[styles.levelWidgetContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    <TouchableOpacity onPress={() => navigation.navigate('Shop')} activeOpacity={0.9}>
                        <LinearGradient
                            colors={['#4F46E5', '#7C3AED']}
                            style={styles.levelWidget}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.levelInfo}>
                                <View style={styles.levelBadge}>
                                    <Typography weight="bold" color={theme.onPrimary} size="l">{userLevel.level}</Typography>
                                    <Typography weight="600" color={theme.onPrimary} opacity={0.8} size="xs">LVL</Typography>
                                </View>
                                <View style={styles.xpContainer}>
                                    <View style={styles.xpTextRow}>
                                        <Typography weight="700" color={theme.onPrimary} size="s">Explorer</Typography>
                                        <Typography weight="600" color={theme.onPrimary} opacity={0.8} size="xs">{userLevel.current_xp} / {userLevel.next_level_xp} XP</Typography>
                                    </View>
                                    <View style={styles.xpBarBackground}>
                                        <View style={[styles.xpBarFill, { width: `${Math.min((userLevel.current_xp / userLevel.next_level_xp) * 100, 100)}%` }]} />
                                    </View>
                                </View>
                            </View>
                            <View style={styles.streakBadge}>
                                <Icon name="flame" size={16} color="#FBBF24" />
                                <Typography weight="bold" color="#FFF" size="xs" style={{ marginLeft: 4 }}>{userLevel.current_streak} Days</Typography>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>

                {/* Stats Cards */}
                <Animated.View style={[styles.statsContainer, {
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }]
                }]}>
                    <View style={styles.statsGrid}>
                        {stats.map((item, index) => renderStatItem(item, index))}
                    </View>
                </Animated.View>

                {/* Insight Widget */}
                <InsightWidget />

                {/* Quick Actions */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Typography weight="800" size="xl" color={theme.text}>
                            {t('dashboard.sections.quick_actions')}
                        </Typography>
                        <Typography weight="500" size="s" color={theme.textSecondary}>
                            {t('dashboard.subtitle.quick_access')}
                        </Typography>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.quickActionsContainer}
                    >
                        {quickActions.map((action, index) => {
                            const animValue = useRef(new Animated.Value(0)).current;

                            useEffect(() => {
                                Animated.sequence([
                                    Animated.delay(index * 150),
                                    Animated.spring(animValue, {
                                        toValue: 1,
                                        friction: 8,
                                        tension: 40,
                                        useNativeDriver: true,
                                    }),
                                ]).start();
                            }, []);

                            return (
                                <Animated.View
                                    key={index}
                                    style={{
                                        opacity: animValue,
                                        transform: [{ scale: animValue }]
                                    }}
                                >
                                    <TouchableOpacity
                                        style={{ ...styles.quickActionCard, backgroundColor: theme.card }}
                                        onPress={() => navigation.navigate(action.screen, action.params)}
                                        activeOpacity={0.8}
                                    >
                                        <LinearGradient
                                            colors={[action.color + '20', action.color + '10']}
                                            style={styles.quickActionGradient}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                        >
                                            <View style={[styles.quickActionIconContainer, { backgroundColor: action.color + '30' }]}>
                                                <Icon name={action.icon as any} size={24} color={action.color} />
                                            </View>
                                            <Typography weight="600" size="s" color={theme.text} style={styles.quickActionTitle}>
                                                {action.title}
                                            </Typography>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </Animated.View>
                            );
                        })}
                    </ScrollView>
                </View>

                {/* Modules Grid */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Typography weight="800" size="xl" color={theme.text}>
                            {t('dashboard.sections.modules')}
                        </Typography>
                        <Typography weight="500" size="s" color={theme.textSecondary}>
                            {t('dashboard.subtitle.all_features')}
                        </Typography>
                    </View>

                    <View style={styles.modulesGrid}>
                        {modules.map((item, index) => renderModuleItem(item, index))}
                    </View>
                </View>

                {/* Features List */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Typography weight="800" size="xl" color={theme.text}>
                            {t('dashboard.sections.features')}
                        </Typography>
                        <Typography weight="500" size="s" color={theme.textSecondary}>
                            {t('dashboard.subtitle.more_tools')}
                        </Typography>
                    </View>

                    <View style={styles.featuresContainer}>
                        {features.map((item, index) => {
                            const animValue = useRef(new Animated.Value(0)).current;

                            useEffect(() => {
                                Animated.sequence([
                                    Animated.delay(500 + index * 100),
                                    Animated.spring(animValue, {
                                        toValue: 1,
                                        friction: 8,
                                        tension: 40,
                                        useNativeDriver: true,
                                    }),
                                ]).start();
                            }, []);

                            return (
                                <Animated.View
                                    key={index}
                                    style={{
                                        opacity: animValue,
                                        transform: [{
                                            translateX: animValue.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [-50, 0]
                                            })
                                        }]
                                    }}
                                >
                                    <TouchableOpacity
                                        style={styles.featureRow}
                                        onPress={() => navigation.navigate(item.screen)}
                                        activeOpacity={0.8}
                                    >
                                        <LinearGradient
                                            colors={[theme.card, theme.card]}
                                            style={styles.featureCard}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                        >
                                            <LinearGradient
                                                colors={item.colors}
                                                style={styles.featureIconContainer}
                                                start={{ x: 0, y: 0 }}
                                                end={{ x: 1, y: 1 }}
                                            >
                                                <Icon name={item.icon as any} size={20} color="#FFFFFF" />
                                            </LinearGradient>
                                            <View style={styles.featureTextContainer}>
                                                <Typography weight="600" size="m" color={theme.text} style={styles.featureTitle}>
                                                    {item.title}
                                                </Typography>
                                            </View>
                                            <View style={[styles.featureChevron, { backgroundColor: theme.border }]}>
                                                <Icon name="chevron-forward" size={18} color={theme.textSecondary} />
                                            </View>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </Animated.View>
                            );
                        })}
                    </View>
                </View>

                {/* Bottom Spacing */}
                <View style={{ height: 120 }} />
            </Animated.ScrollView >
        </ScreenWrapper >
    );
};

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    headerBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.4,
        borderBottomLeftRadius: 48,
        borderBottomRightRadius: 48,
        overflow: 'hidden',
    },
    headerGradient: {
        flex: 1,
    },
    headerOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.1)',
    },
    decorationContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: height * 0.4,
    },
    floatingCircle: {
        position: 'absolute',
        borderRadius: 100,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    circle1: {
        width: 200,
        height: 200,
        top: -50,
        right: -50,
    },
    circle2: {
        width: 150,
        height: 150,
        top: 100,
        left: -30,
    },
    circle3: {
        width: 100,
        height: 100,
        bottom: 50,
        right: '30%',
    },
    scrollContent: {
        paddingHorizontal: SPACING.l,
        paddingTop: Platform.OS === 'ios' ? 70 : 50,
        paddingBottom: 30,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.xl,
    },
    greetingContainer: {
        flex: 1,
    },
    greetingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SPACING.xs,
    },
    greetingIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.m,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    greetingTextContainer: {
        flex: 1,
    },
    userName: {
        marginTop: 2,
        letterSpacing: -0.5,
        textShadowColor: 'rgba(0,0,0,0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 8,
    },
    welcomeText: {
        marginTop: 2,
        letterSpacing: 0.3,
    },
    searchButton: {
        marginTop: 8,
        borderRadius: 20,
        overflow: 'hidden',
    },
    searchButtonGradient: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    statsContainer: {
        marginBottom: SPACING.xl,
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statContainer: {
        width: STAT_CARD_WIDTH,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    statTouchable: {
        flex: 1,
    },
    statCardGradient: {
        borderRadius: 20,
        padding: 1,
    },
    statCard: {
        borderRadius: 20,
        padding: 16,
        height: 120,
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statIconContainer: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    statIndicator: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    statContent: {
        flex: 1,
        justifyContent: 'center',
    },
    statValue: {
        marginBottom: 4,
        fontSize: 24,
    },
    statLabel: {
        letterSpacing: 0.5,
    },
    section: {
        marginBottom: SPACING.xl,
    },
    sectionHeader: {
        marginBottom: SPACING.m,
    },
    quickActionsContainer: {
        paddingRight: SPACING.l,
    },
    quickActionCard: {
        width: 110,
        margin: 6,
        borderRadius: 18,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    quickActionGradient: {
        padding: 16,
        borderRadius: 18,
        alignItems: 'center',
        height: 110,
    },
    quickActionIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    quickActionTitle: {
        textAlign: 'center',
        lineHeight: 18,
    },
    modulesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    moduleCardContainer: {
        width: (width - SPACING.l * 2 - 12) / 2,
        marginBottom: 12,
        borderRadius: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    moduleTouchable: {
        flex: 1,
    },
    moduleCard: {
        padding: 20,
        borderRadius: 24,
        height: 150,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    moduleIconContainer: {
        width: 52,
        height: 52,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    moduleTextContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    moduleTitle: {
        fontSize: 16,
        lineHeight: 22,
    },
    levelWidgetContainer: {
        marginBottom: SPACING.l,
    },
    levelWidget: {
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    levelInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1
    },
    levelBadge: {
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        width: 48,
        height: 48,
        borderRadius: 12
    },
    xpContainer: {
        flex: 1,
    },
    xpTextRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6
    },
    xpBarBackground: {
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 3,
        overflow: 'hidden'
    },
    xpBarFill: {
        height: '100%',
        backgroundColor: '#FBBF24',
        borderRadius: 3
    },
    streakBadge: {
        marginLeft: 16,
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 12,
        flexDirection: 'row'
    },
    insightCard: {
        marginHorizontal: 24,
        marginBottom: 20,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 8,
    },
    insightGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    insightIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    moduleArrowContainer: {
        position: 'absolute',
        bottom: 16,
        right: 16,
    },
    featuresContainer: {
        marginBottom: SPACING.m,
    },
    featureRow: {
        marginBottom: 10,
        borderRadius: 18,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    featureCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    featureIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    featureTextContainer: {
        flex: 1,
    },
    featureTitle: {
        fontSize: 16,
    },
    featureChevron: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        alignItems: 'center',
    },
});