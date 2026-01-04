import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Animated,
    StatusBar,
    Dimensions,
    Platform
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon, IconProps } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { getTasks, Task, updateTaskStatus } from '../../services/taskService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = height * 0.35;
const FILTER_HEIGHT = 60;
const TASK_ITEM_HEIGHT = 120;

export const TaskListScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [filter, setFilter] = useState<'today' | 'upcoming'>('today');
    const [refreshing, setRefreshing] = useState(false);
    const [activeTabIndex, setActiveTabIndex] = useState(0);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const scrollY = useRef(new Animated.Value(0)).current;

    // Header animations
    const headerTranslateY = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [0, -40],
        extrapolate: 'clamp'
    });

    const tabs: { key: 'today' | 'upcoming'; label: string; icon: IconProps['name'] }[] = [
        { key: 'today', label: t('tasks.tabs.today'), icon: 'today' },
        { key: 'upcoming', label: t('tasks.tabs.upcoming'), icon: 'calendar' }
    ];

    const loadTasks = async () => {
        setRefreshing(true);
        try {
            const data = await getTasks(filter);
            setTasks(data);

            // Animate progress bar
            const stats = totalStats(data);
            Animated.timing(progressAnim, {
                toValue: stats.completionRate / 100,
                duration: 800,
                useNativeDriver: false
            }).start();
        } catch (error) {
            console.error(error);
        }
        setRefreshing(false);
    };

    const totalStats = (data: Task[]) => {
        const total = data.length;
        const completed = data.filter(t => t.is_completed).length;
        const pending = total - completed;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        return { total, completed, pending, completionRate };
    };

    const stats = totalStats(tasks);

    useFocusEffect(
        React.useCallback(() => {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 600,
                    useNativeDriver: true,
                }),
            ]).start();
            loadTasks();
        }, [filter])
    );

    useEffect(() => {
        setActiveTabIndex(filter === 'today' ? 0 : 1);
    }, [filter]);

    const toggleComplete = async (task: Task) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        await updateTaskStatus(task.id, !task.is_completed);
        loadTasks();
    };

    const getPriorityColor = (priority: string) => {
        switch (priority?.toLowerCase()) {
            case 'high': return '#EF4444';
            case 'medium': return '#F59E0B';
            case 'low': return '#10B981';
            default: return theme.primary;
        }
    };

    const renderTaskItem = ({ item, index }: { item: Task; index: number }) => {
        const priorityColor = getPriorityColor(item.priority);
        const cardAnimation = useRef(new Animated.Value(0)).current;

        useEffect(() => {
            Animated.spring(cardAnimation, {
                toValue: 1,
                delay: index * 50,
                useNativeDriver: true,
                friction: 8,
                tension: 40
            }).start();
        }, []);

        return (
            <Animated.View
                style={[
                    styles.taskItemContainer,
                    {
                        opacity: cardAnimation,
                        transform: [
                            {
                                translateY: cardAnimation.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [20, 0]
                                })
                            }
                        ]
                    }
                ]}
            >
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.taskTouchable}
                    onPress={() => { Haptics.selectionAsync(); navigation.navigate('TaskDetail', { task: item }); }}
                >
                    <GlassCard
                        intensity={isDark ? 10 : 30}
                        style={styles.taskCard}
                    >
                        <View style={styles.taskContent}>
                            {/* Checkbox */}
                            <TouchableOpacity
                                style={styles.checkboxWrapper}
                                onPress={() => toggleComplete(item)}
                                activeOpacity={0.8}
                            >
                                <View style={[
                                    styles.checkboxBase,
                                    item.is_completed && { backgroundColor: theme.primary, borderColor: theme.primary },
                                    !item.is_completed && { borderColor: priorityColor }
                                ]}>
                                    {item.is_completed && <Icon name="checkmark" size={14} color="#FFFFFF" />}
                                </View>
                            </TouchableOpacity>

                            {/* Task content */}
                            <View style={styles.taskInfo}>
                                <View style={styles.taskHeader}>
                                    <Typography
                                        weight="600"
                                        size="m"
                                        style={[
                                            styles.taskTitle,
                                            { color: item.is_completed ? theme.textSecondary : theme.text },
                                            item.is_completed && { textDecorationLine: 'line-through' }
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {item.title}
                                    </Typography>
                                </View>

                                {item.description ? (
                                    <Typography
                                        size="s"
                                        color={theme.textSecondary}
                                        numberOfLines={2}
                                        style={styles.taskDescription}
                                    >
                                        {item.description}
                                    </Typography>
                                ) : null}

                                <View style={styles.taskFooter}>
                                    <View style={styles.tagsRow}>
                                        <View style={[styles.priorityTag, { backgroundColor: priorityColor + '15' }]}>
                                            <Icon name="flag" size={10} color={priorityColor} />
                                            <Typography size="xs" weight="700" color={priorityColor} style={{ marginLeft: 4 }}>
                                                {t(`tasks.priority.${item.priority.toLowerCase()}`)}
                                            </Typography>
                                        </View>

                                        {(item as any).category_name && (
                                            <View style={[styles.categoryTag, { backgroundColor: ((item as any).category_color || theme.primary) + '15' }]}>
                                                <Typography size="xs" weight="600" color={(item as any).category_color || theme.primary}>
                                                    {(item as any).category_name}
                                                </Typography>
                                            </View>
                                        )}
                                    </View>

                                    {item.due_date && (
                                        <View style={styles.dateContainer}>
                                            <Icon name="calendar-outline" size={12} color={theme.textSecondary} />
                                            <Typography size="xs" color={theme.textSecondary} weight="500" style={{ marginLeft: 4 }}>
                                                {item.due_date}
                                            </Typography>
                                        </View>
                                    )}
                                </View>
                            </View>
                        </View>
                    </GlassCard>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar
                barStyle="light-content"
                backgroundColor="transparent"
                translucent
                animated
            />

            {/* Animated Header */}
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
                    colors={['#4F46E5', '#7C3AED', '#A78BFA']}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    {/* Floating decoration */}
                    <View style={styles.floatingCircles}>
                        <View style={[styles.circle, styles.circle1]} />
                        <View style={[styles.circle, styles.circle2]} />
                    </View>

                    {/* Header Content */}
                    <View style={styles.headerContent}>
                        {/* Top Navigation */}
                        <View style={styles.topNav}>
                            <TouchableOpacity
                                onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}
                                style={styles.navButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.navButtonGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name="arrow-back" size={22} color="#FFFFFF" />
                                </LinearGradient>
                            </TouchableOpacity>
                            <Typography weight="800" size="l" color="#FFFFFF" style={styles.headerTitle}>
                                {t('tasks.title')}
                            </Typography>
                            <TouchableOpacity
                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); navigation.navigate('Calendar'); }}
                                style={styles.navButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.navButtonGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name="calendar-outline" size={22} color="#FFFFFF" />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        {/* Stats Card */}
                        <Animated.View
                            style={[
                                styles.statsCard,
                                {
                                    transform: [{ scale: fadeAnim }]
                                }
                            ]}
                        >
                            <GlassCard intensity={20} style={styles.statsCardContent}>
                                <View style={styles.statsRow}>
                                    <View>
                                        <Typography size="s" color="rgba(255,255,255,0.8)" weight="700" style={{ marginBottom: 4 }}>
                                            {t('tasks.stats.completion')}
                                        </Typography>
                                        <View style={styles.completionContainer}>
                                            <Typography size="xxxl" color="#FFFFFF" weight="800">
                                                {stats.completionRate}%
                                            </Typography>
                                            <View style={styles.progressBarBackground}>
                                                <Animated.View
                                                    style={[
                                                        styles.progressBarFill,
                                                        {
                                                            width: progressAnim.interpolate({
                                                                inputRange: [0, 1],
                                                                outputRange: ['0%', '100%']
                                                            })
                                                        }
                                                    ]}
                                                />
                                            </View>
                                        </View>
                                    </View>
                                </View>

                                <View style={styles.miniStatsRow}>
                                    <View style={styles.miniStat}>
                                        <Icon name="time-outline" size={18} color="rgba(255,255,255,0.8)" />
                                        <View style={{ marginLeft: 8 }}>
                                            <Typography size="l" weight="800" color="#FFFFFF">{stats.pending}</Typography>
                                            <Typography size="xs" color="rgba(255,255,255,0.6)" weight="600">{t('tasks.stats.pending')}</Typography>
                                        </View>
                                    </View>
                                    <View style={styles.statDivider} />
                                    <View style={styles.miniStat}>
                                        <Icon name="checkmark-done-outline" size={18} color="rgba(255,255,255,0.8)" />
                                        <View style={{ marginLeft: 8 }}>
                                            <Typography size="l" weight="800" color="#FFFFFF">{stats.completed}</Typography>
                                            <Typography size="xs" color="rgba(255,255,255,0.6)" weight="600">{t('tasks.stats.done')}</Typography>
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
                data={tasks}
                renderItem={renderTaskItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={[
                    styles.listContainer,
                    tasks.length === 0 && { flex: 1 }
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={loadTasks}
                        tintColor={theme.primary}
                        colors={[theme.primary]}
                    />
                }
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        {/* Filter Section */}
                        <View style={styles.filterSection}>
                            <View style={styles.tabsContainer}>
                                {tabs.map((tab) => {
                                    const isActive = filter === tab.key;
                                    return (
                                        <TouchableOpacity
                                            key={tab.key}
                                            style={[
                                                styles.tabButton,
                                                isActive && { backgroundColor: theme.primary }
                                            ]}
                                            onPress={() => { Haptics.selectionAsync(); setFilter(tab.key as 'today' | 'upcoming'); }}
                                            activeOpacity={0.8}
                                        >
                                            <Typography
                                                size="s"
                                                weight="600"
                                                color={isActive ? '#FFFFFF' : theme.textSecondary}
                                            >
                                                {tab.label}
                                            </Typography>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            <TouchableOpacity
                                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); navigation.navigate('AddTask'); }}
                                style={styles.addButton}
                                activeOpacity={0.8}
                            >
                                <Icon name="add" size={24} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconCircle}>
                            <Icon name="checkbox" size={40} color={theme.primary} />
                        </View>
                        <Typography
                            weight="700"
                            size="l"
                            color={theme.text}
                            style={{ marginBottom: 8 }}
                        >
                            {t('tasks.empty.title')}
                        </Typography>
                        <Typography
                            size="m"
                            color={theme.textSecondary}
                            align="center"
                            style={{ paddingHorizontal: 40, marginBottom: 32 }}
                        >
                            {t('tasks.empty.subtitle')}
                        </Typography>
                        <PremiumButton
                            title={t('tasks.empty.action')}
                            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); navigation.navigate('AddTask'); }}
                            colors={[theme.primary, theme.secondary]}
                            icon="add-circle"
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
        backgroundColor: '#F8FAFC',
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
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
    },
    statsCard: {
        marginTop: 'auto',
        borderRadius: 24,
        overflow: 'hidden',
    },
    statsCardContent: {
        padding: 20,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    completionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    progressBarBackground: {
        flex: 1,
        height: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 4,
    },
    miniStatsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    miniStat: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    statDivider: {
        width: 1,
        height: 40,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginHorizontal: 10,
    },
    listContainer: {
        paddingTop: HEADER_HEIGHT + 20,
        paddingHorizontal: SPACING.l,
        paddingBottom: 100,
    },
    listHeader: {
        marginBottom: 24,
    },
    filterSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    tabsContainer: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: 'rgba(150, 150, 150, 0.05)',
        padding: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.1)',
    },
    tabButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
    },
    addButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F59E0B',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    taskItemContainer: {
        marginBottom: 16,
    },
    taskTouchable: {
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    taskCard: {
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.1)',
    },
    taskContent: {
        flexDirection: 'row',
    },
    checkboxWrapper: {
        marginRight: 16,
        paddingTop: 4,
    },
    checkboxBase: {
        width: 26,
        height: 26,
        borderRadius: 8,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    taskInfo: {
        flex: 1,
    },
    taskHeader: {
        marginBottom: 4,
    },
    taskTitle: {
        flex: 1,
    },
    taskDescription: {
        marginTop: 4,
        marginBottom: 12,
    },
    taskFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    tagsRow: {
        flexDirection: 'row',
        gap: 8,
    },
    priorityTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    categoryTag: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(150, 150, 150, 0.05)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyIconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(79, 70, 229, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
});