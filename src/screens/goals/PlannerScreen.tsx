import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    Animated
} from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { getDailyOverview as getDailyPlan, DailyPlanItem as PlannerItem } from '../../services/plannerService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export const PlannerScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [plan, setPlan] = useState<PlannerItem[]>([]);
    const today = new Date().toISOString().split('T')[0];
    const [scrollY] = useState(new Animated.Value(0));
    const [currentTime] = useState(new Date().getHours() * 60 + new Date().getMinutes());

    const loadData = async () => {
        const data = await getDailyPlan(today);
        setPlan(data);
    };

    useFocusEffect(React.useCallback(() => { loadData(); }, []));

    const getItemTypeColor = (type: string) => {
        switch (type) {
            case 'task': return theme.primary;
            case 'event': return '#FF6B6B';
            case 'reminder': return '#4ECDC4';
            case 'goal': return '#FFD166';
            default: return theme.primary;
        }
    };

    const getItemTypeIcon = (type: string) => {
        switch (type) {
            case 'task': return 'checkbox-marked-circle-outline';
            case 'event': return 'calendar-clock';
            case 'reminder': return 'bell-outline';
            case 'goal': return 'flag-outline';
            default: return 'circle-outline';
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return t('planner.greeting.morning');
        if (hour < 18) return t('planner.greeting.afternoon');
        return t('planner.greeting.evening');
    };

    const isItemActive = (time: string | undefined) => {
        if (!time || time === t('planner.allDay')) return false;

        const [hourStr, minuteStr] = time.split(':');
        const hour = parseInt(hourStr);
        const minute = minuteStr ? parseInt(minuteStr) : 0;
        const itemTime = hour * 60 + minute;

        // Item is considered active if it's within ±30 minutes of current time
        return Math.abs(itemTime - currentTime) <= 30;
    };

    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.95],
        extrapolate: 'clamp'
    });

    const formattedDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    });

    const groupByTime = () => {
        const grouped: { [key: string]: PlannerItem[] } = {};
        plan.forEach(item => {
            const timeKey = item.time || t('planner.allDay');
            if (!grouped[timeKey]) {
                grouped[timeKey] = [];
            }
            grouped[timeKey].push(item);
        });
        return grouped;
    };

    const groupedPlan = groupByTime();

    return (
        <ScreenWrapper>
            {/* Animated Header */}
            <Animated.View style={[styles.headerContainer, { backgroundColor: theme.background, opacity: headerOpacity }]}>
                <BlurView intensity={80} tint="light" style={styles.blurHeader}>
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.selectionAsync();
                                navigation.goBack();
                            }}
                            style={[styles.iconButton, { backgroundColor: theme.card }]}
                        >
                            <Icon name="arrow-left" size={24} color={theme.primary} />
                        </TouchableOpacity>
                        <Typography weight="bold" size="xl" style={styles.headerTitle}>
                            {t('planner.title')}
                        </Typography>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                // Add create new item functionality
                            }}
                            style={[styles.iconButton, styles.addButton, { backgroundColor: theme.primary }]}
                        >
                            <Icon name="plus" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>
                </BlurView>
            </Animated.View>

            {/* Welcome Section */}
            <LinearGradient
                colors={[theme.primary + '20', 'transparent']}
                style={styles.welcomeSection}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <View style={styles.welcomeContent}>
                    <Typography size="xxl" weight="bold" style={styles.greeting}>
                        {getGreeting()}
                    </Typography>
                    <Typography size="l" color={theme.textSecondary} style={styles.dateText}>
                        {formattedDate}
                    </Typography>

                    <View style={styles.statsContainer}>
                        <View style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: theme.primary + '20' }]}>
                                <Icon name="check-all" size={20} color={theme.primary} />
                            </View>
                            <View>
                                <Typography weight="bold" size="l">
                                    {plan.filter(item => item.isCompleted).length}
                                </Typography>
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('planner.completed')}
                                </Typography>
                            </View>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: theme.primary + '20' }]}>
                                <Icon name="progress-clock" size={20} color={theme.primary} />
                            </View>
                            <View>
                                <Typography weight="bold" size="l">
                                    {plan.filter(item => !item.isCompleted).length}
                                </Typography>
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('planner.pending')}
                                </Typography>
                            </View>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: theme.primary + '20' }]}>
                                <Icon name="timer-sand" size={20} color={theme.primary} />
                            </View>
                            <View>
                                <Typography weight="bold" size="l">
                                    {plan.length}
                                </Typography>
                                <Typography size="xs" color={theme.textSecondary}>
                                    {t('planner.total')}
                                </Typography>
                            </View>
                        </View>
                    </View>
                </View>
            </LinearGradient>

            {/* Timeline */}
            <Animated.FlatList
                data={Object.entries(groupedPlan)}
                keyExtractor={([time]) => time}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="calendar-blank" size={80} color={theme.textSecondary} />
                        <Typography size="l" weight="bold" style={styles.emptyTitle}>
                            {t('planner.emptyTitle')}
                        </Typography>
                        <Typography style={styles.emptyText} color={theme.textSecondary}>
                            {t('planner.empty')}
                        </Typography>
                        <TouchableOpacity
                            style={[styles.emptyButton, { backgroundColor: theme.primary }]}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                                // Add create first item functionality
                            }}
                        >
                            <Icon name="plus" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Typography weight="bold" color="#FFFFFF">
                                {t('planner.addFirst')}
                            </Typography>
                        </TouchableOpacity>
                    </View>
                }
                renderItem={({ item: [time, items] }) => (
                    <View style={styles.timeSlot}>
                        {/* Time Header */}
                        <View style={styles.timeHeader}>
                            <LinearGradient
                                colors={[theme.primary, theme.primary + 'AA']}
                                style={styles.timeBadge}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Typography weight="bold" color="#FFFFFF">
                                    {time}
                                </Typography>
                            </LinearGradient>
                            <View style={styles.timeLine} />
                        </View>

                        {/* Items for this time slot */}
                        {items.map((item, index) => {
                            const typeColor = getItemTypeColor(item.type);
                            const isActive = isItemActive(item.time);

                            return (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[
                                        styles.itemCard,
                                        {
                                            transform: [{ translateX: index % 2 === 0 ? 0 : 8 }],
                                            borderLeftColor: typeColor,
                                            borderColor: item.isCompleted ? theme.success + '40' : theme.border
                                        },
                                        isActive && styles.activeItem
                                    ]}
                                    activeOpacity={0.8}
                                    onPress={() => {
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        // Handle item press
                                    }}
                                >
                                    <LinearGradient
                                        colors={[
                                            item.isCompleted ? theme.success + '10' : theme.card,
                                            item.isCompleted ? theme.success + '05' : theme.card + 'DD'
                                        ]}
                                        style={styles.itemGradient}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    >
                                        <View style={styles.itemHeader}>
                                            <View style={styles.itemType}>
                                                <Icon
                                                    name={getItemTypeIcon(item.type)}
                                                    size={20}
                                                    color={item.isCompleted ? theme.success : typeColor}
                                                />
                                                <Typography
                                                    size="xs"
                                                    weight="bold"
                                                    color={item.isCompleted ? theme.success : typeColor}
                                                    style={styles.typeLabel}
                                                >
                                                    {item.type.toUpperCase()}
                                                </Typography>
                                            </View>

                                            {item.isCompleted ? (
                                                <LinearGradient
                                                    colors={[theme.success, theme.success + 'AA']}
                                                    style={styles.completedBadge}
                                                    start={{ x: 0, y: 0 }}
                                                    end={{ x: 1, y: 0 }}
                                                >
                                                    <Icon name="check" size={14} color="#FFFFFF" />
                                                </LinearGradient>
                                            ) : isActive ? (
                                                <View style={[styles.activeBadge, { backgroundColor: theme.primary + '20' }]}>
                                                    <View style={[styles.activeDot, { backgroundColor: theme.primary }]} />
                                                    <Typography size="xs" color={theme.primary} weight="bold">
                                                        {t('planner.now')}
                                                    </Typography>
                                                </View>
                                            ) : null}
                                        </View>

                                        <Typography
                                            weight="bold"
                                            size="l"
                                            style={[
                                                styles.itemTitle,
                                                item.isCompleted && styles.completedText
                                            ]}
                                            color={item.isCompleted ? theme.textSecondary : theme.text}
                                        >
                                            {item.title}
                                        </Typography>

                                        {item.description && (
                                            <Typography
                                                size="s"
                                                color={theme.textSecondary}
                                                style={styles.itemDescription}
                                                numberOfLines={2}
                                            >
                                                {item.description}
                                            </Typography>
                                        )}

                                        <View style={styles.itemFooter}>
                                            <View style={styles.footerLeft}>
                                                {item.time !== t('planner.allDay') && (
                                                    <View style={styles.timeTag}>
                                                        <Icon name="clock-outline" size={14} color={theme.textSecondary} />
                                                        <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>
                                                            {item.time}
                                                        </Typography>
                                                    </View>
                                                )}
                                            </View>

                                            <TouchableOpacity
                                                style={[
                                                    styles.checkButton,
                                                    {
                                                        backgroundColor: item.isCompleted ?
                                                            theme.success + '20' :
                                                            typeColor + '20'
                                                    }
                                                ]}
                                                onPress={() => {
                                                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                                    // Toggle completion
                                                }}
                                            >
                                                <Icon
                                                    name={item.isCompleted ? "check-circle" : "circle-outline"}
                                                    size={24}
                                                    color={item.isCompleted ? theme.success : typeColor}
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </LinearGradient>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    // Header Styles
    headerContainer: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        paddingTop: 50,
    },
    blurHeader: {
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    addButton: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },

    // Welcome Section
    welcomeSection: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    welcomeContent: {
        alignItems: 'center',
    },
    greeting: {
        textAlign: 'center',
        marginBottom: 8,
    },
    dateText: {
        marginBottom: 25,
        textAlign: 'center',
    },
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: 20,
        padding: 20,
        width: '100%',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    statDivider: {
        width: 1,
        height: '60%',
        backgroundColor: 'rgba(0,0,0,0.1)',
        marginHorizontal: 10,
    },

    // List Container
    listContainer: {
        padding: 20,
        paddingTop: 10,
        paddingBottom: 100,
    },

    // Time Slot
    timeSlot: {
        marginBottom: 30,
    },
    timeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    timeBadge: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        minWidth: 80,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    timeLine: {
        flex: 1,
        height: 2,
        backgroundColor: 'rgba(0,0,0,0.1)',
        marginLeft: 15,
        borderRadius: 1,
    },

    // Item Card
    itemCard: {
        borderRadius: 20,
        marginBottom: 12,
        borderLeftWidth: 6,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    activeItem: {
        shadowColor: '#4A90E2',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
    },
    itemGradient: {
        padding: 20,
        borderRadius: 20,
        overflow: 'hidden',
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    itemType: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    typeLabel: {
        marginLeft: 8,
    },
    completedBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    activeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    itemTitle: {
        marginBottom: 8,
        lineHeight: 24,
    },
    completedText: {
        textDecorationLine: 'line-through',
    },
    itemDescription: {
        lineHeight: 18,
        marginBottom: 15,
    },
    itemFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    footerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timeTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    checkButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },

    // Empty State
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyTitle: {
        marginTop: 20,
        marginBottom: 12,
    },
    emptyText: {
        textAlign: 'center',
        marginBottom: 30,
        lineHeight: 22,
        paddingHorizontal: 40,
    },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
});