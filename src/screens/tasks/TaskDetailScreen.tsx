import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
    View,
    StyleSheet,
    Alert,
    TouchableOpacity,
    Animated,
    StatusBar,
    Dimensions,
    ActivityIndicator,
    Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { WikiTextRenderer } from '../../components/WikiTextRenderer';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { deleteTask, getTaskById, Task } from '../../services/taskService';
import { useTranslation } from 'react-i18next';
import { useTags } from '../../context/TagContext';
import { useFocusEffect } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

export const TaskDetailScreen = ({ navigation, route }: any) => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const { tags: allTags } = useTags();
    const { task: initialTaskParams } = route.params; // Has { id } at minimum

    const [task, setTask] = useState<Task & { category_name?: string, category_color?: string } | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const scrollY = useRef(new Animated.Value(0)).current;

    const loadTask = async () => {
        setIsLoading(true);
        try {
            const fetchedTask = await getTaskById(initialTaskParams.id);
            setTask(fetchedTask);
        } catch (error) {
            console.error("Failed to load task details", error);
            Alert.alert("Error", "Could not load task details.");
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadTask();
        }, [initialTaskParams.id])
    );

    useEffect(() => {
        if (!isLoading && task) {
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
                Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
            ]).start();
        }
    }, [isLoading, task]);

    const getTag = (id: string) => allTags.find(t => t.id === id);

    const handleDelete = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(t('taskDetails.deleteAlert.title'), t('taskDetails.deleteAlert.message'), [
            { text: t('taskDetails.deleteAlert.cancel'), style: 'cancel' },
            {
                text: t('taskDetails.deleteAlert.delete'), style: 'destructive', onPress: async () => {
                    if (task) {
                        await deleteTask(task.id);
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        navigation.goBack();
                    }
                }
            }
        ]);
    };

    const getPriorityColor = (priority: string) => {
        switch (priority?.toLowerCase()) {
            case 'high': return theme.error;
            case 'medium': return theme.warning;
            case 'low': return theme.success;
            default: return theme.primary;
        }
    };

    const headerHeight = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [height * 0.25, height * 0.18],
        extrapolate: 'clamp'
    });

    if (isLoading || !task) {
        return (
            <ScreenWrapper style={StyleSheet.flatten([styles.container, { justifyContent: 'center', alignItems: 'center' }])}>
                <ActivityIndicator size="large" color={theme.primary} />
            </ScreenWrapper>
        );
    }

    const priorityColor = getPriorityColor(task.priority);
    const categoryColor = task.category_color || theme.primary;

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor="transparent" translucent />

            <Animated.View style={[styles.headerContainer, { height: headerHeight }]}>
                <LinearGradient
                    colors={[theme.primary, theme.secondary]}
                    style={styles.headerGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <View style={styles.topNav}>
                        <TouchableOpacity
                            onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }}
                            style={styles.navBtn}
                        >
                            <Ionicons name="arrow-back" size={24} color="#FFF" />
                        </TouchableOpacity>
                        <Typography weight="800" size="l" color="#FFF">{t('taskDetails.title')}</Typography>
                        <TouchableOpacity onPress={handleDelete} style={styles.navBtn}>
                            <Ionicons name="trash-outline" size={24} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </LinearGradient>
            </Animated.View>

            <Animated.ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
            >
                <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                    <GlassCard intensity={isDark ? 5 : 15} style={styles.mainCard}>
                        <View style={styles.cardHeader}>
                            <View style={[styles.priorityBadge, { backgroundColor: priorityColor + '15' }]}>
                                <View style={[styles.dot, { backgroundColor: priorityColor }]} />
                                <Typography size="xs" weight="800" style={{ color: priorityColor }}>
                                    {t(`tasks.priority.${task.priority}`).toUpperCase()}
                                </Typography>
                            </View>
                            {task.category_name && (
                                <View style={[styles.catBadge, { backgroundColor: categoryColor + '15' }]}>
                                    <Typography size="xs" weight="800" style={{ color: categoryColor }}>
                                        {task.category_name.toUpperCase()}
                                    </Typography>
                                </View>
                            )}
                        </View>

                        <Typography weight="800" size="xl" style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>
                            {task.title}
                        </Typography>

                        {task.due_date && (
                            <View style={styles.dateRow}>
                                <Ionicons name="calendar-outline" size={16} color={isDark ? '#AAAAAA' : '#555555'} />
                                <Typography size="s" style={{ marginLeft: 8, color: isDark ? '#AAAAAA' : '#555555' }}>
                                    {t('taskDetails.dueDate')}: {task.due_date}
                                </Typography>
                            </View>
                        )}

                        {task.tags && task.tags.length > 0 && (
                            <View style={styles.tagsRow}>
                                {task.tags.map((tagId: string) => {
                                    const tag = getTag(tagId);
                                    if (!tag) return null;
                                    return (
                                        <View key={tagId} style={[styles.tag, { backgroundColor: tag.color + '15' }]}>
                                            <Typography size="xs" weight="800" style={{ color: tag.color }}>{tag.name.toUpperCase()}</Typography>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </GlassCard>

                    <View style={styles.section}>
                        <Typography weight="800" size="m" style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#000000' }]}>
                            {t('taskDetails.description').toUpperCase()}
                        </Typography>
                        <GlassCard intensity={isDark ? 5 : 15} style={styles.descCard}>
                            {task.description ? (
                                <WikiTextRenderer text={task.description} />
                            ) : (
                                <Typography style={{ color: isDark ? '#AAAAAA' : '#555555' }}>{t('taskDetails.noDescription')}</Typography>
                            )}
                        </GlassCard>
                    </View>

                    <View style={styles.actions}>
                        <PremiumButton
                            title={t('taskDetails.edit')}
                            onPress={() => {
                                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                navigation.navigate('EditTask', { task });
                            }}
                            icon="create-outline"
                        />
                    </View>
                </Animated.View>
                <View style={{ height: 100 }} />
            </Animated.ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        overflow: 'hidden',
    },
    headerGradient: {
        flex: 1,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: 20,
    },
    topNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    navBtn: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: height * 0.25 + 20,
        paddingHorizontal: 20,
    },
    mainCard: {
        padding: 24,
        borderRadius: 32,
        marginBottom: 24,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    priorityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    catBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    title: {
        marginBottom: 16,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        marginBottom: 12,
        marginLeft: 4,
    },
    descCard: {
        padding: 20,
        borderRadius: 24,
    },
    actions: {
        marginTop: 8,
    }
});