import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert, ScrollView, Animated, StatusBar } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { getSubjects, addFocusSession } from '../../services/studyService';
import { SelectPicker } from '../../components/ui/SelectPicker';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

const FocusTimerScreen = () => {
    const { theme, isDark } = useTheme();
    const navigation = useNavigation<any>();
    const { t } = useTranslation();

    // Timer state
    const [isRunning, setIsRunning] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
    const [isBreak, setIsBreak] = useState(false);
    const [sessionsCompleted, setSessionsCompleted] = useState(0);

    // Subject selection
    const [subjects, setSubjects] = useState<any[]>([]);
    const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
    const [showSubjectPicker, setShowSubjectPicker] = useState(false);

    // Statistics
    const [todayMinutes, setTodayMinutes] = useState(0);

    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        loadSubjects();
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    useEffect(() => {
        if (isRunning && !isPaused) {
            intervalRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        handleTimerComplete();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            // Start pulse animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
                ])
            ).start();
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            pulseAnim.setValue(1);
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, isPaused, pulseAnim]);

    const loadSubjects = async () => {
        try {
            const data = await getSubjects();
            setSubjects(data);
            if (data.length > 0 && !selectedSubject) {
                setSelectedSubject(data[0].id!);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleTimerComplete = async () => {
        setIsRunning(false);

        if (!isBreak) {
            const duration = 25;
            setSessionsCompleted(prev => prev + 1);
            setTodayMinutes(prev => prev + duration);

            if (selectedSubject) {
                try {
                    await addFocusSession({
                        date: new Date().toISOString().split('T')[0],
                        duration,
                        subject_id: selectedSubject,
                        note: '',
                    });
                } catch (error) {
                    console.error(error);
                }
            }

            Alert.alert(
                t('study.focus.sessionComplete'),
                'Great work! Time for a break.',
                [{ text: 'Start Break', onPress: startBreak }]
            );
        } else {
            Alert.alert(
                t('study.focus.breakOver'),
                'Ready for another session?',
                [
                    { text: 'Start Session', onPress: resetTimer },
                    { text: 'Later', style: 'cancel' }
                ]
            );
        }
    };

    const startTimer = () => {
        if (!selectedSubject && !isBreak) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert(t('common.error'), t('study.focus.selectSubject'));
            return;
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsRunning(true);
        setIsPaused(false);
    };

    const pauseTimer = () => setIsPaused(true);
    const resumeTimer = () => setIsPaused(false);

    const stopTimer = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
            t('study.focus.stopSession') || 'Stop Session',
            t('study.focus.stopConfirm') || 'Are you sure you want to stop this session?',
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('study.focus.stop'),
                    style: 'destructive',
                    onPress: () => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                        setIsRunning(false);
                        setIsPaused(false);
                        resetTimer();
                    }
                }
            ]
        );
    };

    const resetTimer = () => {
        setTimeLeft(25 * 60);
        setIsBreak(false);
        setIsRunning(false);
        setIsPaused(false);
    };

    const startBreak = () => {
        const breakDuration = sessionsCompleted % 4 === 0 ? 15 : 5;
        setTimeLeft(breakDuration * 60);
        setIsBreak(true);
        setIsRunning(true);
        setIsPaused(false);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const selectedSubjectData = subjects.find(s => s.id === selectedSubject);
    const sessionColor = isBreak ? '#10B981' : (selectedSubjectData?.color || theme.primary);

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={[sessionColor, sessionColor + 'AA'] as [string, string]}
                style={styles.header}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navButton}>
                        <Icon name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Typography color="#FFFFFF" size="xl" weight="800">{t('study.focus.title')}</Typography>
                    <TouchableOpacity onPress={() => navigation.navigate('Timetable')} style={styles.navButton}>
                        <Icon name="calendar-outline" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Subject Selector */}
                {!isBreak && (
                    <TouchableOpacity
                        onPress={() => setShowSubjectPicker(true)}
                        disabled={isRunning}
                        style={styles.subjectPickerContainer}
                    >
                        <GlassCard intensity={isDark ? 10 : 30} style={styles.subjectCard}>
                            <View style={[styles.colorDot, { backgroundColor: selectedSubjectData?.color || theme.primary }]} />
                            <Typography weight="700" size="m" style={{ flex: 1 }}>
                                {selectedSubjectData?.name || t('study.focus.selectSubject')}
                            </Typography>
                            <Icon name="chevron-down" size={20} color={theme.textSecondary} />
                        </GlassCard>
                    </TouchableOpacity>
                )}

                {/* Main Timer Display */}
                <View style={styles.timerWrapper}>
                    <Animated.View style={[styles.timerCircleOuter, { transform: [{ scale: pulseAnim }], borderColor: sessionColor + '33' }]}>
                        <Animated.View style={[styles.timerCircleInner, { borderColor: sessionColor }]}>
                            <Typography weight="800" style={styles.timerText}>{formatTime(timeLeft)}</Typography>
                            <Typography weight="700" color={sessionColor} size="m" style={styles.timerLabel}>
                                {isBreak ? t('study.focus.breakTime').toUpperCase() : t('study.focus.workTime').toUpperCase()}
                            </Typography>
                        </Animated.View>
                    </Animated.View>
                </View>

                {/* Control Actions */}
                <View style={styles.controlsContainer}>
                    {!isRunning ? (
                        <PremiumButton
                            title={t('study.focus.start')}
                            onPress={startTimer}
                            colors={[sessionColor, sessionColor + 'CC'] as [string, string]}
                            style={styles.mainStartButton}
                        />
                    ) : (
                        <View style={styles.activeActions}>
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#F59E0B20' }]}
                                onPress={isPaused ? resumeTimer : pauseTimer}
                            >
                                <Icon name={isPaused ? 'play' : 'pause'} size={28} color="#F59E0B" />
                                <Typography weight="700" color="#F59E0B" style={{ marginTop: 4 }}>
                                    {isPaused ? t('study.focus.resume') : t('study.focus.pause')}
                                </Typography>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#EF444420' }]}
                                onPress={stopTimer}
                            >
                                <Icon name="stop" size={28} color="#EF4444" />
                                <Typography weight="700" color="#EF4444" style={{ marginTop: 4 }}>{t('study.focus.stop')}</Typography>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                    <GlassCard intensity={isDark ? 10 : 25} style={styles.statCard}>
                        <Icon name="flame" size={24} color="#F59E0B" />
                        <Typography weight="800" size="xl" style={{ marginTop: 8 }}>{sessionsCompleted}</Typography>
                        <Typography size="xs" opacity={0.6}>{t('study.focus.sessions')}</Typography>
                    </GlassCard>
                    <GlassCard intensity={isDark ? 10 : 25} style={styles.statCard}>
                        <Icon name="time" size={24} color="#10B981" />
                        <Typography weight="800" size="xl" style={{ marginTop: 8 }}>{todayMinutes}</Typography>
                        <Typography size="xs" opacity={0.6}>MINUTES TODAY</Typography>
                    </GlassCard>
                </View>

                <View style={{ height: 60 }} />
            </ScrollView>

            <SelectPicker
                visible={showSubjectPicker}
                onClose={() => setShowSubjectPicker(false)}
                onSelect={(value) => setSelectedSubject(value as number)}
                title={t('study.focus.selectSubject')}
                options={subjects.map(s => ({
                    label: s.name,
                    value: s.id,
                    icon: s.icon,
                    color: s.color
                }))}
                selectedValue={selectedSubject}
            />
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        height: 120,
        paddingTop: 50,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
    },
    navButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: { paddingHorizontal: SPACING.l, paddingTop: 24 },
    subjectPickerContainer: { marginBottom: 32 },
    subjectCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: BORDER_RADIUS.l,
    },
    colorDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 12,
    },
    timerWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 20,
    },
    timerCircleOuter: {
        width: 280,
        height: 280,
        borderRadius: 140,
        borderWidth: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    timerCircleInner: {
        width: 240,
        height: 240,
        borderRadius: 120,
        borderWidth: 4,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    timerText: {
        fontSize: 60,
        letterSpacing: -2,
    },
    timerLabel: {
        marginTop: 4,
        letterSpacing: 2,
    },
    controlsContainer: {
        marginTop: 40,
        marginBottom: 32,
    },
    mainStartButton: {
        height: 64,
        borderRadius: 32,
    },
    activeActions: {
        flexDirection: 'row',
        gap: 16,
    },
    actionButton: {
        flex: 1,
        height: 100,
        borderRadius: BORDER_RADIUS.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
    },
    statCard: {
        flex: 1,
        padding: 20,
        alignItems: 'center',
        borderRadius: BORDER_RADIUS.xl,
    },
});

export default FocusTimerScreen;
