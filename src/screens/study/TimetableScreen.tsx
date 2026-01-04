import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { getTimetableForDay, TimetableEntry, deleteTimetableEntry } from '../../services/studyService';
import { useTranslation } from 'react-i18next';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { GlassCard } from '../../components/ui/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TimetableScreen = () => {
    const { theme, isDark } = useTheme();
    const navigation = useNavigation<any>();
    const { t } = useTranslation();
    const [selectedDay, setSelectedDay] = useState(DAYS[new Date().getDay() - 1] || 'Monday');
    const [entries, setEntries] = useState<any[]>([]);

    const loadTimetable = useCallback(async () => {
        try {
            const data = await getTimetableForDay(selectedDay);
            setEntries(data);
        } catch (error) {
            console.error(error);
        }
    }, [selectedDay]);

    useFocusEffect(
        useCallback(() => {
            loadTimetable();
        }, [loadTimetable])
    );

    const handleDelete = (id: number) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
            t('study.timetable.delete'),
            t('common.confirmDelete'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                        await deleteTimetableEntry(id);
                        loadTimetable();
                    }
                }
            ]
        );
    };

    return (
        <ScreenWrapper style={styles.container}>
            <LinearGradient
                colors={['#FF6F00', '#FF8F00'] as [string, string]}
                style={styles.header}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => { Haptics.selectionAsync(); navigation.goBack(); }} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Typography color="#FFFFFF" size="xl" weight="800">{t('study.timetable.title')}</Typography>
                    <TouchableOpacity
                        onPress={() => { Haptics.selectionAsync(); navigation.navigate('AddTimetableEntry', { day: selectedDay }); }}
                        style={styles.backButton}
                    >
                        <Ionicons name="add-circle" size={28} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            <View style={styles.daysContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysScroll}>
                    {DAYS.map((day) => {
                        const isActive = selectedDay === day;
                        return (
                            <TouchableOpacity
                                key={day}
                                style={[styles.dayPill, isActive && { backgroundColor: theme.primary }]}
                                onPress={() => { Haptics.selectionAsync(); setSelectedDay(day); }}
                            >
                                <Typography weight="700" style={[
                                    styles.dayText,
                                    isActive && styles.dayTextActive
                                ]}>
                                    {t(`study.timetable.${day.toLowerCase()}`).substring(0, 3)}
                                </Typography>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Typography weight="800" size="xl" style={{ marginBottom: 20 }}>{selectedDay}</Typography>

                {entries.length === 0 ? (
                    <GlassCard intensity={isDark ? 5 : 15} style={styles.emptyCard}>
                        <Ionicons name="calendar-outline" size={64} color={theme.textSecondary} style={{ opacity: 0.3 }} />
                        <Typography size="m" weight="700" opacity={0.5} style={{ marginTop: 16 }}>
                            {t('study.placeholders.noClasses')}
                        </Typography>
                        <TouchableOpacity
                            onPress={() => { Haptics.selectionAsync(); navigation.navigate('AddTimetableEntry', { day: selectedDay }); }}
                            style={styles.emptyAddButton}
                        >
                            <Typography color={theme.primary} weight="700">{t('study.timetable.addClass')}</Typography>
                        </TouchableOpacity>
                    </GlassCard>
                ) : (
                    entries.map((entry, index) => {
                        const subjectColor = (entry as any).subject_color || theme.primary;
                        return (
                            <GlassCard key={index} intensity={isDark ? 10 : 25} style={styles.entryCard}>
                                <View style={[styles.entryIndicator, { backgroundColor: subjectColor }]} />
                                <View style={styles.entryMain}>
                                    <View style={styles.entryHeader}>
                                        <View style={styles.subjectRow}>
                                            <Ionicons
                                                name={entry.type === 'Lab' ? 'flask' : entry.type === 'Tutorial' ? 'people' : 'book'}
                                                size={18}
                                                color={subjectColor}
                                            />
                                            <Typography weight="700" size="m" style={{ marginLeft: 8 }}>
                                                {(entry as any).subject_name || 'Subject'}
                                            </Typography>
                                        </View>
                                        <TouchableOpacity onPress={() => entry.id && handleDelete(entry.id)}>
                                            <Ionicons name="trash-outline" size={18} color="#EF4444" />
                                        </TouchableOpacity>
                                    </View>

                                    <View style={styles.detailsRow}>
                                        <View style={styles.detailItem}>
                                            <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
                                            <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>
                                                {entry.start_time} - {entry.end_time}
                                            </Typography>
                                        </View>
                                        {entry.room && (
                                            <View style={styles.detailItem}>
                                                <Ionicons name="location-outline" size={14} color={theme.textSecondary} />
                                                <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>
                                                    {entry.room}
                                                </Typography>
                                            </View>
                                        )}
                                        <View style={[styles.typeBadge, { backgroundColor: subjectColor + '15' }]}>
                                            <Typography size="xs" weight="800" color={subjectColor}>{entry.type.toUpperCase()}</Typography>
                                        </View>
                                    </View>
                                </View>
                            </GlassCard>
                        );
                    })
                )}
                <View style={{ height: 40 }} />
            </ScrollView>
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
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.l,
    },
    backButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    daysContainer: {
        marginTop: 20,
        paddingHorizontal: SPACING.l,
    },
    daysScroll: {
        paddingRight: SPACING.l,
        gap: 8,
    },
    dayPill: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 20,
        backgroundColor: 'rgba(150,150,150,0.1)',
        minWidth: 70,
        alignItems: 'center',
    },
    scrollContent: { paddingHorizontal: SPACING.l, paddingTop: 24 },
    emptyCard: {
        paddingVertical: 40,
        alignItems: 'center',
        borderRadius: BORDER_RADIUS.xl,
    },
    emptyAddButton: {
        marginTop: 24,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 20,
        backgroundColor: 'rgba(150,150,150,0.1)',
    },
    entryCard: {
        flexDirection: 'row',
        marginBottom: 16,
        padding: 16,
        borderRadius: BORDER_RADIUS.l,
        overflow: 'hidden',
    },
    entryIndicator: {
        width: 4,
        height: '100%',
        borderRadius: 2,
        marginRight: 16,
    },
    entryMain: { flex: 1 },
    entryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    subjectRow: { flexDirection: 'row', alignItems: 'center' },
    detailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
    },
    detailItem: { flexDirection: 'row', alignItems: 'center' },
    dayText: { fontSize: 14, fontWeight: '600', color: '#666' },
    dayTextActive: { color: '#fff' },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
});

export default TimetableScreen;
