import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, StatusBar } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { getAssignmentsBySubject, getExamsBySubject, Assignment, Exam, deleteAssignment, deleteExam } from '../../services/studyService';
import { useTranslation } from 'react-i18next';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import * as Haptics from 'expo-haptics';

const SubjectDetailScreen = () => {
    const route = useRoute<any>();
    const navigation = useNavigation<any>();
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const { subjectId, subjectName, subjectColor } = route.params;
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [exams, setExams] = useState<Exam[]>([]);

    const primaryColor = subjectColor || theme.primary;

    const loadData = useCallback(async () => {
        try {
            const assignmentsData = await getAssignmentsBySubject(subjectId);
            const examsData = await getExamsBySubject(subjectId);
            setAssignments(assignmentsData);
            setExams(examsData);
        } catch (error) {
            console.error(error);
        }
    }, [subjectId]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const handleDeleteAssignment = (id: number) => {
        Alert.alert(
            t('study.assignment.delete'),
            t('common.confirmDelete'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                        await deleteAssignment(id);
                        loadData();
                    }
                }
            ]
        );
    };

    const handleDeleteExam = (id: number) => {
        Alert.alert(
            t('study.exam.delete'),
            t('common.confirmDelete'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                        await deleteExam(id);
                        loadData();
                    }
                }
            ]
        );
    };

    const renderPriorityColor = (priority: string) => {
        switch (priority) {
            case 'High': return '#EF4444';
            case 'Medium': return '#F59E0B';
            case 'Low': return '#10B981';
            default: return theme.textSecondary;
        }
    };

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={[primaryColor, primaryColor + 'CC'] as [string, string]}
                style={styles.header}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Icon name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Typography color="#FFFFFF" size="xl" weight="800" style={styles.headerTitle}>{subjectName}</Typography>
                    <View style={{ width: 44 }} />
                </View>
            </LinearGradient>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Stats Overview */}
                <View style={styles.statsRow}>
                    <GlassCard intensity={isDark ? 10 : 30} style={styles.statCard}>
                        <Typography weight="800" size="xxl" color={primaryColor}>{assignments.length}</Typography>
                        <Typography size="xs" opacity={0.6}>{t('study.assignments')}</Typography>
                    </GlassCard>
                    <GlassCard intensity={isDark ? 10 : 30} style={styles.statCard}>
                        <Typography weight="800" size="xxl" color={primaryColor}>{exams.length}</Typography>
                        <Typography size="xs" opacity={0.6}>{t('study.exams')}</Typography>
                    </GlassCard>
                    <TouchableOpacity
                        style={styles.statCardContainer}
                        onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            navigation.navigate('Timetable');
                        }}
                    >
                        <GlassCard intensity={isDark ? 15 : 40} style={StyleSheet.flatten([styles.statCard, { backgroundColor: '#FF6F0020', borderColor: '#FF6F0040' }])}>
                            <Icon name="calendar" size={24} color="#FF6F00" />
                            <Typography size="xs" color="#FF6F00" weight="700" style={{ marginTop: 4 }}>
                                {t('study.schedule')}
                            </Typography>
                        </GlassCard>
                    </TouchableOpacity>
                </View>

                {/* Assignments Section */}
                <View style={styles.sectionHeader}>
                    <Typography weight="800" size="l">{t('study.assignments')}</Typography>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('AddAssignment', { subjectId, subjectName })}
                        style={styles.addButton}
                    >
                        <Icon name="add-circle" size={32} color={theme.primary} />
                    </TouchableOpacity>
                </View>

                {assignments.length === 0 ? (
                    <GlassCard intensity={isDark ? 5 : 15} style={styles.emptyCard}>
                        <Typography opacity={0.5} align="center">{t('study.subjectDetail.noAssignments')}</Typography>
                    </GlassCard>
                ) : (
                    assignments.map((assignment) => (
                        <GlassCard key={assignment.id} intensity={isDark ? 10 : 25} style={styles.itemCard}>
                            <View style={styles.itemMain}>
                                <View style={{ flex: 1 }}>
                                    <Typography weight="700" size="m">{assignment.title}</Typography>
                                    {assignment.due_date && (
                                        <View style={styles.itemDetailRow}>
                                            <Icon name="calendar-outline" size={14} color={theme.textSecondary} />
                                            <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>
                                                {new Date(assignment.due_date).toLocaleDateString()}
                                            </Typography>
                                        </View>
                                    )}
                                </View>
                                <View style={styles.itemActions}>
                                    <View style={[styles.priorityBadge, { backgroundColor: renderPriorityColor(assignment.priority || 'Medium') + '20' }]}>
                                        <Typography size="xs" weight="700" color={renderPriorityColor(assignment.priority || 'Medium')}>
                                            {assignment.priority}
                                        </Typography>
                                    </View>
                                    <TouchableOpacity onPress={() => assignment.id && handleDeleteAssignment(assignment.id)}>
                                        <Icon name="trash-outline" size={20} color="#F87171" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </GlassCard>
                    ))
                )}

                {/* Exams Section */}
                <View style={styles.sectionHeader}>
                    <Typography weight="800" size="l">{t('study.exams')}</Typography>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('AddExam', { subjectId, subjectName })}
                        style={styles.addButton}
                    >
                        <Icon name="add-circle" size={32} color="#818CF8" />
                    </TouchableOpacity>
                </View>

                {exams.length === 0 ? (
                    <GlassCard intensity={isDark ? 5 : 15} style={styles.emptyCard}>
                        <Typography opacity={0.5} align="center">{t('study.subjectDetail.noExams')}</Typography>
                    </GlassCard>
                ) : (
                    exams.map((exam) => (
                        <GlassCard key={exam.id} intensity={isDark ? 10 : 25} style={styles.itemCard}>
                            <View style={styles.itemMain}>
                                <View style={{ flex: 1 }}>
                                    <Typography weight="700" size="m">{exam.title}</Typography>
                                    <View style={styles.detailsGrid}>
                                        {exam.date && (
                                            <View style={styles.itemDetailRow}>
                                                <Icon name="calendar-outline" size={14} color={theme.textSecondary} />
                                                <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>
                                                    {new Date(exam.date).toLocaleDateString()} {exam.time}
                                                </Typography>
                                            </View>
                                        )}
                                        {exam.location && (
                                            <View style={styles.itemDetailRow}>
                                                <Icon name="location-outline" size={14} color={theme.textSecondary} />
                                                <Typography size="xs" color={theme.textSecondary} style={{ marginLeft: 4 }}>{exam.location}</Typography>
                                            </View>
                                        )}
                                    </View>
                                </View>
                                <TouchableOpacity onPress={() => exam.id && handleDeleteExam(exam.id)}>
                                    <Icon name="trash-outline" size={20} color="#F87171" />
                                </TouchableOpacity>
                            </View>
                        </GlassCard>
                    ))
                )}

                <View style={{ height: 100 }} />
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
    headerTitle: { flex: 1, textAlign: 'center' },
    scrollContent: { paddingHorizontal: SPACING.l, paddingTop: 24 },
    statsRow: { flexDirection: 'row', gap: 12, marginBottom: 32 },
    statCardContainer: { flex: 1 },
    statCard: {
        flex: 1,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: BORDER_RADIUS.l,
    } as any,
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        marginTop: 8,
    },
    addButton: { padding: 4 },
    emptyCard: { padding: 24, borderRadius: BORDER_RADIUS.l, marginBottom: 16 },
    itemCard: { padding: 16, borderRadius: BORDER_RADIUS.l, marginBottom: 12 },
    itemMain: { flexDirection: 'row', alignItems: 'center' },
    itemDetailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    itemActions: { alignItems: 'flex-end', gap: 8 },
    priorityBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
    },
    detailsGrid: { marginTop: 4 },
});

export default SubjectDetailScreen;
