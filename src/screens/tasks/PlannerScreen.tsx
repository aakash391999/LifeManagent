import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Animated, StatusBar, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { GlassCard } from '../../components/ui/GlassCard';
import { Icon } from '../../components/ui/Icon';
import { useTheme } from '../../context/ThemeContext';
import { getDailyOverview, DailyPlanItem } from '../../services/plannerService';
import { updateTaskStatus } from '../../services/taskService';
import { toggleHabitCompletion } from '../../services/habitService';
import { useFocusEffect } from '@react-navigation/native';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';

export const PlannerScreen = ({ navigation }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const [items, setItems] = useState<DailyPlanItem[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    console.log(items, "itemsitemsitemsitemsitemsitems");

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ]).start();
    }, []);

    const loadData = async () => {
        setRefreshing(true);
        const data = await getDailyOverview(date);
        setItems(data);
        setRefreshing(false);
    };

    useFocusEffect(
        React.useCallback(() => {
            loadData();
        }, [date])
    );

    const handleToggle = async (item: DailyPlanItem) => {
        if (item.type === 'task') {
            await updateTaskStatus(item.originalId, !item.isCompleted);
        } else if (item.type === 'habit') {
            await toggleHabitCompletion(item.originalId, date);
        } else {
            return;
        }
        loadData();
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'task': return 'checkbox-outline';
            case 'habit': return 'repeat-outline';
            case 'medicine': return 'medkit-outline';
            default: return 'list-outline';
        }
    };

    const renderItem = ({ item }: { item: DailyPlanItem }) => (
        <GlassCard
            intensity={isDark ? 10 : 25}
            style={StyleSheet.flatten([styles.card, item.isCompleted && { opacity: 0.6 }])}
        >
            <View style={styles.cardInner}>
                <TouchableOpacity
                    style={styles.cardContent}
                    onPress={() => {
                        if (item.type === 'task') navigation.navigate('TaskDetail', { task: { id: item.originalId } });
                    }}
                    activeOpacity={0.7}
                >
                    <View style={[styles.iconBox, { backgroundColor: (item.color || theme.primary) + '20' }]}>
                        <Icon
                            name={getTypeIcon(item.type)}
                            size={20}
                            color={item.color || theme.primary}
                        />
                    </View>
                    <View style={styles.textContainer}>
                        <Typography
                            weight="700"
                            size="m"
                            color={theme.text}
                            style={item.isCompleted ? { textDecorationLine: 'line-through', opacity: 0.7 } : undefined}
                        >
                            {item.title}
                        </Typography>

                        {item.subtitle ? (
                            <Typography
                                size="s"
                                color={theme.textSecondary}
                                style={styles.subtitle}
                            >
                                {item.subtitle}
                            </Typography>
                        ) : null}
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.checkbox,
                        {
                            borderColor: item.color || theme.primary,
                            backgroundColor: item.isCompleted ? (item.color || theme.primary) : 'transparent'
                        }
                    ]}
                    onPress={() => handleToggle(item)}
                >
                    {item.isCompleted && <Icon name="checkmark" size={16} color="#FFFFFF" />}
                </TouchableOpacity>
            </View>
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
                    <Typography weight="800" size="xl" color="#FFFFFF">{t('planner.title')}</Typography>
                    <TouchableOpacity onPress={() => navigation.navigate('AddTask')} style={styles.headerButton}>
                        <Icon name="add" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.dateDisplay}>
                    <Typography weight="800" size="m" color="#FFFFFF" opacity={0.8}>{new Date(date).toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase()}</Typography>
                    <Typography weight="800" size="xl" color="#FFFFFF">{new Date(date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</Typography>
                </View>
            </LinearGradient>

            <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <FlatList
                    data={items}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor={theme.primary} />}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Icon name="calendar-clear-outline" size={64} color={theme.textSecondary} opacity={0.2} />
                            <Typography color={theme.textSecondary} opacity={0.6} style={{ marginTop: 16 }}>{t('planner.empty')}</Typography>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('AddTask')}
                                style={[styles.emptyAction, { borderColor: theme.primary }]}
                            >
                                <Typography color={theme.primary} weight="800">+ {t('planner.addTask')}</Typography>
                            </TouchableOpacity>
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
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
        marginBottom: 20,
    },
    headerButton: {
        width: 44, height: 44, borderRadius: 22,
        justifyContent: 'center', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)'
    },
    dateDisplay: { paddingHorizontal: SPACING.xl, alignItems: 'center' },
    list: { padding: SPACING.l },
    card: {
        borderRadius: BORDER_RADIUS.xl,
        marginBottom: 12,
    },
    cardInner: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cardContent: { flex: 1, flexDirection: 'row', alignItems: 'center', },
    iconBox: {
        width: 44, height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: { marginLeft: 16, flex: 1, },
    subtitle: { marginTop: 2, opacity: 0.7 },
    checkbox: {
        width: 28, height: 28,
        borderRadius: 14,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 12,
    },
    emptyState: { marginTop: 80, alignItems: 'center' },
    emptyAction: {
        marginTop: 24,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: BORDER_RADIUS.m,
        borderWidth: 1.5,
    },
});
