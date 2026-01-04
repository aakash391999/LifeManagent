import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Alert,
    ScrollView,
    Dimensions,
    Animated
} from 'react-native';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { useTheme } from '../../context/ThemeContext';
import { getGoals, createGoal, getGoalDetails, toggleMilestone, deleteGoal, Goal } from '../../services/goalService';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export const GoalsListScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [goals, setGoals] = useState<Goal[]>([]);
    const [scrollY] = useState(new Animated.Value(0));

    const loadData = async () => {
        const data = await getGoals();
        setGoals(data);
    };

    useFocusEffect(React.useCallback(() => { loadData(); }, []));

    const headerOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.95],
        extrapolate: 'clamp'
    });

    const getProgressColor = (progress: number, isCompleted: boolean) => {
        if (isCompleted) return theme.success;
        if (progress > 75) return '#4CAF50';
        if (progress > 50) return '#FF9800';
        if (progress > 25) return '#2196F3';
        return theme.primary;
    };

    return (
        <ScreenWrapper>
            <Animated.View style={[styles.headerContainer, { backgroundColor: theme.background, opacity: headerOpacity }]}>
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
                    <Typography weight="bold" size="xl" style={styles.title}>{t('goals.title')}</Typography>
                    <TouchableOpacity
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                            navigation.navigate('CreateGoal');
                        }}
                        style={[styles.iconButton, styles.addButton, { backgroundColor: theme.primary }]}
                    >
                        <Icon name="plus" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </Animated.View>

            <Animated.FlatList
                data={goals}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="target" size={80} color={theme.textSecondary} />
                        <Typography style={styles.emptyText} color={theme.textSecondary}>{t('goals.empty')}</Typography>
                        <TouchableOpacity
                            style={[styles.emptyButton, { backgroundColor: theme.primary }]}
                            onPress={() => navigation.navigate('CreateGoal')}
                        >
                            <Typography color="#FFFFFF" weight="bold">{t('goals.createFirst')}</Typography>
                        </TouchableOpacity>
                    </View>
                }
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                renderItem={({ item, index }) => (
                    <TouchableOpacity
                        style={[
                            styles.cardContainer,
                            {
                                transform: [{ translateY: index % 2 === 0 ? 0 : 8 }],
                                shadowColor: getProgressColor(item.progress, item.is_completed)
                            }
                        ]}
                        activeOpacity={0.9}
                        onPress={() => navigation.navigate('GoalDetail', { goalId: item.id })}
                    >
                        <LinearGradient
                            colors={[theme.card, theme.card + 'DD']}
                            style={styles.card}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.cardHeader}>
                                <View style={styles.titleContainer}>
                                    <Typography weight="bold" size="l" numberOfLines={1}>{item.title}</Typography>
                                    <View style={[styles.statusBadge, {
                                        backgroundColor: item.is_completed ? theme.success + '20' : theme.primary + '20'
                                    }]}>
                                        <Typography
                                            size="xs"
                                            weight="600"
                                            color={item.is_completed ? theme.success : theme.primary}
                                        >
                                            {item.is_completed ? t('goals.completed') : t('goals.inProgress')}
                                        </Typography>
                                    </View>
                                </View>
                                <View style={[styles.progressCircle, {
                                    borderColor: getProgressColor(item.progress, item.is_completed)
                                }]}>
                                    <Typography weight="bold" color={getProgressColor(item.progress, item.is_completed)}>
                                        {item.progress}%
                                    </Typography>
                                </View>
                            </View>

                            <View style={styles.progressContainer}>
                                <View style={[styles.progressBarBg, { backgroundColor: theme.border + '40' }]}>
                                    <LinearGradient
                                        colors={[getProgressColor(item.progress, item.is_completed), getProgressColor(item.progress, item.is_completed) + 'AA']}
                                        style={[styles.progressBarFill, { width: `${item.progress}%` }]}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                    />
                                </View>
                            </View>

                            <View style={styles.cardFooter}>
                                <View style={styles.deadlineContainer}>
                                    <Icon name="calendar-clock" size={16} color={theme.textSecondary} />
                                    <Typography size="s" color={theme.textSecondary} style={styles.deadlineText}>
                                        {t('goals.deadline')}: {item.deadline}
                                    </Typography>
                                </View>
                                <Icon name="chevron-right" size={20} color={theme.textSecondary} />
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                )}
            />
        </ScreenWrapper>
    );
};

