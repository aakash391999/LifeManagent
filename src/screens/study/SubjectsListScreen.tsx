import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, StatusBar } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getSubjects, addSubject, deleteSubject, Subject } from '../../services/studyService';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Icon } from '../../components/ui/Icon';
import { GlassCard } from '../../components/ui/GlassCard';
import { PremiumButton } from '../../components/ui/PremiumButton';
import { useTheme } from '../../context/ThemeContext';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';

const COLORS = ['#F87171', '#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#F472B6', '#2DD4BF', '#818CF8'];
const ICONS = ['book', 'flask', 'calculator', 'pencil', 'globe', 'desktop', 'brush', 'musical-notes'];

const SubjectsListScreen = () => {
    const { theme, isDark } = useTheme();
    const { t } = useTranslation();
    const navigation = useNavigation<any>();
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [newSubjectName, setNewSubjectName] = useState('');
    const [newSubjectCode, setNewSubjectCode] = useState('');
    const [selectedColor, setSelectedColor] = useState(COLORS[0]);
    const [selectedIcon, setSelectedIcon] = useState(ICONS[0]);

    const loadSubjects = useCallback(async () => {
        try {
            const data = await getSubjects();
            setSubjects(data);
        } catch (error) {
            console.error(error);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadSubjects();
        }, [loadSubjects])
    );

    const handleAddSubject = async () => {
        if (!newSubjectName.trim()) {
            Alert.alert(t('common.error'), t('study.addSubject.name'));
            return;
        }
        try {
            await addSubject({
                name: newSubjectName,
                code: newSubjectCode,
                color: selectedColor,
                icon: selectedIcon,
            });
            setModalVisible(false);
            setNewSubjectName('');
            setNewSubjectCode('');
            loadSubjects();
        } catch (error) {
            Alert.alert(t('common.error'), t('common.error'));
        }
    };

    const handleDeleteSubject = (id: number) => {
        Alert.alert(
            t('study.deleteSubject.title'),
            t('study.deleteSubject.confirm'),
            [
                { text: t('common.cancel'), style: "cancel" },
                {
                    text: t('common.delete'), style: "destructive", onPress: async () => {
                        await deleteSubject(id);
                        loadSubjects();
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }: { item: Subject }) => (
        <TouchableOpacity
            style={styles.cardContainer}
            onPress={() => navigation.navigate('SubjectDetail', { subjectId: item.id, subjectName: item.name })}
            onLongPress={() => item.id && handleDeleteSubject(item.id)}
            activeOpacity={0.7}
        >
            <GlassCard intensity={isDark ? 10 : 30} style={styles.card}>
                <LinearGradient
                    colors={[item.color || theme.primary, (item.color || theme.primary) + 'AA']}
                    style={styles.iconContainer}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                >
                    <Icon name={item.icon as any} size={24} color="#FFFFFF" />
                </LinearGradient>
                <View style={styles.cardContent}>
                    <Typography weight="700" size="m">{item.name}</Typography>
                    {item.code ? <Typography size="xs" style={{ opacity: 0.6 }}>{item.code}</Typography> : null}
                </View>
                <Icon name="chevron-forward" size={20} color={theme.textSecondary} />
            </GlassCard>
        </TouchableOpacity>
    );

    return (
        <ScreenWrapper style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={[theme.primary, theme.primaryLight || theme.primary]}
                style={styles.header}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Icon name="arrow-back" size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Typography color="#FFFFFF" size="xl" weight="800">{t('study.title')}</Typography>
                    <View style={{ width: 44 }} />
                </View>
            </LinearGradient>

            <FlatList
                data={subjects}
                keyExtractor={(item) => item.id?.toString() || ''}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="school-outline" size={64} color={theme.textSecondary} />
                        <Typography size="l" weight="700" style={{ marginTop: 16, opacity: 0.5 }}>{t('study.subjectsList.empty')}</Typography>
                        <Typography size="s" style={{ opacity: 0.4 }}>{t('study.subjectsList.emptyDesc')}</Typography>
                    </View>
                }
            />

            {/* Float Action Pillar */}
            <View style={styles.fabPillar}>
                <TouchableOpacity
                    style={styles.fabSmall}
                    onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        navigation.navigate('Timetable');
                    }}
                >
                    <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.fabGradientSmall}>
                        <Icon name="calendar" size={22} color="#FFFFFF" />
                    </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.fabSmall}
                    onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        navigation.navigate('FocusTimer');
                    }}
                >
                    <LinearGradient colors={['#EC4899', '#DB2777']} style={styles.fabGradientSmall}>
                        <Icon name="timer" size={22} color="#FFFFFF" />
                    </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.fabMain}
                    onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        setModalVisible(true);
                    }}
                >
                    <LinearGradient colors={[theme.primary, theme.primaryLight || theme.primary]} style={styles.fabGradientMain}>
                        <Icon name="add" size={32} color="#FFFFFF" />
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <GlassCard intensity={80} style={styles.modalContent}>
                        <Typography weight="800" size="xl" centered style={{ marginBottom: 24 }}>{t('study.addSubject.title')}</Typography>

                        <TextInput
                            style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
                            placeholder={t('study.addSubject.name')}
                            placeholderTextColor={theme.textSecondary + '80'}
                            value={newSubjectName}
                            onChangeText={setNewSubjectName}
                        />
                        <TextInput
                            style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
                            placeholder={t('study.addSubject.code')}
                            placeholderTextColor={theme.textSecondary + '80'}
                            value={newSubjectCode}
                            onChangeText={setNewSubjectCode}
                        />

                        <Typography weight="700" size="s" style={styles.label}>{t('study.addSubject.pickColor')}</Typography>
                        <View style={styles.colorGrid}>
                            {COLORS.map(color => (
                                <TouchableOpacity
                                    key={color}
                                    style={[styles.colorCircle, { backgroundColor: color }, selectedColor === color && { borderColor: theme.text, borderWidth: 2 }]}
                                    onPress={() => setSelectedColor(color)}
                                />
                            ))}
                        </View>

                        <Typography weight="700" size="s" style={styles.label}>{t('study.addSubject.pickIcon')}</Typography>
                        <View style={styles.iconGrid}>
                            {ICONS.map(icon => (
                                <TouchableOpacity
                                    key={icon}
                                    style={[styles.iconCircle, { backgroundColor: selectedIcon === icon ? theme.primary : theme.background, borderColor: theme.border }]}
                                    onPress={() => setSelectedIcon(icon)}
                                >
                                    <Icon name={icon as any} size={20} color={selectedIcon === icon ? '#FFFFFF' : theme.text} />
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.cancelButton}>
                                <Typography weight="700" color={theme.textSecondary}>{t('common.cancel')}</Typography>
                            </TouchableOpacity>
                            <PremiumButton
                                title={t('common.save')}
                                onPress={handleAddSubject}
                                style={{ flex: 1.5 }}
                            />
                        </View>
                    </GlassCard>
                </View>
            </Modal>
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
    listContent: { padding: SPACING.l, paddingBottom: 150 },
    cardContainer: { marginBottom: 16 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: BORDER_RADIUS.l,
    },
    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    cardContent: { flex: 1 },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    fabPillar: {
        position: 'absolute',
        bottom: 40,
        right: SPACING.l,
        alignItems: 'center',
        gap: 16,
    },
    fabSmall: {
        borderRadius: BORDER_RADIUS.round,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    fabGradientSmall: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fabMain: {
        borderRadius: BORDER_RADIUS.round,
        elevation: 8,
        shadowColor: '#6366F1',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
    },
    fabGradientMain: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        padding: 24,
    },
    modalContent: {
        padding: 24,
        borderRadius: BORDER_RADIUS.xl,
    },
    input: {
        borderRadius: BORDER_RADIUS.m,
        padding: 16,
        marginBottom: 16,
        fontSize: 16,
        borderWidth: 1,
    },
    label: { marginBottom: 12, marginTop: 8 },
    colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
    colorCircle: { width: 34, height: 34, borderRadius: 17 },
    iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
    iconCircle: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
    modalButtons: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    cancelButton: { flex: 1, alignItems: 'center' },
});

export default SubjectsListScreen;
