import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    Dimensions,
    Animated
} from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { getGoalDetails, toggleMilestone, deleteGoal, Goal } from '../../services/goalService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';


import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export const GoalDetailScreen = ({ navigation, route }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const { goalId } = route.params;
    const [goal, setGoal] = useState<Goal | null>(null);
    const [fadeAnim] = useState(new Animated.Value(0));
    const [scaleAnim] = useState(new Animated.Value(0.95));

    const loadData = async () => {
        const data = await getGoalDetails(goalId);
        setGoal(data);
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();
    };

    useFocusEffect(React.useCallback(() => { loadData(); }, [goalId]));

    const handleToggle = async (mId: number, status: boolean) => {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        await toggleMilestone(mId, status, goalId);
        loadData();
    };

    const handleDelete = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
            t('goals.deleteAlert.title'),
            t('goals.deleteAlert.message'),
            [
                {
                    text: t('goals.deleteAlert.cancel'),
                    style: 'cancel',
                    onPress: () => Haptics.selectionAsync()
                },
                {
                    text: t('goals.deleteAlert.confirm'),
                    style: 'destructive',
                    onPress: async () => {
                        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                        await deleteGoal(goalId);
                        navigation.goBack();
                    }
                }
            ]
        );
    };

    if (!goal) return (
        <ScreenWrapper>
            <View style={styles.loadingContainer}>
                <Typography size="l" color={theme.textSecondary}>{t('goals.loading')}</Typography>
            </View>
        </ScreenWrapper>
    );

    const getProgressColor = () => {
        if (goal.is_completed) return theme.success;
        if (goal.progress > 75) return '#4CAF50';
        if (goal.progress > 50) return '#FF9800';
        if (goal.progress > 25) return '#2196F3';
        return theme.primary;
    };

    return (
        <ScreenWrapper>
            {/* Header with Blur Effect */}
            <BlurView intensity={90} tint="light" style={styles.blurHeader}>
                <LinearGradient
                    colors={[theme.primary + '20', 'transparent']}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                >
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={() => {
                                Haptics.selectionAsync();
                                navigation.goBack();
                            }}
                            style={[styles.headerButton, { backgroundColor: theme.card }]}
                        >
                            <Icon name="arrow-left" size={24} color={theme.primary} />
                        </TouchableOpacity>
                        <Typography weight="bold" size="l" style={styles.headerTitle}>
                            {t('goals.detailsTitle')}
                        </Typography>
                        <TouchableOpacity
                            onPress={handleDelete}
                            style={[styles.headerButton, styles.deleteButton, { backgroundColor: theme.error + '20' }]}
                        >
                            <Icon name="trash-can-outline" size={22} color={theme.error} />
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </BlurView>

            <Animated.ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
                style={{
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }]
                }}
            >
                {/* Goal Header Card */}
                <LinearGradient
                    colors={[theme.card, theme.card + 'DD']}
                    style={styles.goalHeaderCard}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                >
                    <View style={styles.goalTitleContainer}>
                        <Typography size="xxl" weight="bold" style={styles.goalTitle}>
                            {goal.title}
                        </Typography>
                        <View style={[
                            styles.statusBadge,
                            { backgroundColor: goal.is_completed ? theme.success + '20' : theme.primary + '20' }
                        ]}>
                            <Typography
                                size="xs"
                                weight="bold"
                                color={goal.is_completed ? theme.success : theme.primary}
                            >
                                {goal.is_completed ? t('goals.completed') : t('goals.inProgress')}
                            </Typography>
                        </View>
                    </View>

                    {goal.description ? (
                        <View style={styles.descriptionContainer}>
                            <Icon name="text-box-outline" size={18} color={theme.textSecondary} />
                            <Typography style={styles.description} color={theme.textSecondary}>
                                {goal.description}
                            </Typography>
                        </View>
                    ) : null}
                </LinearGradient>

                {/* Progress Section */}
                <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                        <View style={styles.progressLabel}>
                            <Icon name="chart-line" size={20} color={theme.primary} />
                            <Typography weight="bold" style={styles.sectionTitle}>
                                {t('goals.progress')}
                            </Typography>
                        </View>
                        <LinearGradient
                            colors={[getProgressColor(), getProgressColor() + 'AA']}
                            style={styles.progressPercentage}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Typography weight="bold" color="#FFFFFF">
                                {goal.progress}%
                            </Typography>
                        </LinearGradient>
                    </View>

                    <View style={[styles.progressBarBg, { backgroundColor: theme.border + '40' }]}>
                        <LinearGradient
                            colors={[getProgressColor(), getProgressColor() + 'AA']}
                            style={[styles.progressBarFill, { width: `${goal.progress}%` }]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        />
                    </View>

                    <View style={styles.progressStats}>
                        <View style={styles.statItem}>
                            <Icon name="calendar-clock" size={18} color={theme.textSecondary} />
                            <Typography size="s" color={theme.textSecondary} style={styles.statText}>
                                {t('goals.deadline')}: {goal.deadline}
                            </Typography>
                        </View>
                        <View style={styles.statItem}>
                            <Icon name="flag-checkered" size={18} color={theme.textSecondary} />
                            <Typography size="s" color={theme.textSecondary} style={styles.statText}>
                                {t('goals.milestonesCompleted')}: {goal.milestones?.filter(m => m.is_completed).length || 0}/{goal.milestones?.length || 0}
                            </Typography>
                        </View>
                    </View>
                </View>

                {/* Milestones Section */}
                <View style={styles.milestonesSection}>
                    <View style={styles.milestonesHeader}>
                        <Icon name="flag-outline" size={24} color={theme.primary} />
                        <Typography weight="bold" size="l" style={styles.sectionTitle}>
                            {t('goals.milestones')}
                        </Typography>
                        <Typography size="s" color={theme.textSecondary}>
                            ({goal.milestones?.length || 0})
                        </Typography>
                    </View>

                    {goal.milestones?.map((m, index) => (
                        <TouchableOpacity
                            key={m.id}
                            style={styles.milestoneCard}
                            activeOpacity={0.7}
                            onPress={() => handleToggle(m.id, m.is_completed)}
                        >
                            <LinearGradient
                                colors={m.is_completed ?
                                    [theme.success + '20', theme.success + '10'] :
                                    [theme.card, theme.card + 'DD']
                                }
                                style={[
                                    styles.milestoneContent,
                                    m.is_completed && styles.completedMilestone
                                ]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <View style={styles.milestoneLeft}>
                                    <View style={[
                                        styles.checkboxContainer,
                                        { borderColor: m.is_completed ? theme.success : theme.primary }
                                    ]}>
                                        {m.is_completed ? (
                                            <LinearGradient
                                                colors={[theme.success, theme.success + 'AA']}
                                                style={styles.checkboxFilled}
                                                start={{ x: 0, y: 0 }}
                                                end={{ x: 1, y: 0 }}
                                            >
                                                <Icon name="check" size={16} color="#FFFFFF" />
                                            </LinearGradient>
                                        ) : (
                                            <View style={styles.checkboxEmpty}>
                                                <Typography size="xs" color={theme.textSecondary}>
                                                    {index + 1}
                                                </Typography>
                                            </View>
                                        )}
                                    </View>
                                    <View style={styles.milestoneTextContainer}>
                                        <Typography
                                            weight={m.is_completed ? "600" : "bold"}
                                            style={[
                                                styles.milestoneTitle,
                                                m.is_completed && styles.completedText
                                            ]}
                                            color={m.is_completed ? theme.textSecondary : theme.text}
                                        >
                                            {m.title}
                                        </Typography>
                                        {m.is_completed && (
                                            <View style={styles.completedBadge}>
                                                <Typography size="xs" color={theme.success} weight="bold">
                                                    {t('goals.completed')}
                                                </Typography>
                                            </View>
                                        )}
                                    </View>
                                </View>
                                <Icon
                                    name={m.is_completed ? "check-circle" : "circle-outline"}
                                    size={24}
                                    color={m.is_completed ? theme.success : theme.primary}
                                />
                            </LinearGradient>
                        </TouchableOpacity>
                    ))}

                    {(!goal.milestones || goal.milestones.length === 0) && (
                        <View style={styles.emptyMilestones}>
                            <Icon name="flag-outline" size={50} color={theme.textSecondary + '50'} />
                            <Typography style={styles.emptyText} color={theme.textSecondary}>
                                {t('goals.noMilestones')}
                            </Typography>
                        </View>
                    )}
                </View>

                {/* Floating Action Buttons */}
                <View style={styles.floatingActions}>
                    <TouchableOpacity
                        style={[styles.floatingButton, { backgroundColor: theme.primary }]}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            // Add edit functionality here
                        }}
                    >
                        <Icon name="pencil" size={22} color="#FFFFFF" />
                    </TouchableOpacity>
                    {!goal.is_completed && (
                        <TouchableOpacity
                            style={[styles.floatingButton, styles.completeButton, { backgroundColor: theme.success }]}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                                // Add complete goal functionality here
                            }}
                        >
                            <Icon name="check-all" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    )}
                </View>
            </Animated.ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    // Header Styles
    blurHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.1)',
    },
    headerGradient: {
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerButton: {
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
    deleteButton: {
        shadowColor: '#FF0000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    headerTitle: {
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 10,
    },

    // Main Container
    container: {
        paddingTop: 72,
        paddingHorizontal: 20,
        paddingBottom: 100,
    },

    // Goal Header
    goalHeaderCard: {
        borderRadius: 25,
        padding: 25,
        marginBottom: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 10,
    },
    goalTitleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    goalTitle: {
        flex: 1,
        marginRight: 10,
        lineHeight: 36,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        alignSelf: 'flex-start',
    },
    descriptionContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    description: {
        flex: 1,
        marginLeft: 10,
        lineHeight: 22,
        fontSize: 15,
    },

    // Progress Section
    progressSection: {
        marginBottom: 30,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    progressLabel: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionTitle: {
        marginLeft: 10,
        fontSize: 18,
    },
    progressPercentage: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    progressBarBg: {
        height: 14,
        borderRadius: 7,
        marginBottom: 15,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 7,
    },
    progressStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    statText: {
        marginLeft: 6,
    },

    // Milestones Section
    milestonesSection: {
        marginBottom: 30,
    },
    milestonesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    milestoneCard: {
        marginBottom: 12,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    milestoneContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderRadius: 20,
    },
    completedMilestone: {
        borderWidth: 1,
        borderColor: 'rgba(76, 175, 80, 0.2)',
    },
    milestoneLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    checkboxContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    checkboxFilled: {
        width: '100%',
        height: '100%',
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxEmpty: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    milestoneTextContainer: {
        flex: 1,
    },
    milestoneTitle: {
        fontSize: 16,
        marginBottom: 4,
    },
    completedText: {
        textDecorationLine: 'line-through',
    },
    completedBadge: {
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    emptyMilestones: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        marginTop: 15,
        fontSize: 16,
        textAlign: 'center',
    },

    // Floating Actions
    floatingActions: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    floatingButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    completeButton: {
        shadowColor: '#4CAF50',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
    },

    // Loading
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});