export const CreateGoalScreen = ({ navigation }: any) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [deadline, setDeadline] = useState('');
    const [milestoneInput, setMilestoneInput] = useState('');
    const [milestones, setMilestones] = useState<string[]>([]);
    const [isFocused, setIsFocused] = useState<string | null>(null);

    const addMilestone = () => {
        if (milestoneInput.trim()) {
            setMilestones([...milestones, milestoneInput.trim()]);
            setMilestoneInput('');
        }
    };

    const removeMilestone = (index: number) => {
        const newMilestones = [...milestones];
        newMilestones.splice(index, 1);
        setMilestones(newMilestones);
    };

    const handleSave = async () => {
        if (!title.trim()) return Alert.alert(t('common.error'), t('goals.validation.titleRequired'));
        try {
            await createGoal({ title, description, deadline: deadline || 'No Deadline' }, milestones);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            navigation.goBack();
        } catch (error) {
            console.error('Failed to create goal:', error);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(t('common.error'), t('goals.saveError') || 'Failed to save goal');
        }
    };

    return (
        <ScreenWrapper>
            <LinearGradient
                colors={[theme.primary + '20', theme.background]}
                style={styles.createHeader}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={[styles.iconButton, { backgroundColor: theme.card }]}
                    >
                        <Icon name="close" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <Typography weight="bold" size="xl" style={styles.title}>{t('goals.newGoal')}</Typography>
                    <TouchableOpacity
                        onPress={handleSave}
                        style={[styles.saveButton, { backgroundColor: theme.primary }]}
                        disabled={!title.trim()}
                    >
                        <Typography weight="bold" color="#FFFFFF">{t('goals.save')}</Typography>
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            <ScrollView
                style={styles.createContainer}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.createContent}
            >
                <View style={styles.formCard}>
                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Icon name="format-title" size={20} color={theme.primary} />
                            <Typography weight="bold" style={styles.label}>{t('goals.goalTitle')}</Typography>
                        </View>
                        <TextInput
                            style={[
                                styles.input,
                                {
                                    color: theme.text,
                                    borderColor: isFocused === 'title' ? theme.primary : theme.border,
                                    backgroundColor: theme.card
                                }
                            ]}
                            value={title}
                            onChangeText={setTitle}
                            placeholder={t('goals.titlePlaceholder')}
                            placeholderTextColor={theme.textSecondary + '80'}
                            onFocus={() => setIsFocused('title')}
                            onBlur={() => setIsFocused(null)}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Icon name="text-box-outline" size={20} color={theme.primary} />
                            <Typography weight="bold" style={styles.label}>{t('goals.description')}</Typography>
                        </View>
                        <TextInput
                            style={[
                                styles.textArea,
                                {
                                    color: theme.text,
                                    borderColor: isFocused === 'description' ? theme.primary : theme.border,
                                    backgroundColor: theme.card
                                }
                            ]}
                            value={description}
                            onChangeText={setDescription}
                            placeholder={t('goals.descPlaceholder')}
                            placeholderTextColor={theme.textSecondary + '80'}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            onFocus={() => setIsFocused('description')}
                            onBlur={() => setIsFocused(null)}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Icon name="calendar-clock" size={20} color={theme.primary} />
                            <Typography weight="bold" style={styles.label}>{t('goals.deadline')}</Typography>
                        </View>
                        <TextInput
                            style={[
                                styles.input,
                                {
                                    color: theme.text,
                                    borderColor: isFocused === 'deadline' ? theme.primary : theme.border,
                                    backgroundColor: theme.card
                                }
                            ]}
                            value={deadline}
                            onChangeText={setDeadline}
                            placeholder={t('goals.deadlinePlaceholder')}
                            placeholderTextColor={theme.textSecondary + '80'}
                            onFocus={() => setIsFocused('deadline')}
                            onBlur={() => setIsFocused(null)}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <View style={styles.labelContainer}>
                            <Icon name="flag-outline" size={20} color={theme.primary} />
                            <Typography weight="bold" style={styles.label}>{t('goals.milestones')}</Typography>
                            <Typography size="s" color={theme.textSecondary} style={styles.optionalLabel}>
                                ({t('goals.optional')})
                            </Typography>
                        </View>

                        <View style={styles.milestoneInputContainer}>
                            <TextInput
                                style={[
                                    styles.milestoneInput,
                                    {
                                        color: theme.text,
                                        borderColor: isFocused === 'milestone' ? theme.primary : theme.border,
                                        backgroundColor: theme.card
                                    }
                                ]}
                                value={milestoneInput}
                                onChangeText={setMilestoneInput}
                                placeholder={t('goals.milestonePlaceholder')}
                                placeholderTextColor={theme.textSecondary + '80'}
                                onSubmitEditing={addMilestone}
                                onFocus={() => setIsFocused('milestone')}
                                onBlur={() => setIsFocused(null)}
                            />
                            <TouchableOpacity
                                onPress={addMilestone}
                                style={[styles.addMilestoneButton, { backgroundColor: theme.primary }]}
                                disabled={!milestoneInput.trim()}
                            >
                                <Icon name="plus" size={20} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>

                        {milestones.length > 0 && (
                            <View style={styles.milestonesList}>
                                {milestones.map((m, index) => (
                                    <View
                                        key={index}
                                        style={[styles.milestoneItem, { backgroundColor: theme.card + '80' }]}
                                    >
                                        <View style={styles.milestoneContent}>
                                            <View style={[styles.milestoneIndex, { backgroundColor: theme.primary + '20' }]}>
                                                <Typography size="s" weight="bold" color={theme.primary}>
                                                    {index + 1}
                                                </Typography>
                                            </View>
                                            <Typography style={styles.milestoneText}>{m}</Typography>
                                        </View>
                                        <TouchableOpacity
                                            onPress={() => removeMilestone(index)}
                                            style={styles.removeMilestone}
                                        >
                                            <Icon name="close-circle" size={20} color={theme.textSecondary} />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                <View style={{ height: 30 }} />
            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    // Goals List Styles
    headerContainer: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    title: {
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
    listContainer: {
        padding: 20,
        paddingTop: 10,
    },
    cardContainer: {
        marginBottom: 16,
        borderRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    card: {
        padding: 20,
        borderRadius: 20,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    titleContainer: {
        flex: 1,
        marginRight: 10,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 6,
    },
    progressCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 3,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    progressContainer: {
        marginBottom: 15,
    },
    progressBarBg: {
        height: 10,
        borderRadius: 5,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 5,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    deadlineContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    deadlineText: {
        marginLeft: 6,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 30,
        lineHeight: 24,
    },
    emptyButton: {
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },

    // Create Goal Styles
    createHeader: {
        paddingTop: 50,
        paddingBottom: 20,
    },
    saveButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    createContainer: {
        flex: 1,
    },
    createContent: {
        padding: 20,
    },
    formCard: {
        borderRadius: 25,
        padding: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 10,
    },
    inputGroup: {
        marginBottom: 25,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    label: {
        marginLeft: 8,
        fontSize: 16,
    },
    optionalLabel: {
        marginLeft: 8,
    },
    input: {
        borderWidth: 2,
        borderRadius: 15,
        paddingHorizontal: 18,
        paddingVertical: 16,
        fontSize: 16,
        fontFamily: 'System',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    textArea: {
        borderWidth: 2,
        borderRadius: 15,
        paddingHorizontal: 18,
        paddingVertical: 16,
        fontSize: 16,
        fontFamily: 'System',
        minHeight: 120,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    milestoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    milestoneInput: {
        flex: 1,
        borderWidth: 2,
        borderRadius: 15,
        paddingHorizontal: 18,
        paddingVertical: 16,
        fontSize: 16,
        fontFamily: 'System',
        marginRight: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    addMilestoneButton: {
        width: 50,
        height: 50,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    milestonesList: {
        marginTop: 15,
    },
    milestoneItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 15,
        borderRadius: 15,
        marginBottom: 10,
    },
    milestoneContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    milestoneIndex: {
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    milestoneText: {
        flex: 1,
        fontSize: 15,
    },
    removeMilestone: {
        padding: 5,
    },
});