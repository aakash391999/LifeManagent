import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Animated,
    StatusBar,
    Dimensions,
    ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { getDBConnection } from '../../services/database';
import { useFocusEffect } from '@react-navigation/native';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';

const { width, height } = Dimensions.get('window');
const DAY_CELL_SIZE = (width - SPACING.l * 2 - 12) / 7;
const HEADER_HEIGHT = height * 0.25;

// Simple date helpers
const getDaysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

export const CalendarScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const now = new Date();
    const [selectedDate, setSelectedDate] = useState(now.toISOString().split('T')[0]);
    const [currentMonth, setCurrentMonth] = useState(now.getMonth());
    const [currentYear, setCurrentYear] = useState(now.getFullYear());
    const [taskDates, setTaskDates] = useState<Set<string>>(new Set());
    const [dayTasks, setDayTasks] = useState<any[]>([]);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const scrollY = useRef(new Animated.Value(0)).current;

    const headerTranslateY = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [0, -30],
        extrapolate: 'clamp'
    });

    useEffect(() => {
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
    }, []);

    const loadTaskDates = async () => {
        const db = await getDBConnection();
        const res = await db.getAllAsync<{ due_date: string }>('SELECT DISTINCT due_date FROM tasks WHERE due_date IS NOT NULL');
        const dates = new Set(res.map(r => r.due_date));
        setTaskDates(dates);
        loadDayTasks(selectedDate);
    };

    const loadDayTasks = async (date: string) => {
        const db = await getDBConnection();
        const res = await db.getAllAsync('SELECT * FROM tasks WHERE due_date = ? ORDER BY priority DESC', [date]);
        setDayTasks(res);
    };

    useFocusEffect(React.useCallback(() => {
        loadTaskDates();
    }, [selectedDate, currentMonth]));

    const changeMonth = (dir: number) => {
        let newMonth = currentMonth + dir;
        let newYear = currentYear;
        if (newMonth > 11) { newMonth = 0; newYear++; }
        if (newMonth < 0) { newMonth = 11; newYear--; }
        setCurrentMonth(newMonth);
        setCurrentYear(newYear);
    };

    const generateCalendarGrid = () => {
        const daysInMonth = getDaysInMonth(currentMonth, currentYear);
        const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
        const grid = [];

        // Add empty cells for days before the first day of month
        for (let i = 0; i < firstDay; i++) grid.push(null);

        // Add days of the month
        for (let i = 1; i <= daysInMonth; i++) grid.push(i);

        return grid;
    };

    const handleDayPress = (day: number) => {
        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        setSelectedDate(dateStr);
        loadDayTasks(dateStr);
    };

    const renderTaskItem = ({ item, index }: { item: any; index: number }) => {
        const priorityColor = item.priority === 'High' ? '#EF4444' :
            item.priority === 'Medium' ? '#F59E0B' : '#10B981';
        const taskAnimation = useRef(new Animated.Value(0)).current;

        useEffect(() => {
            Animated.spring(taskAnimation, {
                toValue: 1,
                delay: index * 100,
                useNativeDriver: true,
                friction: 8,
                tension: 40
            }).start();
        }, []);

        return (
            <Animated.View
                style={{
                    opacity: taskAnimation,
                    transform: [
                        {
                            translateY: taskAnimation.interpolate({
                                inputRange: [0, 1],
                                outputRange: [30, 0]
                            })
                        }
                    ]
                }}
            >
                <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => navigation.navigate('TaskDetail', { task: item })}
                >
                    <LinearGradient
                        colors={[theme.card, theme.card]}
                        style={[
                            styles.taskCard,
                            {
                                borderLeftWidth: 4,
                                borderLeftColor: priorityColor,
                                shadowColor: priorityColor,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.1,
                                shadowRadius: 8,
                                elevation: 3,
                            }
                        ]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.taskContent}>
                            <View style={styles.taskHeader}>
                                <Typography weight="700" size="m" style={styles.taskTitle}>
                                    {item.title}
                                </Typography>
                                <LinearGradient
                                    colors={[priorityColor + '20', priorityColor + '10']}
                                    style={styles.priorityBadge}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name="flag" size={12} color={priorityColor} style={{ marginRight: 4 }} />
                                    <Typography size="xs" weight="800" style={{ color: priorityColor }}>
                                        {t(`tasks.priority.${item.priority.toLowerCase()}`)}
                                    </Typography>
                                </LinearGradient>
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
                                <View style={styles.taskTime}>
                                    <Icon name="time" size={14} color={theme.textSecondary} />
                                    {item.time && (
                                        <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 6 }}>
                                            {item.time}
                                        </Typography>
                                    )}
                                </View>
                                <Icon name="chevron-forward" size={20} color={theme.textSecondary} />
                            </View>
                        </View>
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const calendarGrid = generateCalendarGrid();
    const monthName = new Date(currentYear, currentMonth).toLocaleString('default', { month: 'long' });
    const weekdays = [
        t('calendar.days.sun'),
        t('calendar.days.mon'),
        t('calendar.days.tue'),
        t('calendar.days.wed'),
        t('calendar.days.thu'),
        t('calendar.days.fri'),
        t('calendar.days.sat')
    ];

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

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
                    colors={[theme.primary, theme.secondary]}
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
                                onPress={() => navigation.goBack()}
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
                                {t('calendar.title')}
                            </Typography>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('AddTask')}
                                style={styles.navButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['#EF4444', '#F59E0B']}
                                    style={styles.navButtonGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name="add" size={22} color="#FFFFFF" />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        {/* Month Selector */}
                        <View style={styles.monthSelector}>
                            <TouchableOpacity
                                onPress={() => changeMonth(-1)}
                                style={styles.monthNavButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.monthNavGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name="chevron-back" size={24} color="#FFFFFF" />
                                </LinearGradient>
                            </TouchableOpacity>

                            <LinearGradient
                                colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.05)']}
                                style={styles.monthDisplay}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Typography weight="800" size="xxl" color="#FFFFFF" style={styles.monthText}>
                                    {monthName}
                                </Typography>
                                <Typography weight="600" size="m" color="rgba(255,255,255,0.8)" style={styles.yearText}>
                                    {currentYear}
                                </Typography>
                            </LinearGradient>

                            <TouchableOpacity
                                onPress={() => changeMonth(1)}
                                style={styles.monthNavButton}
                                activeOpacity={0.7}
                            >
                                <LinearGradient
                                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                                    style={styles.monthNavGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                >
                                    <Icon name="chevron-forward" size={24} color="#FFFFFF" />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </LinearGradient>
            </Animated.View>

            {/* Main Content */}
            <Animated.ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
            >
                {/* Calendar Grid */}
                <View style={styles.calendarSection}>
                    <LinearGradient
                        colors={[theme.card, theme.card]}
                        style={styles.calendarContainer}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        {/* Weekday Headers */}
                        <View style={styles.weekdayHeader}>
                            {weekdays.map((day, index) => (
                                <View key={index} style={styles.weekdayCell}>
                                    <Typography
                                        weight="800"
                                        size="xs"
                                        color={theme.textSecondary}
                                        style={styles.weekdayText}
                                    >
                                        {day}
                                    </Typography>
                                </View>
                            ))}
                        </View>

                        {/* Calendar Grid */}
                        <View style={styles.calendarGrid}>
                            {calendarGrid.map((day, index) => {
                                if (!day) {
                                    return <View key={index} style={styles.emptyCell} />;
                                }

                                const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                const hasTask = taskDates.has(dateStr);
                                const isSelected = selectedDate === dateStr;
                                const isToday = now.toISOString().split('T')[0] === dateStr;

                                return (
                                    <TouchableOpacity
                                        key={index}
                                        style={[
                                            styles.dayCell,
                                            isToday && !isSelected && styles.todayCell,
                                            isSelected && styles.selectedCell
                                        ]}
                                        onPress={() => handleDayPress(day)}
                                        activeOpacity={0.7}
                                    >
                                        {isSelected ? (
                                            <LinearGradient
                                                colors={['#4F46E5', '#7C3AED']}
                                                style={styles.selectedDayGradient}
                                                start={{ x: 0, y: 0 }}
                                                end={{ x: 1, y: 1 }}
                                            >
                                                <Typography weight="800" size="m" color="#FFFFFF">
                                                    {day}
                                                </Typography>
                                            </LinearGradient>
                                        ) : (
                                            <Typography
                                                weight={isToday ? '800' : '600'}
                                                size="m"
                                                color={isToday ? theme.primary : theme.text}
                                            >
                                                {day}
                                            </Typography>
                                        )}

                                        {hasTask && (
                                            <View style={[
                                                styles.taskDot,
                                                {
                                                    backgroundColor: isSelected ? '#FFFFFF' :
                                                        isToday ? '#4F46E5' :
                                                            theme.textSecondary
                                                }
                                            ]} />
                                        )}
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </LinearGradient>
                </View>

                {/* Selected Date Tasks */}
                <View style={styles.tasksSection}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <LinearGradient
                                colors={['#4F46E5', '#7C3AED']}
                                style={styles.dateIconContainer}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Icon name="calendar" size={20} color="#FFFFFF" />
                            </LinearGradient>
                            <View>
                                <Typography weight="800" size="xl" color={theme.text}>
                                    {new Date(selectedDate).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </Typography>
                                <Typography weight="600" size="s" color={theme.textSecondary} style={styles.dateSubtitle}>
                                    {selectedDate}
                                </Typography>
                            </View>
                        </View>

                        {dayTasks.length > 0 && (
                            <LinearGradient
                                colors={['#4F46E5', '#7C3AED']}
                                style={styles.taskCountBadge}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Typography weight="800" size="s" color="#FFFFFF">
                                    {dayTasks.length === 1
                                        ? t('calendar.taskSingular', { count: dayTasks.length })
                                        : t('calendar.taskCount', { count: dayTasks.length })}
                                </Typography>
                            </LinearGradient>
                        )}
                    </View>

                    {/* Tasks List */}
                    {dayTasks.length > 0 ? (
                        <FlatList
                            data={dayTasks}
                            scrollEnabled={false}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={renderTaskItem}
                            contentContainerStyle={styles.tasksList}
                        />
                    ) : (
                        <View style={styles.emptyState}>
                            <LinearGradient
                                colors={['#4F46E520', '#7C3AED20']}
                                style={styles.emptyIconContainer}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Icon name="calendar-outline" size={48} color="#4F46E5" />
                            </LinearGradient>
                            <Typography
                                weight="800"
                                size="l"
                                color={theme.text}
                                style={{ marginTop: 20, textAlign: 'center' }}
                            >
                                {t('calendar.noTasks')}
                            </Typography>
                            <Typography
                                weight="500"
                                size="m"
                                color={theme.textSecondary}
                                style={{
                                    marginTop: 8,
                                    textAlign: 'center',
                                    paddingHorizontal: SPACING.l,
                                    lineHeight: 22
                                }}
                            >
                                {t('calendar.empty')}
                            </Typography>
                        </View>
                    )}
                </View>

                {/* Bottom Spacing */}
                <View style={{ height: 80 }} />
            </Animated.ScrollView>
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
        paddingTop: 60,
        paddingHorizontal: SPACING.l,
        paddingBottom: 20,
    },
    topNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',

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
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    monthSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 'auto',
    },
    monthNavButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        overflow: 'hidden',
    },
    monthNavGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    monthDisplay: {
        flex: 1,
        alignItems: 'center',
        marginHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    monthText: {
        fontSize: 28,
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    yearText: {
        marginTop: 4,
    },
    scrollContent: {
        paddingTop: HEADER_HEIGHT + 20,
        paddingHorizontal: SPACING.l,
        paddingBottom: 40,
    },
    calendarSection: {
        marginBottom: 32,
    },
    calendarContainer: {
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(200, 200, 200, 0.1)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    weekdayHeader: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    weekdayCell: {
        width: DAY_CELL_SIZE,
        alignItems: 'center',
    },
    weekdayText: {
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    calendarGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    emptyCell: {
        width: DAY_CELL_SIZE,
        height: DAY_CELL_SIZE,
    },
    dayCell: {
        width: DAY_CELL_SIZE,
        height: DAY_CELL_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        marginBottom: 8,
    },
    todayCell: {
        backgroundColor: '#4F46E515',
    },
    selectedCell: {
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    selectedDayGradient: {
        width: DAY_CELL_SIZE - 8,
        height: DAY_CELL_SIZE - 8,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    taskDot: {
        position: 'absolute',
        bottom: 6,
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    tasksSection: {
        marginBottom: 32,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    sectionTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    dateIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    dateSubtitle: {
        marginTop: 2,
    },
    taskCountBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    tasksList: {
        gap: 12,
    },
    taskCard: {
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(200, 200, 200, 0.1)',
        overflow: 'hidden',
    },
    taskContent: {
        padding: 16,
    },
    taskHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    taskTitle: {
        flex: 1,
        fontSize: 16,
        lineHeight: 22,
        marginRight: 12,
    },
    priorityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    taskDescription: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 16,
    },
    taskFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    taskTime: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 40,
        paddingHorizontal: SPACING.l,
    },
    emptyIconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
});